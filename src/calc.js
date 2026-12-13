// приблизительно, проверить по официальному калькулятору РК
export const DEFAULT_NET_RATIO = 0.8;

// Разница двух остатков может достигать трёх сумм: зарплаты и двух расходов.
const MAX_AMOUNT = Math.floor(Number.MAX_SAFE_INTEGER / 3);

function readNumber(value) {
  if (typeof value === 'string') {
    const text = value.trim();
    if (text.length > 64) return null;
    // Принимаем «123 456,50», но не «12 34», «1e5» или «500abc».
    if (!/^[+-]?(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)(?:[.,]\d+)?$/.test(text)) return null;
    value = Number(text.replace(/\s/g, '').replace(',', '.'));
  }
  return Number.isFinite(value) ? value : null;
}

function amount(value) {
  const number = readNumber(value);
  if (number === null || number < 0 || number > MAX_AMOUNT) return null;
  return Math.round(number) || 0;
}

export function netSalary(gross, netRatio = DEFAULT_NET_RATIO) {
  const ratio = readNumber(netRatio);
  const valid = ratio !== null && ratio >= 0 && ratio <= 1;
  return Math.round((amount(gross) ?? 0) * (valid ? ratio : DEFAULT_NET_RATIO)) || 0;
}

export function calcLeft(input) {
  const net = netSalary(input?.salary, input?.netRatio);
  const rent = amount(input?.rent) ?? 0;
  const transport = amount(input?.transport) ?? 0;
  return { net, rent, transport, left: net - rent - transport };
}

export function compareCities(professionId, data, overrides) {
  const professions = data?.professions;
  if (typeof professionId !== 'string' || !professions ||
      !Object.prototype.hasOwnProperty.call(professions, professionId)) return null;

  function receipt(city) {
    const job = professions[professionId]?.[city];
    const costs = data?.cityCosts?.[city];
    const custom = overrides?.[city];
    // Пустое поле возвращает исходное значение, а ноль заменяет его.
    const salary = amount(custom?.salary) ?? amount(job?.salary?.value);
    const rent = amount(custom?.rent) ?? amount(costs?.rent1room?.value);
    const transport = amount(custom?.transport) ?? amount(costs?.transportMonth?.value);
    const vacancies = amount(job?.vacancies?.value);
    if ([salary, rent, transport, vacancies].includes(null)) return null;

    const totals = calcLeft({ salary, rent, transport, netRatio: overrides?.netRatio });
    return { salary, vacancies, ...totals };
  }

  const kokshetau = receipt('kokshetau');
  const astana = receipt('astana');
  if (!kokshetau || !astana) return null;
  return { kokshetau, astana, difference: astana.left - kokshetau.left };
}

const formatter = new Intl.NumberFormat('ru-RU');

export function formatTenge(value) {
  const rounded = Math.round(readNumber(value) ?? 0);
  const safe = Number.isSafeInteger(rounded) ? rounded : 0;
  return formatter.format(safe || 0).replace(/\s/g, ' ') + ' ₸';
}
