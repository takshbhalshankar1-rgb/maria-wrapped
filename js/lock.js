/* Maria, Wrapped: 0. Lock screen ("Is this it?") */
(function () {
  "use strict";
  const MU = window.MU;

  MU.initLock = function (onUnlock) {
    const c = MU.cfg.lock;
    const lock = MU.qs("#lock");
    const len = c.codeLength || 4;
    lock.hidden = false;
    MU.qs(".lock__title", lock).textContent = c.title;
    const sub = MU.qs(".lock__sub", lock);
    sub.textContent = "";
    sub.append(MU.pair(c.subtitle));
    const dotsEl = MU.qs(".lock__dots", lock);
    const dots = [];
    for (let i = 0; i < len; i++) { const d = MU.h("span", { class: "lock__dot" }); dots.push(d); dotsEl.append(d); }
    const msg = MU.qs(".lock__msg", lock);
    const pad = MU.qs(".keypad", lock);

    const ring = '<svg class="ring" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="49.5"/></svg>';
    const keys = {};
    ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"].forEach((k) => {
      let b;
      if (k === "") b = MU.h("span", { class: "key key--blank", "aria-hidden": "true" });
      else if (k === "del") b = MU.h("button", { type: "button", class: "key key--icon", "aria-label": "Delete", html: MU.icon("del") });
      else b = MU.h("button", { type: "button", class: "key", "aria-label": k, html: ring + "<span>" + k + "</span>" });
      if (k) { keys[k] = b; b.addEventListener("click", () => press(k)); }
      pad.append(b);
    });

    let code = "", busy = false, wrong = 0, done = false;

    function flash(k) {
      const b = keys[k];
      if (!b) return;
      b.classList.add("is-pressed");
      requestAnimationFrame(() => requestAnimationFrame(() => b.classList.remove("is-pressed")));
    }
    function render() { dots.forEach((d, i) => d.classList.toggle("is-filled", i < code.length)); }

    function showMsg(m) {
      msg.textContent = "";
      const node = MU.pair(m);
      msg.append(node);
      if (window.gsap && !MU.rm) gsap.fromTo(node, { y: 10, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4, ease: "power3.out" });
    }

    async function press(k) {
      if (busy || done) return;
      flash(k);
      if (k === "del") { code = code.slice(0, -1); render(); return; }
      if (code.length >= len) return;
      code += k; render();
      if (code.length < len) return;
      busy = true;
      const ok = (await MU.hash(code)) === String(c.codeHash).toLowerCase().trim();
      if (ok) return unlock();
      const list = c.wrongMessages || [];
      showMsg(list[wrong % list.length] || "Nee.");
      wrong++;
      pad.classList.remove("is-shake"); void pad.offsetWidth; pad.classList.add("is-shake");
      if (navigator.vibrate) try { navigator.vibrate(60); } catch (e) { /* ignore */ }
      setTimeout(() => { code = ""; render(); busy = false; }, 520);
    }

    function onKey(e) {
      if (done) return;
      if (/^[0-9]$/.test(e.key)) { e.preventDefault(); press(e.key); }
      else if (e.key === "Backspace" || e.key === "Delete") { e.preventDefault(); press("del"); }
    }
    document.addEventListener("keydown", onKey);

    async function unlock() {
      done = true;
      if (MU.ensureGsap) await MU.ensureGsap();
      document.removeEventListener("keydown", onKey);
      msg.textContent = "";
      // This tap is the user gesture: start loading audio now.
      if (MU.audio && MU.cfg.songs.items.some((x) => MU.audio.trackId(x.spotify))) MU.audio.loadApi();
      const bloom = MU.qs(".bloom");
      const finish = () => { lock.remove(); onUnlock(); };
      if (!window.gsap || MU.rm) {
        lock.style.opacity = 0;
        setTimeout(finish, 450);
        return;
      }
      const rect = pad.getBoundingClientRect();
      const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
      gsap.set(bloom, { left: cx, top: cy, xPercent: 0 });
      const diag = Math.hypot(innerWidth, innerHeight) * 2.2;
      const tl = gsap.timeline();
      tl.to(MU.qsa(".key", pad), {
        x: (i, el) => { const r = el.getBoundingClientRect(); return cx - (r.left + r.width / 2); },
        y: (i, el) => { const r = el.getBoundingClientRect(); return cy - (r.top + r.height / 2); },
        scale: 0.1, opacity: 0, duration: 0.55, ease: "power3.in", stagger: { each: 0.025, from: "center" }
      })
        .to([MU.qs(".lock__title", lock), MU.qs(".lock__sub", lock)], { y: -30, opacity: 0, duration: 0.5, ease: "power2.in" }, 0)
        .to(dots, { x: (i) => ((len - 1) / 2 - i) * 26, duration: 0.4, ease: "power3.in" }, 0.05)
        .to(dotsEl, { opacity: 0, duration: 0.2 }, 0.42)
        .fromTo(bloom, { scale: 0, opacity: 1 }, { scale: 0.6, duration: 0.25, ease: "power2.out" }, 0.5)
        .to(bloom, { scale: diag / 60, duration: 0.9, ease: "expo.in" }, 0.78)
        .add(finish)
        .to(bloom, { opacity: 0, duration: 0.7, ease: "power1.out" });
    }
  };
})();
