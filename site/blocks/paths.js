/* ==========================================================================
   block:paths — «Что дальше: 3 пути в Кокшетау»
   Данные: window.SITE_DATA?.paths?.items[profId] (заглушка внутри до data/paths.json).
   Состояние: window.SKO (lang, profId, professions, openTalk), событие "sko:change".
   Казахские тексты: черновик, нужна проверка носителем.
   ========================================================================== */
(function () {
  "use strict";

  /* Честные заглушки без выдуманных названий колледжей, компаний и имён */
  const FALLBACK_PATHS = {
    isTest: true,
    items: {
      nurse: [
        {
          step: "study",
          ru: "Медицинский колледж в Кокшетау (точное название и срок обучения добавим после проверки). Поступление после 9 или 11 класса, очная практика в отделениях.",
          kk: "Көкшетаудағы медициналық колледж (нақты атауы мен оқу мерзімін тексерген соң қосамыз). 9 немесе 11-сыныптан кейін түсуге болады, бөлімшелерде тәжірибе өтеді."
        },
        {
          step: "hire",
          ru: "Городские поликлиники, областная больница и частные медцентры Кокшетау (список проверенных работодателей добавим после проверки).",
          kk: "Көкшетаудағы қалалық емханалар, облыстық аурухана және жеке медициналық орталықтар (тексерілген жұмыс берушілер тізімін кейін қосамыз)."
        },
        {
          step: "work",
          ru: "Приём пациентов вместе с врачом, процедуры, ведение карт и сменный график. Реальный распорядок дня добавим после разговора со специалистом.",
          kk: "Дәрігермен бірге науқастарды қабылдау, ем-шаралар жасау, карта толтыру және ауысымдық кесте. Нақты жұмыс күнінің мысалын маманмен сөйлескен соң қосамыз."
        }
      ],
      teacher: [
        {
          step: "study",
          ru: "Педагогический колледж или университет в Кокшетау (название и грантовые программы добавим после проверки). Доступны направления для школы и начальных классов.",
          kk: "Көкшетаудағы педагогикалық колледж немесе университет (атауы мен грант бағдарламаларын тексерген соң қосамыз). Мектеп және бастауыш сынып бағыттары бар."
        },
        {
          step: "hire",
          ru: "Государственные школы, гимназии, лицеи и образовательные центры Кокшетау (конкретные площадки добавим после проверки).",
          kk: "Көкшетаудағы мемлекеттік мектептер, гимназиялар, лицейлер және оқу орталықтары (нақты ұйымдарды тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Подготовка и проведение уроков, проверка работ, общение с классом и родителями. Пример нагрузки на старте добавим после проверки.",
          kk: "Сабаққа дайындалу және өткізу, жұмыстарды тексеру, сыныппен және ата-аналармен байланыс. Бастапқы жүктеме мысалын тексерген соң қосамыз."
        }
      ],
      electrician: [
        {
          step: "study",
          ru: "Технический колледж в Кокшетау по электромонтажу и энергоснабжению (название и срок добавим после проверки). Упор на практику и допуски по безопасности.",
          kk: "Көкшетаудағы электрмонтаж және энергиямен жабдықтау жөніндегі техникалық колледж (атауы мен мерзімін тексерген соң қосамыз). Тәжірибе мен қауіпсіздік рұқсатына басымдық беріледі."
        },
        {
          step: "hire",
          ru: "Коммунальные сети, строительные подрядчики и производственные предприятия Кокшетау (конкретные компании добавим после проверки).",
          kk: "Көкшетаудағы коммуналдық желілер, құрылыс мердігерлері және өндірістік кәсіпорындар (нақты компанияларды тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Сборка щитов, прокладка линий, диагностика и обслуживание оборудования. Живое описание смены добавим после разговора со специалистом.",
          kk: "Қалқандарды жинау, желі тарту, жабдықты тексеру және қызмет көрсету. Ауысымның нақты сипаттамасын маманмен сөйлескен соң қосамыз."
        }
      ],
      welder: [
        {
          step: "study",
          ru: "Технический колледж в Кокшетау по сварочному делу (название добавим после проверки). Обучение на мастерских с выходом на разряд.",
          kk: "Көкшетаудағы дәнекерлеу ісі бойынша техникалық колледж (атауын тексерген соң қосамыз). Шеберханада оқып, біліктілік дәрежесін алуға болады."
        },
        {
          step: "hire",
          ru: "Машиностроительные цеха, стройки, ремонтные базы и аграрный сервис Кокшетау (список компаний добавим после проверки).",
          kk: "Көкшетаудағы машина жасау цехтары, құрылыс нысандары, жөндеу базалары және агросервис (компаниялар тізімін тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Чтение чертежей, сварка металлоконструкций и контроль качества шва. Подробности первого года работы добавим после проверки.",
          kk: "Сызбаларды оқу, металл құрастырмаларды дәнекерлеу және жік сапасын тексеру. Алғашқы жылдың егжей-тегжейін тексерген соң қосамыз."
        }
      ],
      programmer: [
        {
          step: "study",
          ru: "IT-направления в колледжах и вузе Кокшетау, плюс открытые практические треки (точные названия программ добавим после проверки).",
          kk: "Көкшетаудағы колледждер мен ЖОО-дағы IT бағыттары және ашық тәжірибелік курстар (бағдарлама атауларын тексерген соң қосамыз)."
        },
        {
          step: "hire",
          ru: "Местные IT-отделы, веб-студии, цифровизация предприятий и удалённые команды из Кокшетау (примеры работодателей добавим после проверки).",
          kk: "Жергілікті IT бөлімдер, веб-студиялар, кәсіпорындарды цифрландыру және Көкшетаудан қашықтан істейтін командалар (мысалдарды тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Разработка интерфейсов и сервисов, поддержка систем, работа с задачами и кодом в команде. Пример задач стажёра добавим после проверки.",
          kk: "Интерфейстер мен сервистер әзірлеу, жүйелерді қолдау, командада тапсырмалар мен кодпен жұмыс істеу. Тағылымгер тапсырмаларын тексерген соң қосамыз."
        }
      ],
      accountant: [
        {
          step: "study",
          ru: "Экономический колледж или университет в Кокшетау по учёту и аудиту (название добавим после проверки). Освоение отчётности и учётных программ.",
          kk: "Көкшетаудағы есеп және аудит бойынша экономикалық колледж немесе университет (атауын тексерген соң қосамыз). Есептілік пен бағдарламаларды меңгеру."
        },
        {
          step: "hire",
          ru: "Малый и средний бизнес, аутсорс-бухгалтерии, госучреждения и торговые сети Кокшетау (конкретных работодателей добавим после проверки).",
          kk: "Көкшетаудағы шағын және орта бизнес, аутсорс бухгалтериялар, мемлекеттік мекемелер және сауда желілері (нақты ұйымдарды тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Расчёт зарплат, первичные документы, налоги и сверки с контрагентами. Как устроен старт помощником бухгалтера, добавим после проверки.",
          kk: "Жалақы есептеу, бастапқы құжаттар, салықтар және серіктестермен салыстыру. Көмекші болып бастау жолын тексерген соң қосамыз."
        }
      ],
      cook: [
        {
          step: "study",
          ru: "Колледж сервиса и питания в Кокшетау (точное название добавим после проверки). Практика на учебной кухне и стажировка в заведении.",
          kk: "Көкшетаудағы сервис және тамақтандыру колледжі (нақты атауын тексерген соң қосамыз). Оқу асүйіндегі тәжірибе және мекемеде тағылымдама."
        },
        {
          step: "hire",
          ru: "Кафе, рестораны, отели, курортная зона рядом с городом и школьные столовые (список площадок добавим после проверки).",
          kk: "Қаладағы дәмханалар, мейрамханалар, қонақүйлер, курорт аймағы және асханалар (нақты орындар тізімін тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Заготовки, работа в смене по техкартам, контроль свежести и подача блюд. Реальный график на кухне добавим после разговора со специалистом.",
          kk: "Дайындық жұмыстары, техкарта бойынша ауысымда пісіру, балғындықты бақылау және ұсыну. Асүйдегі нақты кестені маманмен сөйлескен соң қосамыз."
        }
      ],
      police: [
        {
          step: "study",
          ru: "Профильная юридическая подготовка и ведомственные учебные центры МВД РК (названия и требования к поступающим добавим после проверки).",
          kk: "ҚР ІІМ бейінді заңгерлік даярлығы және ведомстволық оқу орталықтары (атаулары мен түсу талаптарын тексерген соң қосамыз)."
        },
        {
          step: "hire",
          ru: "Департамент полиции области, городские подразделения и патрульная служба в Кокшетау (порядок набора добавим после проверки).",
          kk: "Облыстық полиция департаменті, қалалық бөлімшелер және Көкшетаудағы патрульдік қызмет (қабылдау тәртібін тексерген соң қосамыз)."
        },
        {
          step: "work",
          ru: "Дежурства, работа с обращениями жителей, профилактика и оформление материалов. Детали службы на старте добавим после проверки.",
          kk: "Кезекшілік, тұрғындардың өтініштерімен жұмыс, алдын алу және құжат рәсімдеу. Қызметтің алғашқы кезеңін тексерген соң қосамыз."
        }
      ]
    }
  };

  const COPY = {
    ru: {
      tape: "тестовые данные",
      title: "Что дальше: 3\u00a0пути в\u00a0Кокшетау",
      lead: (profName) => `Маршрут для профессии: <strong>${profName}</strong>. Нажми на корешок, чтобы оторвать его по перфорации и открыть шаг.`,
      openAll: "Открыть все 3 шага",
      closeAll: "Собрать корешки",
      steps: {
        study: { num: "01", title: "Учёба", serial: "КОРЕШОК 01 · СТАРТ", tease: "Где учиться в Кокшетау после 9 или 11 класса", tag: "шаг 1" },
        hire:  { num: "02", title: "Кто нанимает", serial: "КОРЕШОК 02 · МЕСТА", tease: "Куда обычно идут работать в городе и области", tag: "шаг 2" },
        work:  { num: "03", title: "Чем занимается", serial: "КОРЕШОК 03 · СМЕНА", tease: "Из чего состоит обычный рабочий день на старте", tag: "шаг 3" }
      },
      tearBtn: "Оторвать корешок",
      openedBadge: "Шаг открыт",
      foldBack: "Сложить обратно",
      testNote: "заполнит команда · тестовые данные",
      empty: "Для этой профессии маршрут пока не заполнен. Выбери другую клавишу наверху или возьми талон на разговор.",
      ctaKicker: "СЛЕДУЮЩИЙ ШАГ · КОКШЕТАУ",
      ctaLabel: (withWho) => `Поговорить 15 минут с ${withWho} из Кокшетау`,
      ctaSub: "Без имени и телефона: встреча в школе или онлайн в группе при педагоге.",
      ctaStubTop: "ТАЛОН",
      ctaStubMin: "15 МИН"
    },
    kk: {
      tape: "сынақ деректері",
      title: "Әрі қарай не: Көкшетаудағы 3\u00a0қадам",
      lead: (profName) => `Таңдалған мамандық: <strong>${profName}</strong>. Қадамды ашу үшін түбіртекті басып, перфорация бойымен үзіп көр.`,
      openAll: "Барлық 3 қадамды ашу",
      closeAll: "Түбіртектерді жабу",
      steps: {
        study: { num: "01", title: "Оқу", serial: "ТҮБІРТЕК 01 · БАСТАУ", tease: "9 не 11-сыныптан кейін Көкшетауда қайда оқуға болады", tag: "1-қадам" },
        hire:  { num: "02", title: "Кім жұмысқа алады", serial: "ТҮБІРТЕК 02 · ОРЫНДАР", tease: "Қала мен облыста әдетте қайда жұмысқа тұрады", tag: "2-қадам" },
        work:  { num: "03", title: "Немен айналысады", serial: "ТҮБІРТЕК 03 · ЖҰМЫС", tease: "Алғашқы жылдағы қарапайым жұмыс күні неден тұрады", tag: "3-қадам" }
      },
      tearBtn: "Түбіртекті үзу",
      openedBadge: "Қадам ашық",
      foldBack: "Қайта жабу",
      testNote: "команда толтырады · сынақ деректері",
      empty: "Бұл мамандық бойынша бағыт әлі толтырылмаған. Жоғарыдан басқа мамандықты таңда немесе сөйлесуге талон ал.",
      ctaKicker: "КЕЛЕСІ ҚАДАМ · КӨКШЕТАУ",
      ctaLabel: (withWho) => `Көкшетаулық ${withWho} 15 минут сөйлесу`,
      ctaSub: "Аты-жөнсіз және телефонсыз: мектепте не онлайн топта педагогпен бірге.",
      ctaStubTop: "ТАЛОН",
      ctaStubMin: "15 МИН"
    }
  };

  /* Монохромные линейные мини-схемы в духе канцелярских бланков (не шаблонный набор иконок) */
  const STEP_SVG = {
    study: `<svg class="p-glyph" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="5" width="10" height="18" rx="1.5"/>
      <rect x="15" y="5" width="10" height="18" rx="1.5"/>
      <path d="M6 10h4M6 14h4M6 18h3M18 10h4M18 14h4M18 18h3"/>
    </svg>`,
    hire: `<svg class="p-glyph" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 23h20"/>
      <rect x="6" y="7" width="9" height="16"/>
      <rect x="15" y="12" width="7" height="11"/>
      <path d="M9 11h3M9 15h3M9 19h3M18 16h1.5M18 19h1.5"/>
    </svg>`,
    work: `<svg class="p-glyph" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="5" y="4" width="18" height="20" rx="2"/>
      <path d="M10 4v3h8V4"/>
      <path d="M9 12l2 2 3-3M16 13h3M9 18l2 2 3-3M16 19h3"/>
    </svg>`
  };

  const root = document.getElementById("paths");
  if (!root) return;

  const els = {
    tape: document.getElementById("paths-tape"),
    title: document.getElementById("paths-title"),
    lead: document.getElementById("paths-lead"),
    toggleAll: document.getElementById("paths-toggle-all"),
    list: document.getElementById("paths-list"),
    talkBtn: document.getElementById("paths-talk"),
    ctaKicker: document.getElementById("paths-cta-kicker"),
    ctaLabel: document.getElementById("paths-cta-label"),
    ctaSub: document.getElementById("paths-cta-sub"),
    ctaStubTop: document.getElementById("paths-cta-stub-top"),
    ctaStubMin: document.getElementById("paths-cta-stub-min")
  };

  /* Первый шаг открыт сразу, чтобы было видно и содержимое, и механику отрыва на 2-м и 3-м корешках */
  let openSteps = new Set(["study"]);

  function getLang() {
    return window.SKO && window.SKO.lang === "kk" ? "kk" : "ru";
  }

  function getProfId() {
    return (window.SKO && window.SKO.profId) || "nurse";
  }

  function getProfObj(id) {
    const list = (window.SKO && window.SKO.professions) || [];
    return list.find((p) => p.id === id) || { id, ru: "Специалист", ruWith: "специалистом", kk: "Маман", kkWith: "маманмен" };
  }

  function getPathsSource() {
    const ext = window.SITE_DATA && window.SITE_DATA.paths;
    if (ext && ext.items && typeof ext.items === "object") return ext;
    return FALLBACK_PATHS;
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function syncToggleAllBtn(itemSteps) {
    const t = COPY[getLang()];
    const allOpen = itemSteps.length > 0 && itemSteps.every((s) => openSteps.has(s));
    els.toggleAll.textContent = allOpen ? t.closeAll : t.openAll;
    els.toggleAll.setAttribute("aria-pressed", String(allOpen));
    els.toggleAll.hidden = itemSteps.length === 0;
  }

  function setStepOpen(stepKey, shouldOpen) {
    if (shouldOpen) openSteps.add(stepKey);
    else openSteps.delete(stepKey);

    const card = els.list.querySelector(`[data-step="${stepKey}"]`);
    if (card) {
      card.classList.toggle("is-open", shouldOpen);
      const cover = card.querySelector(".p-cover");
      const refold = card.querySelector(".p-refold-btn");
      if (cover) {
        cover.setAttribute("aria-expanded", String(shouldOpen));
        cover.tabIndex = shouldOpen ? -1 : 0;
      }
      if (refold) {
        refold.tabIndex = shouldOpen ? 0 : -1;
      }
    }
    const allSteps = [...els.list.querySelectorAll("[data-step]")].map((n) => n.dataset.step);
    syncToggleAllBtn(allSteps);
  }

  function render() {
    const lang = getLang();
    const profId = getProfId();
    const prof = getProfObj(profId);
    const t = COPY[lang];
    const source = getPathsSource();
    const items = Array.isArray(source.items && source.items[profId]) ? source.items[profId] : [];
    const isTest = source.isTest !== false;

    els.tape.textContent = t.tape;
    els.tape.hidden = !isTest;
    els.title.textContent = t.title;
    els.lead.innerHTML = t.lead(escapeHtml(prof[lang] || prof.ru));

    els.ctaKicker.textContent = t.ctaKicker;
    els.ctaLabel.textContent = t.ctaLabel(lang === "kk" ? prof.kkWith : prof.ruWith);
    els.ctaSub.textContent = t.ctaSub;
    els.ctaStubTop.textContent = t.ctaStubTop;
    els.ctaStubMin.textContent = t.ctaStubMin;

    if (!items.length) {
      els.list.innerHTML = `<li class="paths-empty">${escapeHtml(t.empty)}</li>`;
      syncToggleAllBtn([]);
      return;
    }

    els.list.innerHTML = items.map((item, idx) => {
      const stepKey = item.step || (idx === 0 ? "study" : idx === 1 ? "hire" : "work");
      const meta = t.steps[stepKey] || {
        num: String(idx + 1).padStart(2, "0"),
        title: stepKey,
        serial: `0${idx + 1}`,
        tease: "",
        tag: ""
      };
      const isOpen = openSteps.has(stepKey);
      const text = item[lang] || item.ru || "";
      const sheetId = `paths-sheet-${stepKey}`;

      return `
        <li class="p-ticket p-ticket--${escapeHtml(stepKey)}${isOpen ? " is-open" : ""}" data-step="${escapeHtml(stepKey)}">
          <span class="p-fastener" aria-hidden="true"></span>
          <div class="p-spine">
            <div class="p-spine-left">
              <span class="p-num">${escapeHtml(meta.num)}</span>
              <span class="p-slash" aria-hidden="true">/</span>
              <h3 class="p-step-name">${escapeHtml(meta.title)}</h3>
            </div>
            ${STEP_SVG[stepKey] || ""}
          </div>
          <div class="p-perf" aria-hidden="true">
            <span class="p-notch p-notch--l"></span>
            <span class="p-notch p-notch--r"></span>
          </div>
          <div class="p-body-stack">
            <div class="p-sheet" id="${escapeHtml(sheetId)}">
              <div class="p-sheet-status">
                <span class="p-sheet-badge">${escapeHtml(t.openedBadge)}</span>
                <span>${escapeHtml(prof[lang] || prof.ru)}</span>
              </div>
              <p class="p-sheet-text">${escapeHtml(text)}</p>
              <div class="p-sheet-foot">
                ${isTest ? `<span class="p-sheet-note">${escapeHtml(t.testNote)}</span>` : "<span></span>"}
                <button type="button" class="p-refold-btn" data-refold="${escapeHtml(stepKey)}" tabindex="${isOpen ? "0" : "-1"}">${escapeHtml(t.foldBack)}</button>
              </div>
            </div>
            <button
              type="button"
              class="p-cover"
              data-tear="${escapeHtml(stepKey)}"
              aria-expanded="${isOpen}"
              aria-controls="${escapeHtml(sheetId)}"
              tabindex="${isOpen ? "-1" : "0"}"
            >
              <span class="p-cover-serial">
                <span>${escapeHtml(meta.serial)}</span>
                <span>${escapeHtml(prof[lang] || prof.ru)}</span>
              </span>
              <span class="p-cover-hint">${escapeHtml(meta.tease)}</span>
              <span class="p-cover-action">
                <span class="p-cover-cta">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <circle cx="6" cy="6" r="2.5"/>
                    <circle cx="6" cy="18" r="2.5"/>
                    <path d="M8.1 7.6L19 16M8.1 16.4L19 8"/>
                  </svg>
                  <span>${escapeHtml(t.tearBtn)}</span>
                </span>
                <span class="p-cover-tag">${escapeHtml(meta.tag)}</span>
              </span>
            </button>
          </div>
        </li>
      `;
    }).join("");

    syncToggleAllBtn(items.map((it, idx) => it.step || (idx === 0 ? "study" : idx === 1 ? "hire" : "work")));
  }

  /* Клики по отрывным корешкам и кнопке «Сложить обратно» */
  els.list.addEventListener("click", (e) => {
    const tearBtn = e.target.closest("[data-tear]");
    if (tearBtn) {
      const key = tearBtn.dataset.tear;
      setStepOpen(key, true);
      const refold = els.list.querySelector(`[data-refold="${key}"]`);
      if (refold) refold.focus({ preventScroll: true });
      return;
    }

    const refoldBtn = e.target.closest("[data-refold]");
    if (refoldBtn) {
      const key = refoldBtn.dataset.refold;
      setStepOpen(key, false);
      const cover = els.list.querySelector(`[data-tear="${key}"]`);
      if (cover) cover.focus({ preventScroll: true });
    }
  });

  /* Кнопка «Открыть все 3 шага» / «Собрать корешки» */
  els.toggleAll.addEventListener("click", () => {
    const cards = [...els.list.querySelectorAll("[data-step]")];
    const allSteps = cards.map((c) => c.dataset.step);
    const allOpen = allSteps.length > 0 && allSteps.every((s) => openSteps.has(s));
    const reduced = window.SKO && window.SKO.reducedMotion && window.SKO.reducedMotion();

    allSteps.forEach((stepKey, idx) => {
      const delay = reduced ? 0 : idx * 65;
      setTimeout(() => setStepOpen(stepKey, !allOpen), delay);
    });
  });

  /* Кнопка-талон «Поговорить 15 минут…» */
  els.talkBtn.addEventListener("click", () => {
    if (window.SKO && typeof window.SKO.openTalk === "function") {
      window.SKO.openTalk();
    }
  });

  /* Смена языка или профессии */
  let lastProfId = getProfId();
  document.addEventListener("sko:change", () => {
    const nextProfId = getProfId();
    if (nextProfId !== lastProfId) {
      lastProfId = nextProfId;
      openSteps = new Set(["study"]);
    }
    render();
  });

  render();
})();
