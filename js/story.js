/* Maria, Wrapped: the scroll story. Builds chapters, transitions, progress bar, keyboard nav. */
(function () {
  "use strict";
  const MU = window.MU;
  const chapters = [];   // { key, el, label }

  const BUILDERS = [
    ["intro", () => MU.buildIntro(), () => MU.cfg.intro.second],
    ["songs", () => MU.buildSongs(), () => MU.cfg.songs.heading],
    ["stats", () => (MU.chapterOn("songs") ? MU.buildStats() : null), () => MU.cfg.stats.heading],
    ["films", () => MU.buildFilms(), () => MU.cfg.films.heading],
    ["game", () => MU.buildGame(), () => MU.cfg.game.heading],
    ["calendar", () => MU.buildCalendar(), () => MU.cfg.calendar.heading.nl || MU.cfg.calendar.heading],
    ["finale", () => MU.buildFinale(), () => MU.cfg.finale.tag]
  ];

  /* Chapters are built one per idle moment (while the code is being typed),
     so the lock screen stays responsive. finish() builds whatever is left at once. */
  let built = false, queue = null, hurry = null;
  MU.buildStory = function () {
    const main = MU.qs("#story");
    queue = BUILDERS.filter(([key]) => MU.chapterOn(key));
    return new Promise((resolve) => {
      const step = () => {
        const item = queue.shift();
        if (item) {
          const [key, build, label] = item;
          const el = build();
          if (el) { main.append(el); chapters.push({ key, el, label: label() }); }
        }
        if (queue.length && !hurry) return MU.idle(step);
        while (queue.length) step();
        if (built) return;
        built = true;
        if (window.gsap && !MU.rm) MU.qsa("[data-kinetic] .ch").forEach((c) => gsap.set(c, { opacity: 0 }));
        buildProgress();
        resolve();
      };
      hurry = null;
      MU.storyFinish = () => { hurry = true; step(); };
      MU.idle(step);
    });
  };

  /* ---------- progress bar ---------- */
  let segs = [];
  function buildProgress() {
    const nav = MU.qs(".progress");
    chapters.forEach((ch, i) => {
      const b = MU.h("button", { type: "button", "aria-label": "Go to chapter " + (i + 1) + ": " + ch.label }, [MU.h("span")]);
      b.addEventListener("click", () => goToY(top(ch.el)));
      nav.append(b);
      segs.push(MU.qs("span", b));
    });
  }

  const top = (el) => el.getBoundingClientRect().top + window.scrollY;
  function goToY(y) { window.scrollTo({ top: Math.max(0, Math.round(y) + 1), behavior: MU.rm ? "auto" : "smooth" }); }

  /* ---------- keyboard: arrows move between chapters (and songs within the countdown) ---------- */
  function stops() {
    let s = chapters.map((c) => top(c.el));
    if (MU.songs && MU.songs.stops) s = s.concat(MU.songs.stops());
    s = s.concat(MU.qsa(".film-panel").map(top));
    return s.map(Math.round).sort((a, b) => a - b).filter((v, i, a) => i === 0 || v - a[i - 1] > 8);
  }
  function onKey(e) {
    if (document.documentElement.classList.contains("is-locked")) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = (e.target && e.target.tagName) || "";
    if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
    const k = e.key;
    if (MU.gameKey && (k === "s" || k === "n")) {
      const g = MU.qs("#ch-game");
      const r = g && g.getBoundingClientRect();
      if (r && r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5) { MU.gameKey(k); return; }
    }
    if (k !== "ArrowDown" && k !== "ArrowRight" && k !== "ArrowUp" && k !== "ArrowLeft") return;
    e.preventDefault();
    const y = window.scrollY, list = stops();
    if (k === "ArrowDown" || k === "ArrowRight") { const n = list.find((v) => v > y + 10); if (n != null) goToY(n); else goToY(document.documentElement.scrollHeight); }
    else { const p = list.slice().reverse().find((v) => v < y - 10); goToY(p != null ? p : 0); }
  }

  /* ---------- scroll choreography (after unlock) ---------- */
  MU.initScroll = function () {
    const G = window.gsap, ST = window.ScrollTrigger;
    document.addEventListener("keydown", onKey);
    // Music pauses when she scrolls out of the songs chapter (its pinned stage included).
    const songsEl = MU.qs("#ch-songs");
    if (songsEl) MU.watch(songsEl, (on) => { if (!on && MU.audio) MU.audio.pauseAll(); });
    // Gentle snapping only while the film reel is on screen (ticket → clip → next ticket).
    const filmsEl = MU.qs("#ch-films");
    if (filmsEl && !MU.rm) MU.watch(filmsEl, (on) => document.documentElement.classList.toggle("snap-films", on), "-30% 0px -30% 0px");
    // Pre-build the bouquet and petal sprites as soon as she reaches the countdown.
    const calEl = MU.qs("#ch-calendar") || MU.qs("#ch-game");
    if (calEl && MU.prepareFinale) MU.watch(calEl, (on) => { if (on) MU.idle(() => MU.prepareFinale()); }, "50% 0px 50% 0px");

    chapters.forEach((ch, i) => {
      const next = chapters[i + 1];
      // Preload the next chapter's images while this one is on screen.
      MU.watch(ch.el, (on) => { if (on) { MU.preload(ch.el); if (next) MU.preload(next.el); } }, "0px 0px 50% 0px");
    });

    if (!G || !ST) { MU.initFinale && MU.initFinale(); return; }

    chapters.forEach((ch, i) => {
      // Pinned, scrubbed chapters first (order matters for ScrollTrigger)
      if (ch.key === "songs") MU.initSongsScroll();
      if (ch.key === "stats") MU.initStatsScroll();

      // Progress segment (its colour follows the chapter's text colour)
      const ink = { intro: "var(--ink)", songs: "var(--fg)", stats: "var(--fg)", films: "#fff", game: "var(--ink)", calendar: "var(--ink)", finale: "#fff" }[ch.key];
      ST.create({ trigger: ch.el, start: "top 2%", end: "bottom 2%", onToggle: (self) => { if (self.isActive) MU.qs(".progress").style.setProperty("--pc", ink); } });
      ST.create({
        trigger: ch.el, start: "top 60%", end: "bottom 60%",
        onUpdate: (self) => G.set(segs[i], { scaleX: self.progress }),
        onLeave: () => G.set(segs[i], { scaleX: 1 }), onLeaveBack: () => G.set(segs[i], { scaleX: 0 })
      });

      if (MU.rm) return;

      // Kinetic chapter titles: letters assemble from depth.
      MU.qsa("[data-kinetic]", ch.el).forEach((h) => {
        const chars = MU.qsa(".ch", h);
        const tw = MU.assemble(chars, { paused: true, spread: 220, seed: i + 5 });
        ST.create({ trigger: h, start: "top 88%", once: true, onEnter: () => tw && tw.play() });
      });

      // Camera push: content eases forward out of depth.
      MU.qsa("[data-push]", ch.el).forEach((el) => {
        if (ch.key === "intro") {
          G.to(el, { scale: 0.86, opacity: 0, yPercent: -6, ease: "none", scrollTrigger: { trigger: ch.el, start: "top top", end: "bottom top", scrub: true } });
        } else {
          G.fromTo(el, { scale: 0.9, opacity: 0.35, z: -1 }, { scale: 1, opacity: 1, ease: "power1.out", scrollTrigger: { trigger: el, start: "top bottom", end: "top 45%", scrub: true } });
        }
      });

      // Parallax depth layers.
      MU.qsa("[data-depth]", ch.el).forEach((el) => {
        const d = parseFloat(el.getAttribute("data-depth")) || 1;
        G.fromTo(el, { y: d * 70 }, { y: -d * 70, ease: "none", scrollTrigger: { trigger: ch.el, start: "top bottom", end: "bottom top", scrub: true } });
      });

      // Stats bands rise in.
      MU.qsa("[data-reveal]", ch.el).forEach((el) => {
        G.fromTo(MU.qsa(".band__big, .band__line, .band__joke, .band__viz, .band__quote, .band__bookends, .kicker", el), { y: 40, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.8, stagger: 0.08, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 80%", toggleActions: "play none none reverse" } });
      });

      // Colour-field wipes (colour sampled from the current cover) into films and calendar.
      if ((ch.key === "films" || ch.key === "calendar") && i > 0) {
        const bands = MU.qsa(".wipe i");
        MU.qs(".wipe").hidden = false;
        G.set(bands, { y: 0, yPercent: 101 });
        const tl = G.timeline({ paused: true });
        tl.fromTo(bands, { yPercent: 101 }, { yPercent: 0, duration: 0.45, ease: "power2.inOut", stagger: 0.06, immediateRender: false }, 0)
          .to(bands, { yPercent: -101, duration: 0.45, ease: "power2.inOut", stagger: 0.06 }, 0.6);
        ST.create({ trigger: ch.el, start: "top 92%", end: "top 8%", scrub: 0.3, animation: tl });
      }

      // Finale: the screen goes dark first.
      if (ch.key === "finale") {
        const dark = MU.qs(".finale__dark", ch.el);
        dark.style.position = "fixed"; dark.style.zIndex = 25;
        const tl = G.timeline({ paused: true });
        tl.fromTo(dark, { opacity: 0 }, { opacity: 1, duration: 0.45, ease: "none" }).to(dark, { opacity: 0, duration: 0.55, ease: "power1.in" });
        ST.create({ trigger: ch.el, start: "top bottom", end: "top 40%", scrub: true, animation: tl });
      }
    });

    MU.initFinale && MU.initFinale();
    if (ST.sort) ST.sort();
    ST.refresh();
    document.fonts && document.fonts.ready.then(() => { MU.sizeIntro && MU.sizeIntro(); ST.refresh(); });
    addEventListener("load", () => ST.refresh());
  };
})();
