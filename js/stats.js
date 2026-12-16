/* Maria, Wrapped: 3. Taste stats. Every number is computed from config.songs.items. */
(function () {
  "use strict";
  const MU = window.MU;
  let sec, morph, morphImg, morphField, titleBox, titleChars = [];

  /* ---------- pure computations (also used by tests) ---------- */
  MU.computeSongStats = function (songs) {
    const total = songs.length;
    const counts = new Map();
    songs.forEach((s) => counts.set(s.artist, (counts.get(s.artist) || 0) + 1));
    let artist = null, count = 0;
    counts.forEach((n, a) => { if (n > count) { artist = a; count = n; } });
    const years = songs.map((s) => Number(s.year));
    const from = Math.min(...years), to = Math.max(...years);
    const openers = [], closers = [];
    songs.forEach((s, i) => {
      if (Number(s.trackNumber) === 1) openers.push(i);
      if (s.albumTracks && Number(s.trackNumber) === Number(s.albumTracks)) closers.push(i);
    });
    return { total, artist, count, percent: Math.round((count / total) * 100), from, to, span: to - from, openers, closers };
  };

  const countUp = (el, to, opts) => {
    opts = opts || {};
    const render = (v) => (el.textContent = opts.format ? opts.format(v) : String(Math.round(v)));
    if (!window.gsap || MU.rm) { render(to); return; }
    // Show the final value until the count starts, lock its width, then count (no layout shift).
    render(to);
    const o = { v: 0 };
    gsap.to(o, {
      v: to, duration: opts.duration || 1.6, ease: "power3.out", paused: false, immediateRender: false,
      onStart: () => { el.style.minWidth = el.getBoundingClientRect().width + "px"; el.style.textAlign = "right"; },
      onUpdate: () => render(o.v), scrollTrigger: { trigger: el, start: "top 85%", once: true }
    });
  };
  MU.countUp = countUp;

  const bigNum = (finalText, unit) => {
    const b = MU.h("span", { class: "band__big display" });
    const n = MU.h("span", { class: "num" });
    n.style.display = "inline-block";
    n.textContent = finalText;
    b.append(n);
    if (unit) b.append(MU.h("span", { class: /^[a-z]/i.test(unit) ? "unit unit--word" : "unit", text: unit }));
    return { b, n };
  };
  MU.bigNum = bigNum;

  MU.buildStats = function () {
    const c = MU.cfg.stats;
    const songs = MU.cfg.songs.items;
    const st = MU.computeSongStats(songs);
    MU.songStats = st;

    sec = MU.h("section", { class: "chapter stats", id: "ch-stats", "data-chapter": "stats", "aria-label": c.heading });

    // Shared-element morph: the selected cover grows into this chapter's background.
    const morphStage = MU.h("div", { class: "stats__morph" });
    morph = MU.h("div", { class: "morph", "aria-hidden": "true" });
    morphImg = MU.h("img", { alt: "", decoding: "async", width: 1000, height: 1000 });
    morphImg.hidden = true;
    morphField = MU.h("div", { class: "morph__field" });
    morph.append(MU.h("div", { class: "morph__fb" }), morphImg, morphField);
    titleBox = MU.h("div", { class: "stats__title" });
    const h2 = MU.h("h2", { class: "chapter-title display" });
    titleChars = MU.split(h2, c.heading);
    titleBox.append(h2, MU.h("p", { class: "chapter-sub", text: c.sub }));
    morphStage.append(morph, titleBox);

    const bands = MU.h("div", { class: "bands" });

    // 1. Top artist share
    {
      const band = MU.h("article", { class: "band" });
      const { b, n } = bigNum(String(st.percent), "%");
      band.append(b, MU.h("p", { class: "band__line", text: MU.fmt(c.topArtist.line, { total: st.total, artist: st.artist }) }),
        MU.h("p", { class: "band__joke", text: c.topArtist.joke }));
      const dots = MU.h("div", { class: "band__viz dots5", role: "img", "aria-label": st.count + " of " + st.total + " songs are by " + st.artist });
      songs.forEach((s) => dots.append(MU.h("span", { class: s.artist === st.artist ? "is-on" : "" })));
      band.append(dots);
      bands.append(band);
      countUp(n, st.percent);
    }
    // 2. Year span
    {
      const band = MU.h("article", { class: "band" });
      const { b, n } = bigNum(String(st.span), c.span.unit);
      band.append(b, MU.h("p", { class: "band__line", text: MU.fmt(c.span.line, { from: st.from, to: st.to }) }));
      const tl = MU.h("div", { class: "band__viz timeline", role: "img", "aria-label": "Release years from " + st.from + " to " + st.to });
      songs.forEach((s) => {
        const x = st.span ? ((s.year - st.from) / st.span) * 100 : 50;
        tl.append(MU.h("span", { style: "left:" + x + "%" }));
      });
      tl.append(MU.h("em", { class: "is-start", style: "left:0", text: String(st.from) }), MU.h("em", { class: "is-end", style: "left:100%", text: String(st.to) }));
      band.append(tl);
      bands.append(band);
      countUp(n, st.span);
    }
    // 3. Openers and closers
    if (st.openers.length || st.closers.length) {
      const b = c.bookends;
      const ranks = (arr) => MU.listJoin(arr.map((i) => "#" + (i + 1)));
      const parts = [];
      if (st.openers.length) parts.push(MU.fmt(st.openers.length > 1 ? b.openerMany : b.openerOne, { ranks: ranks(st.openers) }));
      if (st.closers.length) parts.push(MU.fmt(st.closers.length > 1 ? b.closerMany : b.closerOne, { ranks: ranks(st.closers) }));
      const band = MU.h("article", { class: "band" });
      band.append(MU.h("p", { class: "band__bookends display", text: parts.join(" ") }), MU.h("p", { class: "band__joke", text: b.joke }));
      const viz = MU.h("div", { class: "band__viz tracks" });
      st.openers.concat(st.closers).forEach((i) => {
        const s = songs[i];
        const row = MU.h("div", { class: "tracks__row" });
        row.append(MU.h("p", { text: "#" + (i + 1) + " " + s.title + ", " + MU.fmt(b.trackOf, { n: s.trackNumber, total: s.albumTracks }) + " on " + s.album }));
        const ticks = MU.h("div", { class: "tracks__ticks", "aria-hidden": "true" });
        for (let t = 1; t <= s.albumTracks; t++) ticks.append(MU.h("i", { class: t === Number(s.trackNumber) ? "is-on" : "" }));
        row.append(ticks);
        viz.append(row);
      });
      band.append(viz);
      bands.append(band);
    }
    // 4. Personality
    {
      const band = MU.h("article", { class: "band" });
      band.append(MU.h("p", { class: "kicker", text: c.personality.label }), MU.h("p", { class: "band__quote display", text: c.personality.text }));
      bands.append(band);
    }

    sec.append(morphStage, bands);
    MU.qsa(".band", bands).forEach((band) => band.setAttribute("data-reveal", ""));
    return sec;
  };

  /* Refresh the morph with the currently selected (or featured) cover. */
  MU.prepareMorph = prepareMorph;
  function prepareMorph() {
    if (!morphImg) return;
    const S = MU.songs;
    const i = S.active != null ? S.active : S.featured != null ? S.featured : 0;
    const src = MU.cfg.songs.items[i].cover;
    const sleeveImg = MU.qs("#ch-songs .sleeve:nth-child(" + (i + 1) + ") img");
    if (sleeveImg && sleeveImg.complete && sleeveImg.naturalWidth) {
      if (morphImg.getAttribute("src") !== src) morphImg.src = src;
      morphImg.hidden = false;
      MU.fitToHalf(sleeveImg, morph);
      morphImg.style.transform = "scale(" + (morph.style.getPropertyValue("--fit") || 1) + ")";
    } else morphImg.hidden = true;
    morphField.style.background = MU.currentGradient || "var(--bg2)";
  }

  MU.initStatsScroll = function () {
    if (!sec) return;
    prepareMorph();
    if (!window.ScrollTrigger || MU.rm) {
      gsap && gsap.set(morph, { opacity: 0.0 });
      return;
    }
    const stage = MU.qs(".stats__morph", sec);
    const tl = gsap.timeline({ paused: true });
    tl.to(morph, { scale: () => (Math.hypot(innerWidth, innerHeight) / morph.offsetWidth) * 1.08, duration: 1, ease: "power2.in" }, 0)
      .to(morphImg, { opacity: 0, duration: 0.2, ease: "none" }, 0.02)
      .to(morphField, { opacity: 1, duration: 0.4, ease: "none" }, 0.1)
      .fromTo(titleChars, { opacity: 0, yPercent: 80, rotationX: -60 }, { opacity: 1, yPercent: 0, rotationX: 0, stagger: 0.03, duration: 0.4, ease: "power3.out" }, 0.6)
      .fromTo(MU.qs(".chapter-sub", titleBox), { opacity: 0 }, { opacity: 1, duration: 0.3 }, 0.85);
    ScrollTrigger.create({
      trigger: sec, start: "top top", end: "+=110%", pin: stage, scrub: 0.4, animation: tl, invalidateOnRefresh: true,
      onToggle: (self) => { if (self.isActive) prepareMorph(); }
    });
    ScrollTrigger.create({ trigger: sec, start: "top bottom", onEnter: prepareMorph, onEnterBack: prepareMorph });
  };
})();
