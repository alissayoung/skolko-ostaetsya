import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';

function files(folder, suffix) {
  if (!existsSync(folder)) return [];
  return readdirSync(folder, { withFileTypes: true })
    .filter(entry => entry.isFile() && entry.name.endsWith(suffix))
    .map(entry => `${folder}/${entry.name}`).sort();
}

function read(path) {
  return readFileSync(path, 'utf8').replace(/^\uFEFF/, '');
}

function readData(paths) {
  const data = Object.create(null);
  for (const path of paths) {
    try {
      data[path.slice('data/'.length, -5)] = JSON.parse(read(path));
    } catch (error) {
      throw new Error(`Проверьте ${path}: ${error.message}`);
    }
  }
  return JSON.stringify(data).replaceAll('<', '\\u003c');
}

function build() {
  const required = ['site/index.html', 'site/style.css', 'site/app.js'];
  const missing = new Set(required.filter(path => !existsSync(path)));
  const json = files('data', '.json');
  if (!json.length) missing.add('data/*.json');
  const assets = [...files('site/assets', '.svg'), ...files('site/fonts', '.woff2')];
  const unused = new Set(assets);

  function asset(url) {
    const path = 'site/' + url.replace(/^\.?\//, '').split(/[?#]/)[0];
    if (!assets.includes(path)) {
      missing.add(path);
      return null;
    }
    unused.delete(path);
    return path;
  }

  function dataUrl(path) {
    const mime = path.endsWith('.woff2') ? 'font/woff2' : 'image/svg+xml';
    return `data:${mime};base64,${readFileSync(path, 'base64')}`;
  }

  const [page, sheet, app] = required.map(path => missing.has(path) ? '' : read(path));
  const sheets = [sheet];
  const programs = [app];

  function block(path) {
    const file = `site/${path}`;
    if (existsSync(file)) return read(file);
    missing.add(file);
    return '';
  }

  let html = page.replace(/<link\b[^>]*>/gi, tag => {
    const href = tag.match(/\shref\s*=\s*(["'])\.?\/?(blocks\/[\w.-]+\.css)(?:[?#][^"']*)?\1/i);
    if (!href || !/\srel\s*=\s*(["'])stylesheet\1/i.test(tag)) return tag;
    sheets.push(block(href[2]));
    return '';
  });
  html = html.replace(/<script\b[^>]*\ssrc\s*=\s*(["'])\.?\/?(app\.js|blocks\/[\w.-]+\.js)(?:[?#][^"']*)?\1[^>]*>\s*<\/script\s*>/gi,
    (_, quote, path) => {
      if (path !== 'app.js') programs.push(block(path));
      return '';
    });

  const css = sheets.join('\n').replace(/url\(\s*(['"]?)(?:\.\.\/)?(\.?\/?(?:fonts|assets)\/[^'"()]+?)\1\s*\)/gi,
    (original, quote, url) => {
      const path = asset(url);
      return path ? `url("${dataUrl(path)}")` : original;
    });

  html = html.replace(/<img\b[^>]*>/gi, tag => {
    const src = tag.match(/\ssrc\s*=\s*(["'])(\.?\/?assets\/[^"']+\.svg(?:[?#][^"']*)?)\1/i);
    if (!src) return tag;
    const path = asset(src[2]);
    if (!path) return tag;
    const attributes = tag.slice(4).replace(/\/?>$/, '').replace(src[0], '')
      .replace(/\salt\s*=\s*(["'])(.*?)\1/i, (_, quote, label) =>
        label ? ` role="img" aria-label=${quote}${label}${quote}` : ' aria-hidden="true"');
    return read(path).trim().replace(/<svg\b/i, () => `<svg${attributes}`);
  });

  html = html.replace(/<link\b[^>]*>/gi, tag => {
    const href = tag.match(/\shref\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (!href) return tag;
    if (/^\.?\/?(?:style\.css|app\.js)(?:[?#]|$)/.test(href)) return '';
    if (!/^\.?\/?(?:fonts|assets)\//.test(href)) return tag;
    const path = asset(href);
    if (!path) return tag;
    if (/\bpreload\b/i.test(tag)) {
      if (!css.includes(dataUrl(path))) unused.add(path);
      return '';
    }
    return tag.replace(href, () => dataUrl(path));
  });
  if (missing.size) throw new Error(`Не хватает файлов: ${[...missing].join(', ')}.`);

  const extra = [...unused].map(path => path.endsWith('.svg')
    ? `<template>${read(path)}</template>`
    : `<template>${dataUrl(path)}</template>`).join('\n');
  const style = `<style>${css.replace(/<\/style/gi, '<\\/style')}</style>`;
  if (/<\/head>/i.test(html)) html = html.replace(/<\/head>/i, () => `${style}\n</head>`);
  else if (/<body\b/i.test(html)) html = html.replace(/<body\b/i, () => `${style}\n<body`);
  else html = html.replace(/^(<!doctype[^>]*>)?/i, start => `${start}\n${style}`);

  const scripts = `${extra}\n<script>window.SITE_DATA = ${readData(json)};</script>\n` +
    programs.map(source => `<script>\n${source.replace(/<\/script/gi, '<\\/script')}\n</script>\n`).join('');
  html = html.replace(/<\/body>|<\/html>|$/i, end => scripts + end);
  mkdirSync('dist', { recursive: true });
  writeFileSync('dist/index.html', html);
  console.log(`Готово: dist/index.html (${Buffer.byteLength(html)} байт).`);
}

try {
  build();
} catch (error) {
  console.error(`Сборка не завершена. ${error.message}`);
  process.exitCode = 1;
}
