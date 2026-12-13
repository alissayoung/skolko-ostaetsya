/* ==========================================================================
   «Сколько остаётся. Кокшетау»: логика первого экрана
   Работает по двойному щелчку (без сборки и CDN) и совместим с tools/build.mjs
   (берёт window.SITE_DATA при офлайн-сборке, иначе встроенные тестовые данные).
   ========================================================================== */
(function () {
  "use strict";

  const DEFAULT_NET_RATIO = 0.8; // приблизительно, проверить по официальному калькулятору РК
  const MAX_AMOUNT = 99999999;

  /* Тестовые данные (синхронизированы с data/professions.json и data/city-costs.json) */
  const FALLBACK_DATA = {
    professions: {
      nurse:       { kokshetau: { salary: { value: 240000 }, vacancies: { value: 12 } }, astana: { salary: { value: 320000 }, vacancies: { value: 48 } } },
      teacher:     { kokshetau: { salary: { value: 300000 }, vacancies: { value: 9  } }, astana: { salary: { value: 400000 }, vacancies: { value: 36 } } },
      electrician: { kokshetau: { salary: { value: 280000 }, vacancies: { value: 7  } }, astana: { salary: { value: 420000 }, vacancies: { value: 31 } } },
      welder:      { kokshetau: { salary: { value: 350000 }, vacancies: { value: 6  } }, astana: { salary: { value: 470000 }, vacancies: { value: 22 } } },
      programmer:  { kokshetau: { salary: { value: 400000 }, vacancies: { value: 4  } }, astana: { salary: { value: 650000 }, vacancies: { value: 83 } } },
      accountant:  { kokshetau: { salary: { value: 290000 }, vacancies: { value: 15 } }, astana: { salary: { value: 430000 }, vacancies: { value: 74 } } },
      cook:        { kokshetau: { salary: { value: 210000 }, vacancies: { value: 14 } }, astana: { salary: { value: 270000 }, vacancies: { value: 56 } } },
      police:      { kokshetau: { salary: { value: 310000 }, vacancies: { value: 3  } }, astana: { salary: { value: 390000 }, vacancies: { value: 11 } } }
    },
    "city-costs": {
      kokshetau: { rent1room: { value: 120000 }, transportMonth: { value: 6000 } },
      astana:    { rent1room: { value: 220000 }, transportMonth: { value: 9000 } }
    }
  };

  const SITE_DATA = (typeof window !== "undefined" && window.SITE_DATA) ? window.SITE_DATA : FALLBACK_DATA;

  const PROF_LIST = [
    { id: "nurse",       ru: "Медсестра",   ruWith: "медсестрой",    kk: "Мейіргер",      kkWith: "мейіргермен" },
    { id: "teacher",     ru: "Учитель",     ruWith: "учителем",      kk: "Мұғалім",       kkWith: "мұғаліммен" },
    { id: "electrician", ru: "Электрик",    ruWith: "электриком",    kk: "Электрші",      kkWith: "электршімен" },
    { id: "welder",      ru: "Сварщик",     ruWith: "сварщиком",     kk: "Дәнекерлеуші",  kkWith: "дәнекерлеушімен" },
    { id: "programmer",  ru: "Программист", ruWith: "программистом", kk: "Бағдарламашы",  kkWith: "бағдарламашымен" },
    { id: "accountant",  ru: "Бухгалтер",   ruWith: "бухгалтером",   kk: "Бухгалтер",     kkWith: "бухгалтермен" },
    { id: "cook",        ru: "Повар",       ruWith: "поваром",       kk: "Аспаз",         kkWith: "аспазбен" },
    { id: "police",      ru: "Полицейский", ruWith: "полицейским",   kk: "Полицей",       kkWith: "полицеймен" }
  ];

  const T = {
    ru: {
      pageTitle: "Сколько остаётся. Кокшетау",
      brand: "Сколько остаётся",
      title: "Сколько остаётся в\u00a0месяц?",
      lead: "Выбери профессию. Касса вычтет жильё и\u00a0проезд из\u00a0зарплаты в\u00a0Кокшетау и\u00a0в\u00a0Астане.",
      chooseProfession: "Выбор профессии",
      kok: "Кокшетау",
      ast: "Астана",
      cash: "КАССА",
      check: "ЧЕК",
      salary: "Зарплата*",
      salaryGross: "Зарплата до налогов",
      net: "на руки, после налогов (примерно 80%)",
      rent: "Аренда",
      trans: "Проезд",
      left: "ОСТАЁТСЯ В МЕСЯЦ",
      vacStamp: (n) => `Вакансий: ${n}`,
      more: "больше на",
      own: "Свои цифры",
      how: "Откуда цифры?",
      howH: "Откуда цифры?",
      howText: "Сейчас на чеках тестовые цифры. В рабочей версии: зарплаты и вакансии из среза hh.kz, аренда из среза krisha.kz, у каждой цифры указана дата.",
      howFormula: "Формула: 80% от зарплаты (примерно на руки) минус аренда 1-комнатной квартиры и проезд за месяц.",
      cta: (p) => `Поговорить 15 минут с ${p} из Кокшетау`,
      vMoney: (c, d) => `В ${c} остаётся на <b>${d}</b> больше.`,
      vSame: "Остаётся почти одинаково.",
      vVac: (c, x) => `Вакансий больше в ${c}: в ${x} раза.`,
      cityIn: { kokshetau: "Кокшетау", astana: "Астане" },
      ownH: "Свои цифры",
      ownNote: "Например, если будешь жить с\u00a0родителями, аренда: 0.",
      parents: "Живу с родителями в Кокшетау",
      reprint: "Пробить заново",
      reset: "Сбросить",
      close: "Закрыть",
      invalid: "Введи целое число от 0 до 99 999 999 ₸.",
      noData: "Для этой профессии пока не хватает данных. Выбери другую клавишу.",
      talkH: "Талон на разговор",
      talkNote: "Имя и телефон не нужны. Разговор проходит в школе или онлайн в группе, его организует профориентатор.",
      grade: "Класс",
      school: "Школа №",
      when: ["После уроков", "В субботу", "Онлайн"],
      take: "Взять талон",
      taken: "Записан",
      done: "Профориентатор передаст время через школу.",
      mock: "В макете заявка никуда не отправляется.",
      test: "тестовые данные",
      talon: "ТАЛОН"
    },
    kk: {
      pageTitle: "Қанша қалады? Көкшетау",
      brand: "Қанша қалады",
      title: "Айына қанша қалады?",
      lead: "Мамандықты таңда. Касса Көкшетау мен Астанадағы жалақыдан тұрғын үй мен жол ақысын шегереді.",
      chooseProfession: "Мамандықты таңдау",
      kok: "Көкшетау",
      ast: "Астана",
      cash: "КАССА",
      check: "ЧЕК",
      salary: "Жалақы*",
      salaryGross: "Салыққа дейінгі жалақы",
      net: "қолға, салықтан кейін (шамамен 80%)",
      rent: "Пәтер",
      trans: "Жолақы",
      left: "АЙЫНА ҚАЛАДЫ",
      vacStamp: (n) => `${n} бос орын`,
      more: "артық",
      own: "Өз сандарым",
      how: "Сандар қайдан?",
      howH: "Сандар қайдан?",
      howText: "Қазір чектерде сынақ деректері тұр. Жұмыс нұсқасында: жалақы мен бос орын hh.kz сайтынан, пәтер krisha.kz сайтынан алынады, әр санның күні жазылады.",
      howFormula: "Формула: жалақының 80%-ы (шамамен қолға) минус 1 бөлмелі пәтер және айлық жолақы.",
      cta: (p) => `Көкшетаулық ${p} 15 минут сөйлесу`,
      vMoney: (c, d) => `${c} <b>${d}</b> артық қалады.`,
      vSame: "Шамамен бірдей қалады.",
      vVac: (c, x) => `Бос орын ${c} көбірек: ${x} есе.`,
      cityIn: { kokshetau: "Көкшетауда", astana: "Астанада" },
      ownH: "Өз сандарым",
      ownNote: "Мысалы, ата-анаңмен тұрсаң, пәтер ақысы: 0.",
      parents: "Көкшетауда ата-анаммен тұрамын",
      reprint: "Қайта есептеу",
      reset: "Қайтару",
      close: "Жабу",
      invalid: "0 мен 99 999 999 ₸ аралығындағы санды жаз.",
      noData: "Бұл мамандық бойынша дерек жеткіліксіз. Басқа мамандықты таңда.",
      talkH: "Сөйлесуге талон",
      talkNote: "Аты-жөнің мен телефоның керек емес. Әңгіме мектепте немесе онлайн топта өтеді, оны кәсіби бағдар беруші ұйымдастырады.",
      grade: "Сынып",
      school: "Мектеп №",
      when: ["Сабақтан кейін", "Сенбіде", "Онлайн"],
      take: "Талон алу",
      taken: "Жазылды",
      done: "Уақытты мектеп арқылы хабарлайды.",
      mock: "Макетте өтінім ешқайда жіберілмейді.",
      test: "сынақ деректері",
      talon: "ТАЛОН"
    }
  };

  /* ---------- Состояние ---------- */
  let lang = "ru";
  let profId = "nurse";
  let ownByProf = Object.create(null);
  let checkNo = 1;
  let ticketNo = 17;
  let activeSheet = null;
  let lastTrigger = null;
  let timers = [];

  const $ = (sel) => document.querySelector(sel);
  const today = new Date().toLocaleDateString("ru-RU");
  const reducedMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function getProf() {
    return PROF_LIST.find((p) => p.id === profId) || PROF_LIST[0];
  }

  function clearTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers = [];
  }

  function parseAmount(raw) {
    if (typeof raw === "number") {
      if (!Number.isFinite(raw) || raw < 0 || raw > MAX_AMOUNT) return null;
      return Math.round(raw);
    }
    const text = String(raw ?? "").trim();
    if (!text) return null;
    if (!/^(?:\d+|\d{1,3}(?:[ \u00a0\u202f]\d{3})+)$/.test(text)) return null;
    const n = Number(text.replace(/\s/g, ""));
    if (!Number.isFinite(n) || n < 0 || n > MAX_AMOUNT) return null;
    return Math.round(n);
  }

  function fmt(n) {
    const sign = n < 0 ? "−" : "";
    const abs = Math.abs(Math.round(n));
    return sign + abs.toLocaleString("ru-RU").replace(/\u00a0/g, "\u202f");
  }

  function calcCity(cityKey, forProf = profId) {
    const job = SITE_DATA?.professions?.[forProf]?.[cityKey];
    const costs = SITE_DATA?.["city-costs"]?.[cityKey];
    const custom = ownByProf[forProf]?.[cityKey];
    if (!job || !costs) return null;

    const gross = custom && custom.sal !== undefined ? custom.sal : job.salary?.value;
    const rent = custom && custom.rent !== undefined ? custom.rent : costs.rent1room?.value;
    const tr = custom && custom.tr !== undefined ? custom.tr : costs.transportMonth?.value;
    const vac = job.vacancies?.value;

    if ([gross, rent, tr, vac].some((v) => typeof v !== "number" || !Number.isFinite(v))) return null;

    const net = Math.round(gross * DEFAULT_NET_RATIO);
    return { gross, net, rent, tr, left: net - rent - tr, vac };
  }

  /* ---------- Разметка содержимого чека (строка за строкой) ---------- */
  function receiptBodyHTML(cityKey, r, num) {
    const t = T[lang];
    const p = getProf();
    if (!r) {
      return `<div class="r-empty">${t.noData}</div>`;
    }
    const cityTitle = cityKey === "kokshetau" ? t.kok : t.ast;
    return `
      <div class="r-city r-line" style="--i:1">${cityTitle.toUpperCase()}</div>
      <div class="r-meta r-line" style="--i:2"><span>${t.cash} · ${t.check} № ${String(num).padStart(4, "0")}</span><span class="r-meta-sep" aria-hidden="true"> · </span><span class="r-meta-date">${today}</span></div>
      <hr class="r-hr r-line" style="--i:2">
      <div class="r-prof r-line" style="--i:3">${p[lang]}</div>
      <div class="row r-line" style="--i:4"><span class="row-label">${t.salary}</span><span class="row-dots" aria-hidden="true"></span><span class="row-val">${fmt(r.net)}</span></div>
      <div class="row r-line" style="--i:5"><span class="row-label">${t.rent}</span><span class="row-dots" aria-hidden="true"></span><span class="row-val row-val--neg">${fmt(-r.rent)}</span></div>
      <div class="row r-line" style="--i:6"><span class="row-label">${t.trans}</span><span class="row-dots" aria-hidden="true"></span><span class="row-val row-val--neg">${fmt(-r.tr)}</span></div>
      <hr class="r-hr r-hr--double r-line" style="--i:7">
      <div class="total r-line" style="--i:7"><small>${t.left}</small><b data-to="${r.left}" data-notype>${reducedMotion() ? fmt(r.left) : "0"}&nbsp;₸</b></div>
      <div class="r-lower r-line" style="--i:8">
        <div class="vac-stamp" data-notype>${t.vacStamp(r.vac)}</div>
        <div class="barcode" aria-hidden="true"></div>
      </div>
      <div class="r-foot r-line" style="--i:9">* ${t.net}</div>
    `;
  }

  /* Докрутка итоговой суммы (как на табло кассы) */
  function rollTotal(el) {
    const target = Number(el.dataset.to);
    if (!Number.isFinite(target)) return;
    if (reducedMotion()) {
      el.textContent = fmt(target) + "\u00a0₸";
      return;
    }
    const start = performance.now();
    const duration = cssNum("--dur-roll", 460);
    function step(now) {
      const k = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - k, 3);
      el.textContent = fmt(target * eased) + "\u00a0₸";
      if (k < 1) requestAnimationFrame(step);
      else el.textContent = fmt(target) + "\u00a0₸";
    }
    requestAnimationFrame(step);
  }

  /* ---------- Печать по буквам: лента выходит рывками, строка набирается слева направо ---------- */
  let printToken = 0;
  const cssNum = (name, fallback) => {
    const v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
    return Number.isFinite(v) ? v : fallback;
  };

  /* Как настоящий термопринтер: головка неподвижна и печатает сразу всю строку точек,
     шаговый мотор выталкивает бумагу мелкими рывками, в конце нож отрезает чек.
     Поэтому текст не «набирается», а выходит уже напечатанным, ряд точек за рядом. */
  function printOne(rec, delay, token) {
    return new Promise((resolve) => {
      const lines = [...rec.querySelectorAll(".r-line")];
      const recTop = rec.getBoundingClientRect().top;
      const height = rec.getBoundingClientRect().height;
      const tops = lines.map((l) => l.getBoundingClientRect().top - recTop + 6);

      rec.classList.remove("done", "cut");
      rec.style.setProperty("--reveal", "0px");
      lines.forEach((l) => l.classList.remove("on"));

      const feedMs = cssNum("--dur-feed", 1000);
      const stepPx = cssNum("--feed-step", 3);
      let started = 0;
      let lastStep = -1;

      const frame = (now) => {
        if (token !== printToken) return resolve(false);
        if (!started) started = now;
        const k = Math.min((now - started) / feedMs, 1);
        // мотор сразу тянет бумагу и плавно тормозит к концу, двигается только целыми шагами
        const eased = 1 - Math.pow(1 - k, 1.7);
        const step = Math.floor((eased * height) / stepPx);
        if (step !== lastStep) {
          lastStep = step;
          const px = step * stepPx;
          rec.style.setProperty("--reveal", px + "px");
          lines.forEach((l, i) => {
            if (!l.classList.contains("on") && px >= tops[i]) {
              l.classList.add("on");
              const total = l.querySelector("[data-to]");
              if (total) rollTotal(total);
            }
          });
        }
        if (k < 1) return requestAnimationFrame(frame);
        lines.forEach((l) => l.classList.add("on"));
        rec.classList.add("done", "cut"); // нож: зубчатый край и лёгкий качок
        resolve(true);
      };
      timers.push(setTimeout(() => requestAnimationFrame(frame), delay));
    });
  }

  function showAllAtOnce() {
    document.querySelectorAll(".receipt").forEach((rec) => {
      rec.classList.remove("feeding");
      rec.classList.add("done");
      rec.querySelectorAll(".r-line").forEach((l) => l.classList.add("on"));
    });
    document.querySelectorAll(".total b").forEach(rollTotal);
  }

  /* Главная функция «печати» двух чеков */
  /* Старый чек отрывают по щели: делаем его копию, она падает и исчезает,
     а под ней сразу начинает выходить новая бумага. */
  function tearOff(box, stamp) {
    if (reducedMotion()) return false;
    const boxRect = box.getBoundingClientRect();
    let torn = false;
    [["#r-kok", "kok"], ["#r-ast", "ast"]].forEach(([sel, city]) => {
      const rec = $(sel);
      const reveal = rec.classList.contains("done")
        ? rec.offsetHeight + 10
        : parseFloat(rec.style.getPropertyValue("--reveal")) || 0;
      if (reveal < 24) return; // почти ничего не напечатано, отрывать нечего
      const r = rec.getBoundingClientRect();
      const wrap = document.createElement("div");
      wrap.className = "torn torn--" + city;
      wrap.setAttribute("aria-hidden", "true");
      wrap.style.left = r.left - boxRect.left + "px";
      wrap.style.top = r.top - boxRect.top + "px";
      wrap.style.width = r.width + "px";
      // рваный край сверху: зубцы разной высоты, как настоящий отрыв о нож
      const pts = [];
      for (let x = 0; x <= r.width; x += 7) pts.push(`${x.toFixed(1)}px ${(x / 7) % 2 ? 1 + Math.random() * 2 : 4 + Math.random() * 3}px`);
      pts.push(`100% 4px`, `100% ${reveal}px`, `0 ${reveal}px`);
      wrap.style.clipPath = `polygon(${pts.join(",")})`;

      const copy = rec.cloneNode(true);
      copy.removeAttribute("id");
      copy.querySelectorAll("[id]").forEach((el) => el.removeAttribute("id"));
      copy.classList.remove("cut", "feeding");
      copy.style.cssText = `width:${r.width}px;clip-path:none;transform:none;`;
      wrap.appendChild(copy);

      // большой штамп уезжает вместе с тем чеком, на котором стоит
      if (stamp.classList.contains("on") && box.dataset.winner === (city === "kok" ? "kokshetau" : "astana")) {
        const sc = stamp.cloneNode(true);
        sc.removeAttribute("id");
        const cs = getComputedStyle(stamp);
        sc.style.cssText = `position:absolute;margin:0;right:auto;bottom:auto;left:${stamp.offsetLeft - (r.left - boxRect.left)}px;top:${stamp.offsetTop - (r.top - boxRect.top)}px;width:${stamp.offsetWidth}px;height:${stamp.offsetHeight}px;transform:${cs.transform};opacity:${cs.opacity};visibility:visible;`;
        wrap.appendChild(sc);
      }
      box.appendChild(wrap);
      const done = () => wrap.remove();
      wrap.addEventListener("animationend", done, { once: true });
      setTimeout(done, cssNum("--dur-tear", 560) + 200);
      torn = true;
    });
    return torn;
  }

  function printReceipts() {
    clearTimers();
    const t = T[lang];
    const box = $("#receipts");
    const stamp = $("#stamp");
    const stage = $("#stage");
    const a = calcCity("kokshetau");
    const b = calcCity("astana");
    const tornNow = tearOff(box, stamp);
    const tearWait = tornNow ? cssNum("--tear-wait", 120) : 0;

    stage.setAttribute("aria-busy", "true");
    box.classList.remove("printed");
    stamp.classList.remove("on");
    void box.offsetWidth;

    $("#r-kok-body").innerHTML = receiptBodyHTML("kokshetau", a, checkNo);
    $("#r-ast-body").innerHTML = receiptBodyHTML("astana", b, checkNo + 1);
    checkNo += 2;

    $("#own").classList.toggle("linkbtn--active", Boolean(ownByProf[profId]));

    requestAnimationFrame(() => {
      box.classList.add("printed");
    });

    const token = ++printToken;
    box.classList.add("printing");
    const verdictEl = $("#verdict");
    verdictEl.classList.add("verdict--wait");
    const printed = reducedMotion()
      ? Promise.resolve(showAllAtOnce())
      : Promise.all([
          printOne($("#r-kok"), tearWait, token),
          printOne($("#r-ast"), tearWait + cssNum("--delay-astana", 90), token),
        ]);
    printed.then(() => { if (token === printToken) box.classList.remove("printing"); });

    if (!a || !b) {
      stamp.style.visibility = "hidden";
      verdictEl.textContent = t.noData;
      verdictEl.classList.remove("verdict--wait");
      stage.setAttribute("aria-busy", "false");
      return;
    }


    /* Вывод словами и круглый штамп разницы: только факты, без оценок */
    const diff = a.left - b.left;
    const winner = diff >= 0 ? "kokshetau" : "astana";
    const verdictParts = [];

    if (Math.abs(diff) < 5000) {
      box.dataset.winner = "";
      stamp.style.visibility = "hidden";
      stamp.innerHTML = "";
      verdictParts.push(t.vSame);
    } else {
      box.dataset.winner = winner;
      stamp.style.visibility = "visible";
      stamp.innerHTML = `${t.more}<br>${fmt(Math.abs(diff))}&nbsp;₸`;
      printed.then(() => {
        if (token !== printToken) return;
        verdictEl.classList.remove("verdict--wait");
        timers.push(setTimeout(() => {
          stamp.classList.add("on");
          stage.setAttribute("aria-busy", "false");
        }, reducedMotion() ? 0 : cssNum("--stamp-wait", 120)));
      });
      verdictParts.push(t.vMoney(t.cityIn[winner], fmt(Math.abs(diff)) + "\u00a0₸"));
    }

    const vMax = Math.max(a.vac, b.vac);
    const vMin = Math.max(1, Math.min(a.vac, b.vac));
    if (vMax / vMin >= 1.5) {
      const vacCity = a.vac > b.vac ? "kokshetau" : "astana";
      const ratio = (vMax / vMin).toFixed(1).replace(/\.0$/, "").replace(".", ",");
      verdictParts.push(t.vVac(t.cityIn[vacCity], ratio));
    }

    $("#verdict").innerHTML = verdictParts.join(" ");
    const p = getProf();
    $("#cta-text").textContent = t.cta(lang === "ru" ? p.ruWith : p.kkWith);

    if (Math.abs(diff) < 5000) {
      printed.then(() => {
        if (token !== printToken) return;
        verdictEl.classList.remove("verdict--wait");
        stage.setAttribute("aria-busy", "false");
      });
    }
  }

  /* ---------- Клавиши профессий ---------- */
  function drawKeys() {
    $("#keys").innerHTML = PROF_LIST.map((p) =>
      `<button type="button" class="key" data-id="${p.id}" aria-pressed="${p.id === profId}">${p[lang]}</button>`
    ).join("");
  }

  $("#keys").addEventListener("click", (e) => {
    const key = e.target.closest(".key");
    if (!key) return;
    selectProf(key.dataset.id);
  });

  function selectProf(id) {
    if (!PROF_LIST.some((p) => p.id === id)) return;
    profId = id;
    document.querySelectorAll(".key").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    const active = document.querySelector('.key[aria-pressed="true"]');
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center", behavior: reducedMotion() ? "auto" : "smooth" });
    printReceipts();
    emit();
  }

  /* ---------- Переключение языка ---------- */
  function setLang(next) {
    lang = next === "kk" ? "kk" : "ru";
    document.documentElement.lang = lang;
    document.title = T[lang].pageTitle;

    document.querySelectorAll("[data-lang]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.lang === lang));
    });
    document.querySelectorAll("[data-t]").forEach((el) => {
      const val = T[lang][el.dataset.t];
      if (typeof val === "string") el.innerHTML = val;
    });
    document.querySelectorAll("[data-t-aria]").forEach((el) => {
      const val = T[lang][el.dataset.tAria];
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });

    drawKeys();
    printReceipts();
    emit();
  }

  document.querySelectorAll("[data-lang]").forEach((btn) => {
    btn.addEventListener("click", () => setLang(btn.dataset.lang));
  });

  /* ---------- Нижние листы (доступность: фокус, Escape, возврат фокуса) ---------- */
  function openSheet(id, triggerEl) {
    lastTrigger = triggerEl || document.activeElement;
    const bg = $("#sheet-bg");
    const sheet = $(id);
    if (!sheet) return;

    document.querySelectorAll(".sheet").forEach((s) => {
      s.classList.remove("show");
      s.hidden = true;
    });
    bg.hidden = false;
    sheet.hidden = false;
    activeSheet = sheet;

    requestAnimationFrame(() => {
      bg.classList.add("show");
      sheet.classList.add("show");
      const firstFocusable = sheet.querySelector("input, select, button:not([data-close])") || sheet.querySelector("button");
      if (firstFocusable) firstFocusable.focus();
    });
  }

  function closeSheets() {
    if (!activeSheet) return;
    const bg = $("#sheet-bg");
    const closing = activeSheet;
    activeSheet = null;

    bg.classList.remove("show");
    closing.classList.remove("show");

    const hideDelay = reducedMotion() ? 0 : 340;
    setTimeout(() => {
      if (!activeSheet) bg.hidden = true;
      if (activeSheet !== closing) closing.hidden = true;
    }, hideDelay);

    if (lastTrigger && typeof lastTrigger.focus === "function") {
      lastTrigger.focus();
    }
  }

  $("#sheet-bg").addEventListener("click", closeSheets);
  document.querySelectorAll("[data-close]").forEach((btn) => btn.addEventListener("click", closeSheets));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && activeSheet) closeSheets();
  });

  /* Лист «Свои цифры» */
  $("#own").addEventListener("click", (e) => {
    const a = calcCity("kokshetau");
    const b = calcCity("astana");
    if (!a || !b) return;
    const pairs = [
      ["sal-kok", a.gross], ["sal-ast", b.gross],
      ["rent-kok", a.rent], ["rent-ast", b.rent],
      ["tr-kok", a.tr],     ["tr-ast", b.tr]
    ];
    pairs.forEach(([id, val]) => { $("#in-" + id).value = String(val); });
    $("#parents").setAttribute("aria-pressed", String(a.rent === 0));
    $("#own-error").textContent = "";
    openSheet("#sheet-own", e.currentTarget);
  });

  $("#parents").addEventListener("click", (e) => {
    const on = e.currentTarget.getAttribute("aria-pressed") !== "true";
    e.currentTarget.setAttribute("aria-pressed", String(on));
    const baseRent = SITE_DATA?.["city-costs"]?.kokshetau?.rent1room?.value ?? 120000;
    $("#in-rent-kok").value = on ? "0" : String(baseRent);
  });

  $("#own-reset").addEventListener("click", () => {
    delete ownByProf[profId];
    closeSheets();
    setTimeout(printReceipts, reducedMotion() ? 0 : 180);
    emit(); // блоки ниже пересчитают свои числа
  });

  $("#own-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const ids = ["sal-kok", "sal-ast", "rent-kok", "rent-ast", "tr-kok", "tr-ast"];
    const vals = {};
    for (const id of ids) {
      const input = $("#in-" + id);
      const parsed = parseAmount(input.value);
      if (parsed === null) {
        $("#own-error").textContent = T[lang].invalid;
        input.focus();
        return;
      }
      vals[id] = parsed;
    }
    $("#own-error").textContent = "";
    ownByProf[profId] = {
      kokshetau: { sal: vals["sal-kok"], rent: vals["rent-kok"], tr: vals["tr-kok"] },
      astana:    { sal: vals["sal-ast"], rent: vals["rent-ast"], tr: vals["tr-ast"] }
    };
    closeSheets();
    setTimeout(printReceipts, reducedMotion() ? 0 : 200);
    emit(); // блоки ниже пересчитают свои числа
  });

  /* Лист «Откуда цифры?» */
  $("#how").addEventListener("click", (e) => {
    openSheet("#sheet-how", e.currentTarget);
  });

  /* Лист «Талон на разговор» */
  $("#cta").addEventListener("click", (e) => {
    const t = T[lang];
    const p = getProf();
    $("#t-num").textContent = `${t.talon} № ${String(ticketNo).padStart(3, "0")}`;
    $("#t-prof").textContent = `${p[lang]} · ${t.kok}`;
    $("#t-when").innerHTML = t.when.map((w, i) =>
      `<button type="button" class="chip" aria-pressed="${i === 0}">${w}</button>`
    ).join("");
    $("#t-stamp").classList.remove("on");
    $("#t-stamp").innerHTML = "";
    $("#talk-go").disabled = false;
    $("#talk-go").textContent = t.take;
    openSheet("#sheet-talk", e.currentTarget);
  });

  $("#t-when").addEventListener("click", (e) => {
    const chip = e.target.closest(".chip");
    if (!chip) return;
    e.currentTarget.querySelectorAll(".chip").forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
  });

  $("#talk-go").addEventListener("click", (e) => {
    const t = T[lang];
    const stamp = $("#t-stamp");
    stamp.innerHTML = `${t.taken}<br>№ ${String(ticketNo).padStart(3, "0")}`;
    stamp.classList.remove("on");
    void stamp.offsetWidth;
    stamp.classList.add("on");
    e.currentTarget.disabled = true;
    e.currentTarget.textContent = t.done;
    ticketNo += 1;
  });

  /* ---------- Общий API для блоков ниже первого экрана (site/blocks/*.js) ----------
     Блоки не трогают app.js: читают состояние через window.SKO и слушают событие "sko:change". */
  function emit() {
    document.dispatchEvent(new CustomEvent("sko:change", { detail: { lang, profId } }));
  }

  window.SKO = {
    get lang() { return lang; },
    get profId() { return profId; },
    professions: PROF_LIST,          // [{ id, ru, kk, ruWith, kkWith }]
    data: SITE_DATA,                 // professions, city-costs, i18n (все isTest: true)
    calc: (cityKey, forProf) => calcCity(cityKey, forProf), // { gross, net, rent, tr, left, vac } | null
    fmt,                             // 192000 -> "192 000", минус U+2212
    reducedMotion,
    selectProf: (id) => { selectProf(id); const s = $("#stage"); if (s) s.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" }); },
    openTalk: () => $("#cta").click(),
    openOwn: () => $("#own").click(),
    openHow: () => $("#how").click(),
  };

  /* Старт */
  setLang("ru");
})();
