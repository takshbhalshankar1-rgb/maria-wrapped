/* Maria, Wrapped: 2. Top 5 songs (3D record crate, countdown #5 to #1) */
(function () {
  "use strict";
  const MU = window.MU;
  const S = (MU.songs = { featured: null, active: null, palettes: [], order: [], items: [] });

  let sec, stage, sleeves = [], rankEl, titleEl, metaEl, chips = [], noteEl, playerBox, slots = [], openLink;
  let spinning = false;

  const discSVG = (i, rank, color) => {
    let grooves = "";
    for (let r = 38; r <= 96; r += 2.6) grooves += '<circle cx="100" cy="100" r="' + r.toFixed(1) + '" fill="none" stroke="rgb(255 255 255 / ' + (r % 7 < 2.6 ? 0.09 : 0.04) + ')" stroke-width=".7"/>';
    return '<svg viewBox="0 0 200 200" aria-hidden="true">' +
      '<circle cx="100" cy="100" r="99" fill="#111114"/>' + grooves +
      '<circle cx="100" cy="100" r="34" fill="' + color + '" class="disc-label"/>' +
      '<circle cx="100" cy="100" r="34" fill="none" stroke="rgb(0 0 0 / .25)" stroke-width="1"/>' +
      '<text x="100" y="92" text-anchor="middle" font-family="Space Grotesk, Inter, sans-serif" font-weight="700" font-size="17" fill="rgb(255 255 255 / .92)">#' + rank + "</text>" +
      '<path d="M78 112h44" stroke="rgb(255 255 255 / .55)" stroke-width="1.5"/>' +
      '<circle cx="100" cy="100" r="3.2" fill="#111114"/></svg>';
  };

  const meta = (s) => s.artist + ", from " + s.album + " (" + s.year + ")" + (s.version ? ". " + s.version + "." : "");
  const fullTitle = (s) => s.title + (s.version ? " (" + s.version + ")" : "");

  MU.buildSongs = function () {
    const c = MU.cfg.songs;
    S.items = c.items.slice();
    const n = S.items.length;
    S.order = S.items.map((_, i) => n - 1 - i);          // reveal #n ... #1
    S.palettes = S.items.map((s) => MU.paletteFromHex(s.fallbackColor));

    sec = MU.h("section", { class: "chapter songs", id: "ch-songs", "data-chapter": "songs", "aria-label": c.heading });
    stage = MU.h("div", { class: "stage" });
    const head = MU.h("div", { class: "songs__head" });
    const h2 = MU.h("h2", { class: "chapter-title display", "data-kinetic": "" });
    MU.split(h2, c.heading);
    head.append(h2, MU.h("p", { class: "chapter-sub", text: c.sub }));

    const crate = MU.h("div", { class: "crate" });
    const wrap = MU.h("div", { class: "sleeves" });
    S.items.forEach((s, i) => {
      const fit = MU.h("div", { class: "sleeve__fit" });
      const disc = MU.h("div", { class: "sleeve__disc", html: discSVG(i, i + 1, s.fallbackColor) });
      const cover = MU.h("div", { class: "sleeve__cover" });
      cover.style.setProperty("--fb", s.fallbackColor);
      const fb = MU.h("div", { class: "sleeve__fallback display", hidden: true });
      fb.append(document.createTextNode(s.album), MU.h("small", { text: s.artist + ", " + s.year }));
      const img = MU.image(s.cover, "Cover of " + s.album + " by " + s.artist, {
        defer: true, fitEl: fit,
        onload: (im) => { const p = MU.samplePalette(im); if (p) { S.palettes[i] = p; setDiscColor(i, p[0]); if (S.featured === i) MU.applyPalette(p, s.fallbackColor); } },
        onerror: (im) => { im.hidden = true; fb.hidden = false; }
      });
      cover.append(img, fb);
      fit.append(disc, cover);
      const b = MU.h("button", { type: "button", class: "sleeve", "aria-label": "Play #" + (i + 1) + ": " + fullTitle(s) + " by " + s.artist }, [fit]);
      b.addEventListener("click", () => onSleeve(i));
      sleeves.push(b);
      wrap.append(b);
    });
    crate.append(wrap);

    const info = MU.h("div", { class: "songs__info" });
    rankEl = MU.h("span", { class: "songs__rank display" });
    titleEl = MU.h("h3", { class: "songs__title display" });
    metaEl = MU.h("p", { class: "songs__meta" });
    const chipRow = MU.h("div", { class: "songs__chips", role: "group", "aria-label": "Jump to a song" });
    S.order.forEach((i) => {
      const ch = MU.h("button", { type: "button", class: "chip", text: String(i + 1), "aria-label": "Show #" + (i + 1) + ": " + fullTitle(S.items[i]) });
      ch.addEventListener("click", () => goTo(i, false));
      chips[i] = ch; chipRow.append(ch);
    });
    // One frosted frame; inside it, one Spotify player per song (only the featured one shows).
    playerBox = MU.h("div", { class: "player" });
    S.items.forEach((song, i) => {
      const slot = MU.h("div", { class: "player__slot", hidden: true, "data-i": i });
      slots[i] = slot;
      playerBox.append(slot);
    });
    openLink = MU.h("a", { class: "songs__open", target: "_blank", rel: "noopener noreferrer" });
    noteEl = MU.h("p", { class: "songs__note", "aria-live": "polite" });
    if (MU.audio && MU.audio.isFile) noteEl.textContent = c.fileWarning;
    info.append(MU.h("div", { class: "songs__now" }, [rankEl, titleEl]), metaEl, playerBox,
      MU.h("div", { class: "songs__row" }, [chipRow, openLink]), noteEl);

    stage.append(head, crate, info);
    sec.append(stage);
    S.section = sec; S.stage = stage;

    if (MU.audio) MU.audio.on(render);
    setFeatured(S.order[0], true);
    return sec;
  };

  function setDiscColor(i, rgb) {
    const lab = MU.qs(".disc-label", sleeves[i]);
    if (lab) lab.setAttribute("fill", MU.rgb2hex(rgb));
  }

  /* Swap the visible song text, with a small kinetic change. */
  function swapText(el, text) {
    if (el.getAttribute("aria-label") === text) return;
    if (!window.gsap || MU.rm) { MU.split(el, text); return; }
    gsap.killTweensOf(MU.qsa(".ch", el));
    const chars = MU.split(el, text);
    gsap.fromTo(chars, { yPercent: 60, opacity: 0, rotationX: -70 }, { yPercent: 0, opacity: 1, rotationX: 0, duration: 0.55, ease: "power3.out", stagger: 0.012 });
  }

  function setFeatured(i, silent) {
    if (S.featured === i) return;
    S.featured = i;
    const s = S.items[i];
    swapText(rankEl, "#" + (i + 1));
    swapText(titleEl, s.title);
    metaEl.textContent = meta(s);
    chips.forEach((c, k) => c && c.classList.toggle("is-on", k === i));
    sleeves.forEach((b, k) => { b.tabIndex = k === i ? 0 : -1; b.setAttribute("aria-hidden", k === i ? "false" : "true"); });
    MU.applyPalette(S.palettes[i], s.fallbackColor);
    // Player for this song: shown if it has a real link; others hidden (and paused).
    const has = !!(MU.audio && MU.audio.embeds && MU.audio.trackId(s.spotify));
    slots.forEach((sl, k) => (sl.hidden = k !== i || !has));
    playerBox.hidden = !has;
    openLink.href = MU.audio ? MU.audio.openUrl(s) : "#";
    openLink.textContent = MU.audio && !MU.audio.embeds ? (MU.cfg.songs.listenLabel || MU.cfg.songs.openLabel) : MU.cfg.songs.openLabel;
    openLink.classList.toggle("songs__open--main", !!(MU.audio && !MU.audio.embeds));
    openLink.setAttribute("aria-label", "Open " + s.title + " by " + s.artist + " in Spotify (new tab)");
    if (S.live) mountAround(i);
    if (MU.audio) MU.audio.pauseAll(i);
    if (S.active !== i && !(MU.audio && MU.audio.isPlaying(S.active))) { S.active = null; spinning = false; }
    render();
    if (MU.rm) sleeves.forEach((b, k) => { b.style.opacity = k === i ? 1 : 0; b.style.visibility = k === i ? "visible" : "hidden"; });
  }
  S.setFeatured = setFeatured;

  /* Create the featured song's player, and the next one in the countdown, lazily. */
  function mountAround(i) {
    if (!MU.audio) return;
    const k = S.order.indexOf(i);
    [S.order[k], S.order[k + 1]].forEach((j) => { if (j != null) MU.audio.mount(j, S.items[j], slots[j]); });
  }
  S.goLive = function () { S.live = true; mountAround(S.featured); };

  /* Scroll to a song's step (or swap directly in calm mode), optionally play it. */
  function goTo(i, play) {
    if (MU.rm || !S.st) { setFeatured(i); if (play) select(i); return; }
    const step = S.order.indexOf(i);
    const st = S.st;
    const y = st.start + (st.end - st.start) * (step / (S.order.length - 1));
    if (S.setBase) S.setBase(step);   // a chip or record tap may jump several songs at once
    window.scrollTo({ top: Math.round(y) + 1, behavior: "smooth" });
    if (play) { const t = setInterval(() => { if (S.featured === i) { clearInterval(t); select(i); } }, 120); setTimeout(() => clearInterval(t), 2500); }
  }
  S.goTo = goTo;

  function onSleeve(i) {
    if (i !== S.featured) return goTo(i, true);
    select(i);
  }

  function select(i) {
    // Tap on the record: play/pause through Spotify when possible, otherwise just spin it.
    S.active = i;
    if (!(MU.audio && MU.audio.toggle(i))) spinning = !spinning;
    render();
  }

  function render() {
    if (!slots.length) return;
    const A = MU.audio;
    if (A && A.players[S.featured] && A.players[S.featured].ctrl) {
      spinning = A.isPlaying(S.featured);
      if (spinning) S.active = S.featured;
    }
    sleeves.forEach((b, k) => {
      b.classList.toggle("is-out", S.active === k);
      b.classList.toggle("is-spinning", S.active === k && spinning && !MU.rm);
    });
    MU.prepareMorph && MU.prepareMorph();
  }

  /* 3D poses: depth 0 = front; positive = pushed back; negative = not yet revealed. */
  const jitter = [-2.5, 1.8, -1.2, 2.6, -0.6];
  function pose(i, depth) {
    if (depth < 0) return { yPercent: 75, z: 320, rotationX: -28, rotationZ: jitter[i % 5] * 3, autoAlpha: 0 };
    return { yPercent: -depth * 12, z: -depth * 170, rotationX: depth ? 9 : 0, rotationZ: depth ? jitter[i % 5] : 0, autoAlpha: depth > 4 ? 0 : 1 - depth * 0.1 };
  }

  /* Called by story.js after unlock: pinned, scroll-scrubbed countdown. */
  MU.initSongsScroll = function () {
    if (!sec) return;
    S.goLive();
    const steps = S.order.length;
    if (MU.rm || !window.ScrollTrigger) {
      sleeves.forEach((b, k) => gsap && gsap.set(b, pose(k, 0)));
      setFeatured(S.order[0]);
      return;
    }
    const tl = gsap.timeline({ paused: true });
    S.order.forEach((i, r) => gsap.set(sleeves[i], Object.assign({ force3D: true }, pose(i, -r))));
    for (let s = 1; s < steps; s++) {
      S.order.forEach((i, r) => tl.to(sleeves[i], Object.assign({ duration: 1, ease: "power2.inOut" }, pose(i, s - r)), s - 1));
    }
    /* One swipe = one song.
       Root cause of songs "switching on their own": phone swipes and trackpad flicks keep gliding after
       the finger lifts, songs are only 75% of a screen apart, and the old snap used that momentum to
       predict where to land (GSAP's default inertia). One flick carried on through two or three songs.
       Now each new touch or wheel gesture remembers the song she was looking at when it began (`base`).
       While that gesture and its glide last, the visible song moves at most one step from it, and the
       snap lands there. Keys, taps and the scrollbar are not limited (base = null). */
    const n = steps - 1;
    let base = null, shown = 0, lastWheel = 0;
    const clampStep = (x) => base == null ? Math.max(0, Math.min(n, x))
      : Math.min(Math.min(n, base + 1), Math.max(Math.max(0, base - 1), x));
    const gestureStart = () => {
      const y = S.st.scroll();
      base = y < S.st.start - 4 ? -1 : y > S.st.end + 4 ? n + 1 : shown;   // arriving from above lands on #5, from below on #1
    };
    addEventListener("touchstart", gestureStart, { passive: true });
    addEventListener("wheel", () => { const t = performance.now(); if (t - lastWheel > 350) gestureStart(); lastWheel = t; }, { passive: true });
    addEventListener("keydown", () => { base = null; });
    addEventListener("pointerdown", (e) => { if (e.pointerType === "mouse") base = null; });
    S.st = ScrollTrigger.create({
      trigger: sec, start: "top top", end: "+=" + n * 75 + "%",
      pin: stage,
      snap: {
        snapTo: (value) => {
          const raw = value * n;
          let t = Math.round(clampStep(raw));
          // A small but deliberate swipe (more than 15% of the way) still moves one song.
          if (base != null && base >= 0 && base <= n && t === base && Math.abs(raw - base) > 0.15) t = clampStep(base + Math.sign(raw - base));
          return Math.round(t) / n;
        },
        inertia: false, directional: false,
        duration: { min: 0.25, max: 0.7 }, delay: 0.1, ease: "power2.inOut"
      },
      onUpdate: (self) => {
        const c = clampStep(self.progress * n);
        gsap.to(tl, { progress: c / n, duration: 0.5, ease: "power3.out", overwrite: true });   // was scrub: 0.5
        shown = Math.round(c);
        setFeatured(S.order[shown]);
      }
    });
    S.setBase = (k) => { base = k; shown = k; };
    // The crate flies in from depth when the chapter arrives.
    gsap.fromTo(MU.qs(".sleeves", sec), { yPercent: 35, z: 300, rotationX: -20, opacity: 0 },
      { yPercent: 0, z: 0, rotationX: 0, opacity: 1, duration: 1.1, ease: "expo.out", scrollTrigger: { trigger: sec, start: "top 65%", toggleActions: "play none none reverse" } });
  };

  /* Scroll positions of each countdown step (for arrow-key navigation). */
  S.stops = function () {
    if (!S.st) return [];
    return S.order.map((_, k) => S.st.start + (S.st.end - S.st.start) * (k / (S.order.length - 1)));
  };
})();
