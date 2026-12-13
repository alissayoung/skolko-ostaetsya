import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('Для каждой профессии есть три тестовых шага на двух языках', () => {
  const professions = JSON.parse(readFileSync(new URL('../data/professions.json', import.meta.url), 'utf8'));
  const paths = JSON.parse(readFileSync(new URL('../data/paths.json', import.meta.url), 'utf8'));
  assert.equal(paths.isTest, true);
  assert.equal(paths.source, 'ТЕСТОВЫЕ ДАННЫЕ — заполнит команда');
  assert.deepEqual(Object.keys(paths.items).sort(), Object.keys(professions).sort());
  for (const [id, items] of Object.entries(paths.items)) {
    assert.deepEqual(items.map(item => item.step), ['study', 'hire', 'work'], id);
    for (const item of items) {
      for (const lang of ['ru', 'kk']) assert.match(item[lang], /\S/, `${id}: ${item.step} (${lang})`);
    }
  }
});
