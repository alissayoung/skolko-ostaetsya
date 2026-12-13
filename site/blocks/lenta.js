(() => {
  const sko = window.SKO;
  const section = document.getElementById('lenta');
  const printer = section.querySelector('.lenta-printer');
  const rows = section.querySelector('.lenta-rows');
  const text = {
    ru: {
      title: 'Z-ОТЧЁТ · ВСЕ ПРОФЕССИИ', unit: 'Остаётся в месяц, ₸', test: 'Тестовые данные',
      job: 'Профессия', kok: 'Кокшетау', ast: 'Астана', difference: 'Разница', average: 'В среднем',
      hint: 'Нажми на профессию, чтобы увидеть оба чека.', missing: 'Нет данных'
    },
    kk: {
      title: 'Z-ЕСЕП · БАРЛЫҚ МАМАНДЫҚТАР', unit: 'Айына қалатыны, ₸', test: 'Сынақ деректері',
      job: 'Мамандық', kok: 'Көкшетау', ast: 'Астана', difference: 'Айырма', average: 'Орташа',
      hint: 'Екі чекті көру үшін мамандықты бас.', missing: 'Дерек жоқ'
    }
  };

  const buttons = sko.professions.map(({ id }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'lenta-grid lenta-row';
    button.innerHTML = `<span class="lenta-job"><span class="lenta-number" aria-hidden="true">${String(index + 1).padStart(2, '0')}</span><span></span></span>
      <span class="lenta-kok"></span><span class="lenta-scale" aria-hidden="true"></span><span class="lenta-ast"></span>`;
    button.addEventListener('click', () => sko.selectProf(id));
    rows.append(button);
    return button;
  });

  function render() {
    const { lang, profId, calc, fmt } = sko;
    const labels = text[lang];
    section.querySelector('#lenta-title').textContent = labels.title;
    section.querySelector('.lenta-tape').textContent = labels.test;
    section.querySelector('.lenta-unit').textContent = labels.unit;
    section.querySelector('.lenta-hint').textContent = labels.hint;
    for (const key of ['job', 'kok', 'ast', 'difference']) {
      section.querySelector(`.lenta-columns .lenta-${key}`).textContent = labels[key];
    }

    const values = sko.professions.map(prof => {
      const kok = calc('kokshetau', prof.id)?.left;
      const ast = calc('astana', prof.id)?.left;
      const diff = kok == null || ast == null ? 0 : kok - ast;
      return { prof, kok, ast, diff };
    });
    const maximum = Math.max(1, ...values.map(row => Math.abs(row.diff)));
    const amount = value => value == null ? '—' : fmt(value);
    const label = (city, value) => `${city}: ${value == null ? labels.missing : fmt(value) + ' ₸'}`;
    section.classList.toggle('lenta-wide', values.some(({ kok, ast }) =>
      Math.max(amount(kok).length, amount(ast).length) > 8));

    values.forEach(({ prof, kok, ast, diff }, index) => {
      const button = buttons[index];
      button.setAttribute('aria-pressed', String(prof.id === profId));
      button.querySelector('.lenta-job span:last-child').textContent = prof[lang];
      button.querySelector('.lenta-kok').textContent = amount(kok);
      button.querySelector('.lenta-ast').textContent = amount(ast);
      const scale = button.querySelector('.lenta-scale');
      scale.style.setProperty('--lenta-length', `${50 * Math.abs(diff) / maximum}%`);
      scale.classList.toggle('lenta-left', diff > 0);
      button.setAttribute('aria-label', `${prof[lang]}, ${label(labels.kok, kok)}, ${label(labels.ast, ast)}`);
    });

    const total = section.querySelector('.lenta-total');
    total.querySelector('.lenta-job').textContent = labels.average;
    for (const city of ['kok', 'ast']) {
      const mean = values.every(row => row[city] != null)
        ? values.reduce((sum, row) => sum + row[city], 0) / values.length : null;
      total.querySelector(`.lenta-${city}`).textContent = amount(mean);
    }
  }

  render();
  section.hidden = false;
  document.addEventListener('sko:change', render);
  document.getElementById('own-form')?.addEventListener('submit', render);
  document.getElementById('own-reset')?.addEventListener('click', render);

  if (!sko.reducedMotion() && 'IntersectionObserver' in window) {
    printer.classList.add('lenta-waiting');
    const observer = new IntersectionObserver(entries => {
      if (entries.some(entry => entry.isIntersecting)) {
        printer.classList.remove('lenta-waiting');
        observer.disconnect();
      }
    });
    observer.observe(printer);
  }
})();
