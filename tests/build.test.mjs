import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';

const builder = fileURLToPath(new URL('../tools/build.mjs', import.meta.url));

function fixture(t, files) {
  const cwd = mkdtempSync(join(tmpdir(), 'receipt-build-'));
  t.after(() => rmSync(cwd, {recursive: true, force: true}));
  for (const [name, content] of Object.entries(files)) {
    const path = join(cwd, name);
    mkdirSync(dirname(path), {recursive: true});
    writeFileSync(path, content);
  }
  const result = spawnSync(process.execPath, [builder], {cwd, encoding: 'utf8'});
  assert.ifError(result.error);
  return { ...result, dist: join(cwd, 'dist'), output: join(cwd, 'dist/index.html') };
}

test('В одном HTML работают данные и приложение, встроены SVG, CSS и WOFF2', t => {
  const title = 'Көкшетау </script> $&';
  const font = Buffer.from([119, 79, 70, 50, 255, 0, 128]);
  const result = fixture(t, {
    'site/index.html': `<!doctype html><html><head><link href="./style.css" rel="stylesheet">
      <link rel="preload" href="fonts/test.woff2" as="font"></head><body>
      <img class="city" src="./assets/city.svg" alt="Көкшетау" width="140"/>
      <script defer src='./app.js'></script></body></html>`,
    'site/app.js': `window.result = window.SITE_DATA.names.city + window.SITE_DATA['city-costs'].rent + '</script>';`,
    'site/style.css': `@font-face{src:url('./fonts/test.woff2') format('woff2')} .city{color:green}`,
    'site/fonts/test.woff2': font,
    'site/assets/city.svg': '<svg viewBox="0 0 140 48"><path stroke="currentColor" d="M1 1h3"/></svg>',
    'data/names.json': JSON.stringify({city: title}),
    'data/city-costs.json': '{"rent":0}'
  });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(readdirSync(result.dist), ['index.html']);
  const html = readFileSync(result.output, 'utf8');
  assert.doesNotMatch(html, /<link|<img|<script[^>]+src|\.woff2['"]|assets\//i);
  assert.match(html, /<svg class="city" role="img" aria-label="Көкшетау" width="140" viewBox=/);
  assert.match(html, /stroke="currentColor"/);
  assert.ok(html.includes('data:font/woff2;base64,' + font.toString('base64')));
  assert.ok(html.includes('.city{color:green}'));
  const window = {};
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
  assert.equal(scripts.length, 2);
  for (const [, source] of scripts) runInNewContext(source, {window});
  assert.equal(window.result, title + '0</script>');
});

test('Пустая папка: одно сообщение со списком файлов, без стека и результата', t => {
  const result = fixture(t, {});
  assert.equal(result.status, 1);
  for (const path of ['site/index.html','site/style.css','site/app.js','data/*.json']) {
    assert.ok(result.stderr.includes(path));
  }
  assert.doesNotMatch(result.stderr, /ENOENT|\n\s+at /);
  assert.equal(existsSync(result.output), false);
});

test('Неполный сайт: нет рисунка и шрифта из CSS', t => {
  const result = fixture(t, {
    'site/index.html': '<img src="assets/missing.svg">',
    'site/style.css': '@font-face{src:url(fonts/missing.woff2)}',
    'site/app.js': '', 'data/test.json': '{}'
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /site\/assets\/missing.svg/);
  assert.match(result.stderr, /site\/fonts\/missing.woff2/);
  assert.equal(existsSync(result.output), false);
});

test('Ошибка в JSON указывает на файл и не создаёт неполный HTML', t => {
  const result = fixture(t, {
    'site/index.html': '<main></main>', 'site/style.css': '', 'site/app.js': '', 'data/broken.json': '{'
  });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /data\/broken.json/);
  assert.equal(existsSync(result.output), false);
});
