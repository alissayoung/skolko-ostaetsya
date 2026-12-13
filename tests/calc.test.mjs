import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DEFAULT_NET_RATIO, netSalary, calcLeft, compareCities, formatTenge } from '../src/calc.js';

function load(name) {
  return JSON.parse(readFileSync(new URL(`../data/${name}.json`, import.meta.url), 'utf8'));
}

const professions = load('professions');
const cityCosts = load('city-costs');
const i18n = load('i18n');
const cities = ['kokshetau', 'astana'];

// Пример для ручной проверки не зависит от будущих срезов команды.
const example = {
  professions: {
    nurse: {
      kokshetau: { salary: { value: 200000 }, vacancies: { value: 0 } },
      astana: { salary: { value: 300000 }, vacancies: { value: 5 } }
    }
  },
  cityCosts: {
    kokshetau: { rent1room: { value: 100000 }, transportMonth: { value: 5000 } },
    astana: { rent1room: { value: 200000 }, transportMonth: { value: 8000 } }
  }
};

test('Зарплата на руки: общий коэффициент и округление до тенге', () => {
  assert.equal(netSalary(100000), Math.round(100000 * DEFAULT_NET_RATIO));
  assert.equal(netSalary(101, 0.5), 51);
  assert.equal(netSalary(0), 0);
  assert.equal(netSalary(100, 0), 0);
  assert.equal(netSalary(100, 1), 100);
});

test('Строки с пробелами, десятичной точкой или запятой', () => {
  assert.equal(netSalary(' 250 000 ', '0,75'), 187500);
  assert.equal(netSalary('250\u00a0000', '0.75'), 187500);
  assert.equal(netSalary('250\u202f000', '0'), 0);
  assert.equal(netSalary('123,50', 1), 124);
});

const invalid = [null, undefined, '', '  ', 'текст', '500abc', '12 34', '1e6', '0x10',
  -1, '-50', false, [100], {}, Symbol(), 5n, NaN, Infinity, -Infinity, Number.MAX_VALUE, '9'.repeat(100000)];

test('Некорректные суммы не попадают в чек', () => {
  for (const value of invalid) {
    assert.deepEqual(calcLeft({ salary: value, rent: value, transport: value }),
      { net: 0, rent: 0, transport: 0, left: 0 });
  }
});

test('Некорректный коэффициент заменяется общим, а не нулём', () => {
  for (const ratio of [...invalid, 1.01, '80']) {
    assert.equal(netSalary(100000, ratio), netSalary(100000));
  }
});

test('Расходы вычитаются только из зарплаты на руки', () => {
  assert.deepEqual(calcLeft({ salary: 300000, rent: 120000, transport: 6000, netRatio: 0.8 }),
    { net: 240000, rent: 120000, transport: 6000, left: 114000 });
});

test('При нехватке денег остаток отрицательный', () => {
  assert.equal(calcLeft({ salary: 0, rent: 50000, transport: 1000 }).left, -51000);
});

test('Без объекта аргументов нет исключения или NaN', () => {
  assert.deepEqual(calcLeft(), { net: 0, rent: 0, transport: 0, left: 0 });
  assert.deepEqual(calcLeft(null), calcLeft());
  assert.equal(compareCities(), null);
  assert.equal(netSalary(), 0);
  assert.equal(formatTenge(), '0 ₸');
});

test('Два чека, ноль вакансий и разница Астана минус Кокшетау', () => {
  assert.deepEqual(compareCities('nurse', example, { netRatio: 0.8 }), {
    kokshetau: { salary: 200000, vacancies: 0, net: 160000, rent: 100000, transport: 5000, left: 55000 },
    astana: { salary: 300000, vacancies: 5, net: 240000, rent: 200000, transport: 8000, left: 32000 },
    difference: -23000
  });
});

test('Нулевая аренда меняет только один чек и не перезаписывает данные', () => {
  const before = compareCities('nurse', example);
  for (const rent of [0, '0']) {
    const result = compareCities('nurse', example, { kokshetau: { rent } });
    assert.equal(result.kokshetau.left, before.kokshetau.left + 100000);
    assert.deepEqual(result.astana, before.astana);
  }
  assert.deepEqual(compareCities('nurse', example), before);
});

test('Свои зарплата и проезд, но коэффициент одинаков для обоих городов', () => {
  const result = compareCities('nurse', example, {
    netRatio: '0,5', astana: { salary: '400 000', transport: 0, netRatio: 1 }
  });
  assert.equal(result.kokshetau.net, 100000);
  assert.equal(result.astana.net, 200000);
  assert.equal(result.astana.left, 0);
  assert.equal(result.difference, 5000);
});

test('Пустые и некорректные поля сохраняют исходные суммы', () => {
  const initial = compareCities('nurse', example);
  for (const value of invalid) {
    const custom = { salary: value, rent: value, transport: value };
    assert.deepEqual(compareCities('nurse', example, { astana: custom, kokshetau: custom }), initial);
  }
});

test('Неизвестная профессия и неполные данные не дают фиктивный чек', () => {
  for (const id of ['unknown', '', 'constructor', '__proto__', null, ['nurse'], {}]) {
    assert.equal(compareCities(id, example), null);
  }
  for (const data of [null, {}, { professions }, { cityCosts }, { ...example, cityCosts: { astana: {} } }]) {
    assert.equal(compareCities('nurse', data), null);
  }
});

test('Даже на границе допустимых сумм разница остаётся точным целым', () => {
  const max = Math.floor(Number.MAX_SAFE_INTEGER / 3);
  const result = compareCities('nurse', example, {
    netRatio: 1,
    kokshetau: { salary: 0, rent: max, transport: max },
    astana: { salary: max, rent: 0, transport: 0 }
  });
  assert.equal(result.difference, 3 * max);
  assert.ok(Number.isSafeInteger(result.difference));
  assert.equal(formatTenge(result.difference), '9 007 199 254 740 990 ₸');
  assert.equal(netSalary(max + 1), 0);
});

test('Формат тенге: обычные пробелы, знак и ноль', () => {
  assert.equal(formatTenge(123456), '123 456 ₸');
  assert.equal(formatTenge(-1234), '-1 234 ₸');
  assert.equal(formatTenge('1 234,6'), '1 235 ₸');
  for (const value of [-0, '-0', 'abc', Infinity, NaN, 1e100, {}]) {
    assert.equal(formatTenge(value), '0 ₸');
  }
});

function checkMetric(metric) {
  assert.ok(Number.isSafeInteger(metric.value) && metric.value >= 0);
  if (metric.isTest === true) {
    assert.equal(metric.source, 'ТЕСТОВЫЕ ДАННЫЕ');
    assert.equal(metric.date, null);
  } else {
    assert.equal(metric.isTest, false);
    assert.notEqual(metric.source, 'ТЕСТОВЫЕ ДАННЫЕ');
    assert.ok(metric.source.trim());
    assert.match(metric.date, /^\d{4}-\d{2}-\d{2}$/);
  }
}

test('Данные восьми профессий и двух городов содержат метки источника', () => {
  assert.equal(Object.keys(professions).length, 8);
  for (const city of cities) {
    checkMetric(cityCosts[city].rent1room);
    checkMetric(cityCosts[city].transportMonth);
    for (const job of Object.values(professions)) {
      checkMetric(job[city].salary);
      checkMetric(job[city].vacancies);
    }
  }
});

test('Все профессии дают два чека и итоговую фразу на каждом языке', () => {
  for (const id of Object.keys(professions)) {
    const result = compareCities(id, { professions, cityCosts });
    for (const texts of [i18n.ru, i18n.kk]) {
      assert.ok(texts.professions[id].trim());
      let summary = texts.summary;
      for (const city of cities) {
        assert.ok(texts.cities[city].trim());
        assert.ok(Number.isSafeInteger(result[city].left));
        summary = summary.replace(`{${city}}`, formatTenge(result[city].left));
      }
      assert.equal(summary.split('₸').length, 3);
      assert.doesNotMatch(summary, /NaN|undefined|[{}]/);
    }
  }
  for (const group of ['labels', 'buttons', 'professions', 'cities']) {
    assert.deepEqual(Object.keys(i18n.ru[group]).sort(), Object.keys(i18n.kk[group]).sort());
  }
});
