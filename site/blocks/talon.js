/* ==========================================================================
   block:talon — логика отрывного талона электронной очереди
   Не меняет app.js: подхватывает события на #cta, #talk-go и "sko:change".
   Казахские тексты: черновик, нужна проверка носителем.
   ========================================================================== */
(function () {
  "use strict";

  const COPY = {
    ru: {
      queueLabel: "ЭЛЕКТРОННАЯ ОЧЕРЕДЬ · КОКШЕТАУ",
      safetyFine: "Без ФИО, телефона и геолокации. Уехать или остаться, решаешь только ты.",
      perfTag: "ЛИНИЯ ОТРЫВА",
      stubHead: "КОРЕШОК ДЛЯ ПРОФОРИЕНТАТОРА",
      whenLabel: "Удобное время",
      stampWord: "ВЗЯТ",
      tornSummary: (num, grade, school, when) => {
        const parts = [`${grade} класс`];
        if (school) parts.push(`школа № ${school}`);
        if (when) parts.push(when.toLowerCase());
        return `Корешок оторван (${parts.join(", ")}). Запомни ${num}.`;
      }
    },
    kk: {
      queueLabel: "ЭЛЕКТРОНДЫ КЕЗЕК · КӨКШЕТАУ",
      safetyFine: "Аты-жөнсіз, телефонсыз және геолокациясыз. Кету не қалу, шешім тек өзіңде.",
      perfTag: "ҮЗУ СЫЗЫҒЫ",
      stubHead: "КӘСІБИ БАҒДАР БЕРУШІГЕ ТҮБІРТЕК",
      whenLabel: "Ыңғайлы уақыт",
      stampWord: "АЛЫНДЫ",
      tornSummary: (num, grade, school, when) => {
        const parts = [`${grade}-сынып`];
        if (school) parts.push(`№ ${school} мектеп`);
        if (when) parts.push(when.toLowerCase());
        return `Түбіртек үзілді (${parts.join(", ")}). ${num} нөмірін есте сақта.`;
      }
    }
  };

  const sheet = document.getElementById("sheet-talk");
  const ticket = document.getElementById("ticket");
  const talkGo = document.getElementById("talk-go");
  const stamp = document.getElementById("t-stamp");
  const numEl = document.getElementById("t-num");
  const gradeEl = document.getElementById("t-grade");
  const schoolEl = document.getElementById("t-school");
  const whenWrap = document.getElementById("t-when");
  const ctaBtn = document.getElementById("cta");

  if (!sheet || !ticket || !talkGo || !stamp) return;

  const els = {
    queueLabel: document.getElementById("talon-queue-label"),
    date: document.getElementById("talon-date"),
    safetyFine: document.getElementById("talon-safety-fine"),
    perfTag: document.getElementById("talon-perf-tag"),
    stubHead: document.getElementById("talon-stub-head"),
    whenLabel: document.getElementById("talon-when-label"),
    tornMsg: document.getElementById("talon-torn-msg"),
    stub: document.getElementById("talon-stub")
  };

  const today = new Date().toLocaleDateString("ru-RU");

  function getLang() {
    return window.SKO && window.SKO.lang === "kk" ? "kk" : "ru";
  }

  function applyCopy() {
    const t = COPY[getLang()];
    if (els.queueLabel) els.queueLabel.textContent = t.queueLabel;
    if (els.date) els.date.textContent = today;
    if (els.safetyFine) els.safetyFine.textContent = t.safetyFine;
    if (els.perfTag) els.perfTag.textContent = t.perfTag;
    if (els.stubHead) els.stubHead.textContent = t.stubHead;
    if (els.whenLabel) els.whenLabel.textContent = t.whenLabel;
    if (whenWrap) whenWrap.setAttribute("aria-label", t.whenLabel);
  }

  function setStubDisabled(disabled) {
    if (gradeEl) gradeEl.disabled = disabled;
    if (schoolEl) schoolEl.disabled = disabled;
    if (whenWrap) {
      whenWrap.querySelectorAll("button").forEach((b) => {
        b.disabled = disabled;
      });
    }
  }

  function resetTearState() {
    ticket.classList.remove("talon--torn");
    setStubDisabled(false);
    if (els.tornMsg) {
      els.tornMsg.hidden = true;
      els.tornMsg.textContent = "";
    }
    applyCopy();
  }

  function onTakeTicket() {
    const t = COPY[getLang()];
    /* Извлекаем номер талона, который app.js только что подставил в штамп или #t-num */
    const rawNum = (numEl && numEl.textContent) || "";
    const match = rawNum.match(/№\s*\d+/);
    const numPart = match ? match[0] : "";

    /* Штамп «ВЗЯТ» / «АЛЫНДЫ» остаётся на верхней части термобумажного талона */
    stamp.innerHTML = numPart ? `${t.stampWord}<br>${numPart}` : t.stampWord;
    stamp.classList.remove("on");
    void stamp.offsetWidth;
    stamp.classList.add("on");

    /* Отрываем нижний корешок по перфорации */
    ticket.classList.add("talon--torn");
    setStubDisabled(true);

    if (els.tornMsg) {
      const grade = (gradeEl && gradeEl.value) || "10";
      const school = (schoolEl && schoolEl.value.trim()) || "";
      const activeWhen = whenWrap && whenWrap.querySelector('.chip[aria-pressed="true"]');
      const whenText = activeWhen ? activeWhen.textContent.trim() : "";
      els.tornMsg.textContent = t.tornSummary(rawNum || numPart, grade, school, whenText);
      els.tornMsg.hidden = false;
    }
  }

  /* Вешаем обработчики после app.js: при открытии листа сбрасываем отрыв, при взятии — отрываем */
  if (ctaBtn) {
    ctaBtn.addEventListener("click", () => {
      resetTearState();
    });
  }

  talkGo.addEventListener("click", () => {
    onTakeTicket();
  });

  document.addEventListener("sko:change", applyCopy);

  applyCopy();
})();
