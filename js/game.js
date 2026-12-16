/* Maria, Wrapped: 5. Mini-game "Strokes or Not Strokes?" */
(function () {
  "use strict";
  const MU = window.MU;

  MU.makeRound = function (g) {
    const real = MU.shuffle(g.real).slice(0, g.realPerRound).map((t) => ({ t, real: true }));
    const fake = MU.shuffle(g.fake).slice(0, g.fakePerRound).map((t) => ({ t, real: false }));
    return MU.shuffle(real.concat(fake));
  };

  MU.buildGame = function () {
    const g = MU.cfg.game;
    const sec = MU.h("section", { class: "chapter game", id: "ch-game", "data-chapter": "game", "aria-label": g.heading });
    const stage = MU.h("div", { class: "stage" });
    const head = MU.h("div");
    const h2 = MU.h("h2", { class: "chapter-title display", "data-kinetic": "" });
    MU.split(h2, g.heading);
    head.append(h2, MU.h("p", { class: "chapter-sub", text: g.sub }));

    const panel = MU.h("div", { class: "game__panel", "data-push": "" });
    stage.append(head, panel);
    sec.append(stage);

    let round = [], idx = 0, score = 0, locked = false, marks = [];

    function start() {
      round = MU.makeRound(g); idx = 0; score = 0; locked = false;
      panel.innerHTML = "";
      const prog = MU.h("div", { class: "game__progress", "aria-hidden": "true" });
      marks = round.map(() => { const i = MU.h("i"); prog.append(i); return i; });
      const count = MU.h("p", { class: "game__count" });
      const title = MU.h("p", { class: "game__title display", "aria-live": "polite" });
      const bReal = MU.h("button", { type: "button", class: "btn btn--ink", text: g.buttonReal });
      const bFake = MU.h("button", { type: "button", class: "btn btn--line", lang: "nl", text: g.buttonFake });
      const fb = MU.h("p", { class: "game__feedback", "aria-live": "polite" });
      bReal.addEventListener("click", () => answer(true));
      bFake.addEventListener("click", () => answer(false));
      panel.append(prog, count, MU.h("div", { class: "game__titlebox" }, [title]), MU.h("div", { class: "game__btns" }, [bReal, bFake]), fb);

      function show() {
        const q = round[idx];
        count.textContent = idx + 1 + " / " + round.length;
        fb.innerHTML = "";
        const chars = MU.split(title, "“" + q.t + "”");
        if (window.gsap && !MU.rm) gsap.fromTo(chars, { opacity: 0, yPercent: 70, rotationX: -80 }, { opacity: 1, yPercent: 0, rotationX: 0, duration: 0.5, stagger: 0.02, ease: "power3.out" });
        bReal.disabled = bFake.disabled = false;
        locked = false;
      }
      function answer(saysReal) {
        if (locked) return;
        locked = true;
        bReal.disabled = bFake.disabled = true;
        const q = round[idx];
        const right = saysReal === q.real;
        if (right) score++;
        marks[idx].classList.add(right ? "is-right" : "is-wrong");
        const f = g.feedback;
        const text = right ? (q.real ? f.rightReal : f.rightFake) : (q.real ? f.wrongReal : f.wrongFake);
        fb.innerHTML = MU.icon(right ? "check" : "x") + "<span>" + MU.esc(text) + "</span>";
        if (window.gsap && !MU.rm) gsap.fromTo(fb, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power2.out" });
        setTimeout(() => { idx++; if (idx < round.length) show(); else finish(); }, 1500);
      }
      MU.gameKey = (k) => { if (!locked && idx < round.length) { if (k === "s") answer(true); if (k === "n") answer(false); } };
      show();
    }

    function finish() {
      MU.gameKey = null;
      const total = round.length;
      const v = g.verdicts.slice().sort((a, b) => b.min - a.min).find((x) => score >= x.min) || { text: "" };
      panel.innerHTML = "";
      const res = MU.h("div", { class: "game__result" });
      const sc = MU.h("p", { class: "game__score display", text: MU.fmt(g.scoreLabel, { score, total }) });
      const vd = MU.h("p", { class: "game__verdict display" });
      const vChars = MU.split(vd, v.text);
      const again = MU.h("button", { type: "button", class: "btn btn--ink", lang: "nl", html: MU.icon("again") + "<span>" + MU.esc(g.again) + "</span>" });
      again.addEventListener("click", start);
      res.append(sc, vd, again);
      panel.append(res);
      if (window.gsap && !MU.rm) { gsap.from(sc, { scale: 0.6, opacity: 0, duration: 0.7, ease: "back.out(1.6)" }); MU.assemble(vChars, { delay: 0.35, spread: 140 }); }
      again.focus({ preventScroll: true });
    }

    start();
    return sec;
  };
})();
