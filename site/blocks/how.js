/* block:how — владелец Claude. Состояние: window.SKO, событие "sko:change".
   «Как считает касса»: формула с живыми числами выбранной профессии (Кокшетау),
   «Не собираем»: аннулированный чек, строки зачёркиваются, когда блок виден.
   Казахский — черновик, нужна проверка носителем языка. */
(function () {
  const S = {
    ru: {
      kicker: "Касса не врёт, если видно, как она считает",
      title: "Как считает касса",
      test: "тестовые данные",
      formulaH: "Формула",
      kok: "Кокшетау",
      salary: "Зарплата на руки",
      salaryNote: "типичная зарплата × 0,8 (налоги, примерно; проверим по закону)",
      rent: "Аренда 1-комнатной",
      rentNote: "будет: срез объявлений krisha.kz вручную, с датой",
      trans: "Проезд в месяц",
      transNote: "будет: тариф автобуса × поездки, с датой",
      left: "Остаётся в месяц",
      foot: "Зарплаты и вакансии будут из ручного среза hh.kz с датой. Сейчас все числа тестовые.",
      own: "Подставить свои цифры",
      voidH: "Не собираем",
      v1: "Имя и фамилию",
      v2: "Номер телефона",
      v3: "Где ты находишься",
      v4: "Оценки и электронный дневник",
      v5: "Фото",
      voidStamp: "аннулировано",
      voidFoot: "Для талона нужны только профессия, класс, номер школы и удобное время. Разговор организует профориентатор, в школе или онлайн в группе.",
      closed: "Смена закрыта",
      fair: "Остаться или уехать — оба выбора нормальные. Касса только показывает цифры.",
      meta: "Хакатон YOUTHERA 2026 · кейс «Остаться — значит выбрать» · прототип",
    },
    kk: {
      kicker: "Касса қалай есептейтіні көрініп тұрса, ол алдамайды",
      title: "Касса қалай есептейді",
      test: "сынақ деректері",
      formulaH: "Формула",
      kok: "Көкшетау",
      salary: "Қолға тиетін жалақы",
      salaryNote: "әдеттегі жалақы × 0,8 (салық, шамамен; заң бойынша тексереміз)",
      rent: "1 бөлмелі пәтер жалы",
      rentNote: "болады: krisha.kz хабарландыруларының қолмен жасалған үзіндісі, күнімен",
      trans: "Айлық жол ақысы",
      transNote: "болады: автобус тарифі × сапарлар, күнімен",
      left: "Айына қалады",
      foot: "Жалақы мен бос орындар hh.kz-тен қолмен алынған үзіндіден болады, күнімен. Қазір барлық сандар сынақ.",
      own: "Өз сандарымды қою",
      voidH: "Жинамаймыз",
      v1: "Аты-жөнің",
      v2: "Телефон нөмірің",
      v3: "Қай жерде екенің",
      v4: "Бағаларың мен электрондық күнделік",
      v5: "Фото",
      voidStamp: "жойылды",
      voidFoot: "Талон үшін тек мамандық, сынып, мектеп нөмірі және ыңғайлы уақыт керек. Әңгімені кәсіптік бағдар беруші ұйымдастырады: мектепте немесе онлайн топта.",
      closed: "Ауысым жабылды",
      fair: "Қалу да, кету де — екеуі де қалыпты таңдау. Касса тек сандарды көрсетеді.",
      meta: "YOUTHERA 2026 хакатоны · «Остаться — значит выбрать» кейсі · прототип",
    },
  };

  const $ = (sel) => document.querySelector(sel);

  function render() {
    const SKO = window.SKO;
    if (!SKO) return;
    const t = S[SKO.lang] || S.ru;
    document.querySelectorAll("[data-how]").forEach((el) => {
      const v = t[el.dataset.how];
      if (typeof v === "string") el.textContent = v;
    });
    const p = SKO.professions.find((x) => x.id === SKO.profId);
    if (p) $("#how-prof").textContent = p[SKO.lang].toLowerCase();
    const r = SKO.calc("kokshetau");
    const set = (id, n) => { $(id).textContent = r ? SKO.fmt(n) + " ₸" : "—"; };
    if (r) {
      set("#how-net", r.net);
      set("#how-rent", -r.rent);
      set("#how-tr", -r.tr);
      set("#how-left", r.left);
    }
    // перещёлкнуть цифры, как на табло, при каждой смене
    const card = $(".formula");
    if (card && !SKO.reducedMotion()) {
      card.classList.remove("tick");
      void card.offsetWidth;
      card.classList.add("tick");
    }
  }

  document.addEventListener("sko:change", render);
  $("#how-own").addEventListener("click", () => window.SKO && window.SKO.openOwn());

  // Строки «Не собираем» зачёркиваются по очереди, когда чек виден
  const voidCard = $(".void");
  if ("IntersectionObserver" in window && voidCard) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          voidCard.classList.add("is-void");
          io.disconnect();
        }
      });
    }, { threshold: 0.45 });
    io.observe(voidCard);
  } else if (voidCard) {
    voidCard.classList.add("is-void");
  }

  render();
})();
