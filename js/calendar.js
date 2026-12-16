/* Maria, Wrapped: 6. The toilet birthday calendar (verjaardagskalender) + countdown */
(function () {
  "use strict";
  const MU = window.MU;
  const MONTHS = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september", "oktober", "november", "december"];

  /* ---------- calendar-day maths in the birthday time zone ----------
     Days are counted between calendar dates; the time part is wall-clock time left today.
     DST therefore never moves the date or creates 23/25-hour "days". */
  MU.calendarState = function (now) {
    const b = MU.cfg.birthday;
    const tz = b.timeZone || "Europe/Amsterdam";
    const z = MU.zoned(now || MU.now(), tz);
    const bday = (y) => ({ y, m: b.month, d: Math.min(b.day, new Date(Date.UTC(y, b.month, 0)).getUTCDate()) });
    let t = bday(z.y);
    if (z.m === t.m && z.d === t.d) return { birthday: true, z, target: t };
    const today = MU.dayIndex(z.y, z.m, z.d);
    if (MU.dayIndex(t.y, t.m, t.d) < today) t = bday(z.y + 1);
    const nights = MU.dayIndex(t.y, t.m, t.d) - today;
    const left = (nights - 1) * 86400 + (86400 - (z.h * 3600 + z.mi * 60 + z.s));
    return {
      birthday: false, z, target: t, nights,
      d: Math.floor(left / 86400), h: Math.floor((left % 86400) / 3600), mi: Math.floor((left % 3600) / 60), s: left % 60
    };
  };

  /* ---------- split-flap card ---------- */
  function Flap(initial) {
    const el = MU.h("span", { class: "flap", "aria-hidden": "true" });
    const mk = (cls) => { const s = MU.h("span", { class: "flap__h " + cls }); const b = MU.h("b"); s.append(b); el.append(s); return b; };
    const top = mk("flap__h--top"), bot = mk("flap__h--bot"), lt = mk("flap__leaf--top"), lb = mk("flap__leaf--bot");
    const leafTop = lt.parentNode, leafBot = lb.parentNode;
    let cur = initial == null ? "" : String(initial);
    top.textContent = bot.textContent = lt.textContent = lb.textContent = cur;
    leafTop.style.visibility = leafBot.style.visibility = "hidden";
    let anims = [];
    return {
      el,
      set(v, animate) {
        v = String(v);
        if (v === cur) return;
        const old = cur; cur = v;
        anims.forEach((a) => a.cancel()); anims = [];
        if (!animate || MU.rm || !el.animate) {
          top.textContent = bot.textContent = lt.textContent = lb.textContent = v;
          leafTop.style.visibility = leafBot.style.visibility = "hidden";
          return;
        }
        top.textContent = v; bot.textContent = old; lt.textContent = old; lb.textContent = v;
        leafTop.style.visibility = leafBot.style.visibility = "visible";
        const a1 = leafTop.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-90deg)" }], { duration: 230, easing: "cubic-bezier(.55,0,.9,.45)", fill: "forwards" });
        const a2 = leafBot.animate([{ transform: "rotateX(90deg)" }, { transform: "rotateX(0deg)" }], { duration: 260, delay: 230, easing: "cubic-bezier(.2,.9,.3,1.25)", fill: "forwards" });
        anims = [a1, a2];
        a2.onfinish = () => { bot.textContent = v; leafTop.style.visibility = leafBot.style.visibility = "hidden"; a1.cancel(); a2.cancel(); };
      }
    };
  }
  MU.Flap = Flap;

  /* ---------- SVG pieces ---------- */
  const tilesSVG = (tile) =>
    '<svg class="cal__tiles" aria-hidden="true"><defs>' +
    '<pattern id="tilepat" width="72" height="72" patternUnits="userSpaceOnUse">' +
    '<rect width="72" height="72" fill="#D3DBE0"/><rect x="1" y="1" width="70" height="70" rx="2" fill="' + tile + '"/>' +
    '<path d="M3 4h64" stroke="#fff" stroke-opacity=".8" stroke-width="1"/></pattern>' +
    '<linearGradient id="walllight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#0A0F33" stop-opacity=".06"/></linearGradient>' +
    '</defs><rect width="100%" height="100%" fill="url(#tilepat)"/><rect width="100%" height="100%" fill="url(#walllight)"/></svg>';

  const hangSVG =
    '<svg class="calendar__hang" viewBox="0 0 340 80" preserveAspectRatio="xMidYMin meet" aria-hidden="true"><defs>' +
    '<radialGradient id="nail" cx=".35" cy=".35" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#B9C0CC"/><stop offset="1" stop-color="#6B7286"/></radialGradient>' +
    '<linearGradient id="ring" x1="0" x2="1"><stop offset="0" stop-color="#6B7286"/><stop offset=".45" stop-color="#F2F4F8"/><stop offset="1" stop-color="#7C8398"/></linearGradient></defs>' +
    '<path d="M170 13 L104 76 M170 13 L236 76" stroke="#2E3452" stroke-width="1.6" fill="none" stroke-linecap="round"/>' +
    '<ellipse cx="172" cy="16" rx="8" ry="3" fill="#0A0F33" opacity=".12"/>' +
    '<circle cx="170" cy="12" r="6.5" fill="url(#nail)"/>' +
    '<rect x="98" y="66" width="12" height="28" rx="6" fill="none" stroke="url(#ring)" stroke-width="3.4"/>' +
    '<rect x="230" y="66" width="12" height="28" rx="6" fill="none" stroke="url(#ring)" stroke-width="3.4"/></svg>';

  const bandSVG = (delft) => {
    let m = "";
    for (let x = 15; x < 300; x += 30) m += '<g transform="translate(' + x + ' 22)"><path d="M0-9c4 4 4 7 0 9-4-2-4-5 0-9zM0 9c4-4 4-7 0-9-4 2-4 5 0 9zM-9 0c4-4 7-4 9 0-2 4-5 4-9 0zM9 0c-4-4-7-4-9 0 2 4 5 4 9 0z" fill="#fff" opacity=".9"/><circle r="1.6" fill="' + delft + '"/></g>';
    return '<svg viewBox="0 0 300 45" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="300" height="45" fill="' + delft + '"/>' + m + '<path d="M0 43h300" stroke="#fff" stroke-opacity=".5"/></svg>';
  };

  const rollSVG =
    '<svg viewBox="0 0 160 210" aria-hidden="true"><defs>' +
    '<linearGradient id="chromeV" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F9FB"/><stop offset=".5" stop-color="#AEB6C2"/><stop offset="1" stop-color="#E4E8EE"/></linearGradient>' +
    '<linearGradient id="chromeH" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#C5CCD6"/><stop offset=".5" stop-color="#F7F9FB"/><stop offset="1" stop-color="#A3ACB9"/></linearGradient>' +
    '<linearGradient id="rollG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".55" stop-color="#F4F6F8"/><stop offset="1" stop-color="#D9DFE5"/></linearGradient>' +
    '<linearGradient id="sheetG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E9EDF1"/><stop offset=".15" stop-color="#FFFFFF"/><stop offset="1" stop-color="#F3F5F7"/></linearGradient>' +
    '<radialGradient id="rollShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#0A0F33" stop-opacity=".16"/><stop offset="1" stop-color="#0A0F33" stop-opacity="0"/></radialGradient></defs>' +
    '<ellipse cx="96" cy="160" rx="70" ry="44" fill="url(#rollShadow)"/>' +
    '<rect x="6" y="22" width="24" height="64" rx="7" fill="url(#chromeH)" stroke="#8D95A3" stroke-opacity=".5"/>' +
    '<rect x="26" y="47" width="112" height="9" rx="4.5" fill="url(#chromeV)"/>' +
    '<path d="M50 86 h82 v80 c-10 4 -20 -2 -28 2 s-18 6 -28 2 s-18 -4 -26 0 z" fill="url(#sheetG)" stroke="#C9D0D8" stroke-width=".8"/>' +
    '<path d="M52 128 h78" stroke="#B7C0CA" stroke-width="1" stroke-dasharray="2 3"/>' +
    '<rect x="44" y="20" width="96" height="70" rx="12" fill="url(#rollG)" stroke="#C9D0D8" stroke-width=".8"/>' +
    '<path d="M50 34 h84 M50 46 h84 M50 66 h84 M50 78 h84" stroke="#E2E7EC" stroke-width="1"/>' +
    '<ellipse cx="140" cy="55" rx="9" ry="35" fill="#EEF1F4" stroke="#C3CAD3" stroke-width=".8"/>' +
    '<ellipse cx="141" cy="55" rx="4" ry="13" fill="#C9A27A"/><ellipse cx="141.6" cy="55" rx="2.4" ry="9" fill="#8C6A49"/></svg>';

  MU.buildCalendar = function () {
    const c = MU.cfg.calendar;
    const p = MU.cfg.palette;
    const sec = MU.h("section", { class: "chapter cal", id: "ch-calendar", "data-chapter": "calendar", "aria-label": c.heading.nl || c.heading });
    sec.insertAdjacentHTML("afterbegin", tilesSVG(p.tile));
    const stage = MU.h("div", { class: "stage" });
    const head = MU.h("div", { class: "cal__head" });
    const h2 = MU.h("h2", { class: "chapter-title display", lang: "nl", "data-kinetic": "" });
    MU.split(h2, c.heading.nl || c.heading);
    head.append(h2);
    if (c.heading.en) head.append(MU.h("p", { class: "chapter-sub", text: c.heading.en }));

    const wall = MU.h("div", { class: "cal__wall", "data-push": "" });
    const calendar = MU.h("div", { class: "calendar" });
    calendar.insertAdjacentHTML("afterbegin", hangSVG);
    const pagesEl = MU.h("div", { class: "calendar__pages" });
    calendar.append(pagesEl);
    const roll = MU.h("div", { class: "roll", html: rollSVG, "data-depth": "0.4" });
    wall.append(calendar, roll);

    // countdown
    const flapsEl = MU.h("div", { class: "flaps", role: "timer", "aria-live": "off" });
    const sr = MU.h("p", { class: "sr-only", "aria-live": "polite" });
    const today = MU.h("div", { class: "cal__today", hidden: true });
    const lines = MU.h("div", { class: "cal__lines", "aria-live": "polite" });
    const lineEls = [MU.h("p", { class: "cal__line" }), MU.h("p", { class: "cal__line" })];
    lines.append(...lineEls);
    stage.append(head, wall, flapsEl, today, lines, sr);
    sec.append(stage);

    // build flap groups
    const groups = {};
    const mkGroup = (key, digits) => {
      const g = MU.h("div", { class: "flaps__group" });
      const row = MU.h("div", { class: "flaps__digits" });
      const flaps = [];
      for (let k = 0; k < digits; k++) { const f = Flap("0"); flaps.push(f); row.append(f.el); }
      g.append(row, MU.h("span", { class: "flaps__label", text: c.units[key] }));
      flapsEl.append(g);
      groups[key] = { flaps, set(v, anim) { const s = String(v).padStart(flaps.length, "0"); flaps.forEach((f, i) => f.set(s[i], anim)); } };
    };
    const first = MU.calendarState();
    mkGroup("days", Math.max(2, String(first.d || 0).length));
    mkGroup("hours", 2); mkGroup("minutes", 2); mkGroup("seconds", 2);

    // pages: from "today" flipping to the birthday page
    const name = MU.cfg.name || "";
    function makePage(y, m, d, isBirthday) {
      const page = MU.h("div", { class: "page" + (isBirthday ? " page--bday" : "") });
      const band = MU.h("div", { class: "page__band", html: bandSVG(p.delft) });
      const body = MU.h("div", { class: "page__body" });
      body.append(MU.h("p", { class: "page__day display", text: String(d) }), MU.h("p", { class: "page__month", lang: "nl", text: MONTHS[m - 1] }));
      const ls = MU.h("div", { class: "page__lines" });
      for (let k = 0; k < 3; k++) {
        const l = MU.h("span");
        if (isBirthday && k === 0) l.append(MU.h("span", { class: "page__name", text: name }));
        ls.append(l);
      }
      body.append(ls);
      page.append(band, body);
      return page;
    }
    function buildPages() {
      pagesEl.innerHTML = "";
      const st = MU.calendarState();
      const t = st.target;
      const seq = [];
      const base = Date.UTC(st.z.y, st.z.m - 1, st.z.d);
      if (st.birthday) seq.push(base - 86400000);
      else { const n = Math.min(st.nights, 4); for (let k = 0; k < n; k++) seq.push(base + k * 86400000); }
      const bdayPage = makePage(t.y, t.m, t.d, true);
      pagesEl.append(bdayPage);
      const flips = seq.map((ms) => { const dt = new Date(ms); return makePage(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate(), false); }).reverse();
      flips.forEach((pg) => pagesEl.append(pg));   // last appended = on top = today
      return flips.reverse();                       // top first
    }
    let flipPages = buildPages();
    let flipped = false;
    function flipToBirthday() {
      if (flipped) return;
      flipped = true;
      if (!window.gsap || MU.rm) { flipPages.forEach((pg) => pg.remove()); return; }
      gsap.to(flipPages, { rotationX: 100, opacity: 0, duration: 0.7, ease: "power2.in", stagger: 0.32, delay: 0.3, transformPerspective: 900, onComplete() { } });
    }

    // lines
    let lineIdx = 0, lineTimer = null, flip = 0;
    function lineText(st, entry) {
      const n = st.birthday ? 0 : st.nights;
      const vars = { n, trips: n * 7 };
      if (entry.text) return MU.esc(MU.fmt(entry.text, vars));
      const main = MU.esc(MU.fmt(n === 1 ? entry.one : entry.other, vars));
      const en = n === 1 && entry.enOne ? entry.enOne : entry.en;
      return en ? '<span lang="nl">' + main + '</span><span class="en">' + MU.esc(MU.fmt(en, vars)) + "</span>" : main;
    }
    function currentList(st) { return st.birthday ? (c.birthday.lines || []) : c.lines; }
    function showLine(st, advance) {
      const list = currentList(st);
      if (!list.length) return;
      if (advance) lineIdx = (lineIdx + 1) % list.length;
      lineIdx %= list.length;
      const html = lineText(st, list[lineIdx]);
      if (advance || !lineEls[flip].innerHTML) {
        flip = 1 - flip;
        lineEls[flip].innerHTML = html;
        lineEls[flip].classList.add("is-on");
        lineEls[1 - flip].classList.remove("is-on");
      } else if (lineEls[flip].innerHTML !== html) lineEls[flip].innerHTML = html;
    }

    // birthday view
    let bdayShown = false;
    function showBirthday() {
      if (bdayShown) return;
      bdayShown = true;
      flapsEl.hidden = true;
      today.hidden = false;
      today.innerHTML = "";
      const bigText = c.birthday.big || "VANDAAG!";
      const mm = bigText.match(/^[A-Za-zÀ-ÿ!?.]+/);
      const word = mm ? mm[0] : "";
      const rest = bigText.slice(word.length).trim();
      const big = MU.h("p", { class: "cal__today-big display", "aria-label": bigText, style: "white-space:nowrap" });
      if (word) {
        const row = MU.h("span", { class: "flaps", "aria-hidden": "true" });
        row.style.cssText = "display:inline-flex;gap:3px;--fw:clamp(1.4rem,7.4vw,4rem);vertical-align:middle";
        const letters = Array.from(word);
        letters.forEach((ch, k) => {
          const f = Flap(" ");
          row.append(f.el);
          const seq = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
          let n = 0;
          const tick = () => { if (n++ < 5 + k) { f.set(seq[(k * 7 + n * 5) % 26], true); setTimeout(tick, 120); } else f.set(ch, true); };
          setTimeout(tick, 200 + k * 60);
        });
        big.append(row);
      }
      if (rest) big.append(MU.h("span", { text: " " + rest, style: "vertical-align:middle", "aria-hidden": "true" }));
      today.append(big, MU.pair(c.birthday.line, "cal__today-line"));
      MU.qs(".cal__today-line", today).setAttribute("lang", "nl");
    }

    // ticking (only while visible)
    let timer = null, visible = false, lastSr = "";
    function tick(animate) {
      const st = MU.calendarState();
      if (st.birthday) { showBirthday(); }
      else {
        if (bdayShown) { // the day after: back to counting towards next year
          bdayShown = false; today.hidden = true; flapsEl.hidden = false; flipped = false; flipPages = buildPages(); flipToBirthday();
        }
        if (String(st.d).length > groups.days.flaps.length) { flapsEl.innerHTML = ""; mkGroup("days", String(st.d).length); mkGroup("hours", 2); mkGroup("minutes", 2); mkGroup("seconds", 2); }
        groups.days.set(st.d, animate); groups.hours.set(st.h, animate); groups.minutes.set(st.mi, animate); groups.seconds.set(st.s, animate);
        const srText = st.d + " " + c.units.days + ", " + st.h + " " + c.units.hours;
        if (srText !== lastSr) { lastSr = srText; sr.textContent = srText; }
      }
      showLine(st, false);
      return st;
    }
    function loop() {
      clearTimeout(timer);
      if (!visible || document.hidden) return;
      tick(true);
      timer = setTimeout(loop, 1000 - (Date.now() % 1000) + 8);
    }
    tick(false);
    MU.watch(sec, (on) => {
      visible = on;
      if (on) {
        loop();
        flipToBirthday();
        clearInterval(lineTimer);
        lineTimer = setInterval(() => showLine(MU.calendarState(), true), (c.secondsPerLine || 6) * 1000);
      } else { clearTimeout(timer); clearInterval(lineTimer); }
    });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) loop(); });
    MU.calendarTick = tick;
    return sec;
  };
})();
