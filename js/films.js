/* Maria, Wrapped: 4. Top films: tearable tickets, a famous clip per film, computed film stats */
(function () {
  "use strict";
  const MU = window.MU;

  /* ---------- computations ---------- */
  MU.computeFilmStats = function (films, fractionWords) {
    const minutes = films.reduce((a, f) => a + Number(f.runtime), 0);
    const longest = films.reduce((a, f) => (Number(f.runtime) > Number(a.runtime) ? f : a), films[0]);
    const ratio = longest.runtime / minutes;
    let best = 2, bestDiff = Infinity;
    Object.keys(fractionWords || { 2: "half" }).forEach((d) => { const diff = Math.abs(ratio - 1 / d); if (diff < bestDiff) { bestDiff = diff; best = d; } });
    const winners = films.filter((f) => f.bestPicture).length;
    const years = films.map((f) => Number(f.year));
    return {
      minutes, hours: Math.floor(minutes / 60), mins: minutes % 60,
      longest, ratio, fraction: (fractionWords || {})[best] || "1/" + best,
      winners, total: films.length,
      from: Math.min(...years), to: Math.max(...years), span: Math.max(...years) - Math.min(...years)
    };
  };

  /* ---------- ticket geometry (viewBox 200 x 300, tear line at 64%) ---------- */
  const W = 200, H = 300, Y = 192, NR = 9, CR = 10;
  const teeth = (() => { const pts = []; const n = 30; for (let k = 0; k <= n; k++) pts.push([NR + ((W - 2 * NR) * k) / n, Y + (k % 2 ? 2.4 : -2.4)]); return pts; })();
  const zig = (pts) => pts.map((p) => "L" + p[0].toFixed(2) + "," + p[1].toFixed(2)).join("");
  const topPath = "M" + CR + ",0H" + (W - CR) + "A" + CR + "," + CR + " 0 0 1 " + W + "," + CR + "V" + (Y - NR) + "A" + NR + "," + NR + " 0 0 0 " + (W - NR) + "," + Y +
    zig(teeth.slice().reverse()) + "L" + NR + "," + Y + "A" + NR + "," + NR + " 0 0 0 0," + (Y - NR) + "V" + CR + "A" + CR + "," + CR + " 0 0 1 " + CR + ",0Z";
  const botPath = "M" + NR + "," + Y + zig(teeth) + "L" + (W - NR) + "," + Y + "A" + NR + "," + NR + " 0 0 0 " + W + "," + (Y + NR) + "V" + (H - CR) + "A" + CR + "," + CR + " 0 0 1 " + (W - CR) + "," + H +
    "H" + CR + "A" + CR + "," + CR + " 0 0 1 0," + (H - CR) + "V" + (Y + NR) + "A" + NR + "," + NR + " 0 0 0 " + NR + "," + Y + "Z";

  const shape = (path, fill, perforation) =>
    '<svg class="shape" viewBox="0 0 ' + W + " " + H + '" preserveAspectRatio="none" aria-hidden="true">' +
    '<path d="' + path + '" fill="' + fill + '"/>' +
    '<path d="' + path + '" fill="none" stroke="rgb(10 15 51 / .12)" stroke-width=".6" vector-effect="non-scaling-stroke"/>' +
    (perforation ? '<path d="M' + (NR + 4) + "," + Y + "H" + (W - NR - 4) + '" stroke="rgb(10 15 51 / .45)" stroke-width="1.4" stroke-dasharray="1.5 4" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' : "") +
    "</svg>";

  const barcode = (seed) => {
    const r = MU.rng(seed);
    let x = 0, bars = "";
    while (x < 196) { const w = 1 + Math.floor(r() * 3.2); if (r() > 0.35) bars += '<rect x="' + x + '" y="0" width="' + w + '" height="40"/>'; x += w + 1; }
    return '<svg class="ticket__barcode" viewBox="0 0 196 40" preserveAspectRatio="none" fill="currentColor" aria-hidden="true">' + bars + "</svg>";
  };
  const hashStr = (s) => Array.from(s).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7);

  MU.buildFilms = function () {
    const c = MU.cfg.films;
    const p = MU.cfg.palette;
    const fills = [p.kaas, "#FF9DBB", "#A9C6FF", "#F6EBDD"];
    const sec = MU.h("section", { class: "chapter films", id: "ch-films", "data-chapter": "films", "aria-label": c.heading });
    sec.append(MU.h("div", { class: "films__beam", "data-depth": "1", "aria-hidden": "true" }));
    const stage = MU.h("div", { class: "stage" });
    const h2 = MU.h("h2", { class: "chapter-title display", "data-kinetic": "" });
    MU.split(h2, c.heading);
    stage.append(MU.h("div", { "data-push": "" }, [h2, MU.h("p", { class: "chapter-sub", text: c.sub })]));

    // Each film = two snap stops: the ticket, then (scroll / swipe down) its famous scene.
    const reel = MU.h("div", { class: "reel" });
    c.items.forEach((f, i) => {
      const ticketPanel = MU.h("div", { class: "film-panel film-panel--ticket" });
      const clipPanel = MU.h("div", { class: "film-panel film-panel--clip" });
      const hint = MU.h("button", { type: "button", class: "film-hint", html: MU.icon("down") + "<span>" + MU.esc(c.watchHint) + "</span>" });
      hint.addEventListener("click", () => window.scrollTo({ top: clipPanel.getBoundingClientRect().top + scrollY, behavior: MU.rm ? "auto" : "smooth" }));
      ticketPanel.append(buildTicket(f, i, fills[i % fills.length], c), hint);
      clipPanel.append(MU.clips.build(f, i, c));
      reel.append(ticketPanel, clipPanel);
    });
    stage.append(reel);
    sec.append(stage);

    // Stats bands
    const st = MU.computeFilmStats(c.items, c.stats.fractionWords);
    MU.filmStats = st;
    const s = c.stats;
    const bands = MU.h("div", { class: "bands films__bands" });
    {
      const band = MU.h("article", { class: "band", "data-reveal": "" });
      const big = MU.h("span", { class: "band__big display" });
      const hN = MU.h("span", { class: "num" }), mN = MU.h("span", { class: "num" });
      hN.style.display = mN.style.display = "inline-block";
      big.append(hN, MU.h("span", { class: "unit", text: "h" }), document.createTextNode(" "), mN, MU.h("span", { class: "unit", text: "min" }));
      band.append(big, MU.h("p", { class: "band__line", text: MU.fmt(s.runtimeLine, { minutes: st.minutes }) }),
        MU.h("p", { class: "band__joke", text: MU.fmt(s.longestJoke, { film: st.longest.shortTitle || st.longest.title, fraction: st.fraction }) }));
      bands.append(band);
      MU.countUp(hN, st.hours, { duration: 1.4 });
      MU.countUp(mN, st.mins, { duration: 1.8 });
    }
    {
      const bp = s.bestPicture;
      const key = st.winners === st.total ? "all" : st.winners === 0 ? "none" : st.winners * 2 === st.total ? "half" : "some";
      const band = MU.h("article", { class: "band", "data-reveal": "" });
      band.append(MU.h("p", { class: "band__quote display", text: MU.fmt(bp[key], { count: st.winners, total: st.total }) }),
        MU.h("p", { class: "band__joke", text: bp[key + "Joke"] || "" }));
      bands.append(band);
    }
    {
      const band = MU.h("article", { class: "band", "data-reveal": "" });
      const { b, n } = MU.bigNum(String(st.span), MU.cfg.stats.span.unit);
      band.append(b, MU.h("p", { class: "band__line", text: MU.fmt(s.spanLine, { from: st.from, to: st.to }) }));
      bands.append(band);
      MU.countUp(n, st.span);
    }
    sec.append(bands);
    return sec;
  };

  function buildTicket(f, i, fill, c) {
    const film = MU.h("article", { class: "film" });
    const t = MU.h("div", { class: "ticket" });

    const poster = MU.h("div", { class: "ticket__poster" });
    const fb = MU.h("div", { class: "ticket__poster-fb display", hidden: true });
    fb.append(document.createTextNode(f.title), MU.h("small", { text: f.year + ", " + f.director }));
    const img = MU.image(f.poster, "Poster for " + f.title + " (" + f.year + ")", {
      defer: true, ratio: 1.5, fitEl: poster,
      onerror: (im) => { im.hidden = true; fb.hidden = false; }
    });
    const light = MU.h("div", { class: "ticket__light" });
    poster.append(img, fb, light);

    const top = MU.h("div", { class: "ticket__half ticket__half--top", html: shape(topPath, fill, true) });
    const topText = MU.h("div", { class: "ticket__top" });
    const lab = MU.h("p", { class: "ticket__label" });
    lab.append(MU.pair(c.ticketLabel), MU.h("span", { text: String(f.year) }));
    const title = MU.h("p", { class: "ticket__title display", text: f.title });
    const metaP = MU.h("p", { class: "ticket__meta" });
    metaP.append(document.createTextNode(c.directorLabel + ": " + f.director), MU.h("br"), document.createTextNode(f.runtime + " min"));
    topText.append(lab, title, metaP);
    top.append(topText);

    const bot = MU.h("div", { class: "ticket__half ticket__half--bot", html: shape(botPath, fill, false) });
    const stub = MU.h("div", { class: "ticket__stub" });
    const row = MU.h("p", { class: "ticket__stubrow" });
    row.append(MU.h("span", { text: c.hallLabel }), MU.h("b", { text: String(i + 1) }));
    stub.append(row);
    stub.insertAdjacentHTML("beforeend", barcode(hashStr(f.title)));
    bot.append(stub);

    const tear = MU.h("button", { type: "button", class: "ticket__tear", "aria-label": "Tear the ticket for " + f.title });
    tear.innerHTML = MU.icon("arrowR");
    tear.append(MU.pair(c.tearHint));

    t.append(poster, bot, top, tear);
    const cap = MU.h("p", { class: "film__caption" });
    cap.append(MU.h("b", { text: f.title }), document.createTextNode(f.year + ", " + c.directorLabel.toLowerCase() + " " + f.director + ", " + f.runtime + " min"));
    film.append(t, cap);
    setupTear(film, t, top, bot, tear, img, fb, light);
    return film;
  }

  function setupTear(film, t, top, bot, tearBtn, img, fb, light) {
    let startX = 0, startY = 0, dir = 0, p = 0, active = false, done = false, id = null;
    const G = window.gsap;
    const apply = () => {
      if (!G) return;
      const o = dir >= 0 ? "100% 64%" : "0% 64%";
      G.set(top, { transformOrigin: o, rotation: -dir * p * 9, y: -p * 8 });
      G.set(bot, { transformOrigin: o, rotation: dir * p * 7, y: p * 8 });
    };
    t.addEventListener("pointerdown", (e) => {
      if (done || e.button > 0 || e.target === tearBtn || tearBtn.contains(e.target)) return;
      active = true; id = e.pointerId; startX = e.clientX; startY = e.clientY; dir = 0; p = 0;
    });
    t.addEventListener("pointermove", (e) => {
      if (!active || e.pointerId !== id) return;
      const dx = e.clientX - startX, dy = e.clientY - startY;
      if (!dir) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(dy) > Math.abs(dx)) { active = false; return; }   // vertical: let the page scroll
        dir = dx > 0 ? 1 : -1;
        try { t.setPointerCapture(id); } catch (err) { /* ignore */ }
        t.classList.add("is-dragging");
      }
      p = Math.max(0, Math.min(1, (dx * dir) / (t.offsetWidth * 0.62)));
      apply();
      if (p >= 1) finish();
    });
    const end = () => {
      if (!active) return;
      active = false;
      t.classList.remove("is-dragging");
      if (done) return;
      if (p >= 0.45) finish();
      else if (G) G.to([top, bot], { rotation: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.45)" });
    };
    t.addEventListener("pointerup", end);
    t.addEventListener("pointercancel", end);
    tearBtn.addEventListener("click", () => { dir = 1; finish(); });

    function finish() {
      if (done) return;
      done = true; active = false;
      film.classList.add("is-torn");
      tearBtn.remove();
      const posterEl = img.hidden ? fb : img;
      if (!G || MU.rm) {
        top.style.opacity = bot.style.opacity = 0;
        posterEl.style.opacity = 1;
        setTimeout(() => { top.remove(); bot.remove(); }, 300);
        return;
      }
      const d = dir || 1;
      G.timeline({ onComplete: () => { top.remove(); bot.remove(); } })
        .to(top, { rotation: -d * 24, yPercent: -55, xPercent: -d * 8, opacity: 0, duration: 0.85, ease: "power2.in" }, 0)
        .to(bot, { rotation: d * 18, yPercent: 60, xPercent: d * 6, opacity: 0, duration: 0.85, ease: "power2.in" }, 0.05);
      // Projector-light flicker (gentle: well under three flashes per second, low amplitude)
      G.timeline({ delay: 0.25 })
        .to(light, { keyframes: [{ opacity: 0.45, duration: 0.12 }, { opacity: 0.12, duration: 0.18 }, { opacity: 0.35, duration: 0.14 }, { opacity: 0, duration: 0.7 }] }, 0)
        .to(posterEl, { keyframes: [{ opacity: 0.65, duration: 0.12 }, { opacity: 0.35, duration: 0.18 }, { opacity: 0.85, duration: 0.14 }, { opacity: 1, duration: 0.4 }] }, 0);
    }
  }
})();

/* ---------- YouTube clips: click-to-play facade, nocookie embed, pause when scrolled away ---------- */
(function () {
  "use strict";
  const MU = window.MU;
  const ERR = [2, 5, 100, 101, 150, 153];
  const C = (MU.clips = { items: [] });

  /* Accepts watch?v=, youtu.be/, shorts/, embed/ links; reads t= / start= (90, 90s, 1m30s). */
  C.parse = function (url) {
    url = String(url || "").trim();
    let id = null, start = 0;
    const m = url.match(/(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    if (m) id = m[1];
    const t = url.match(/[?&#](?:t|start)=([0-9hms]+)/);
    if (t) {
      const v = t[1];
      if (/^\d+$/.test(v)) start = +v;
      else { const h = v.match(/(\d+)h/), mi = v.match(/(\d+)m/), se = v.match(/(\d+)s/); start = (h ? +h[1] * 3600 : 0) + (mi ? +mi[1] * 60 : 0) + (se ? +se[1] : 0); }
    }
    return id ? { id, start } : null;
  };
  const watchUrl = (v) => "https://www.youtube.com/watch?v=" + v.id + (v.start ? "&t=" + v.start + "s" : "");
  const searchUrl = (f) => "https://www.youtube.com/results?search_query=" + encodeURIComponent(f.title + " " + f.year + " " + f.clip.scene);

  /* YouTube IFrame API, loaded on the first tap. onYouTubeIframeAPIReady is defined first. */
  let ytPromise = null;
  function loadYT() {
    if (ytPromise) return ytPromise;
    ytPromise = new Promise((resolve) => {
      if (window.YT && window.YT.Player) return resolve(window.YT);
      const t = setTimeout(() => resolve(null), 10000);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (typeof prev === "function") try { prev(); } catch (e) { /* ignore */ } clearTimeout(t); resolve(window.YT); };
      const s = document.createElement("script");
      s.src = "https://www.youtube.com/iframe_api"; s.async = true;
      s.onerror = () => { clearTimeout(t); resolve(null); };
      document.head.appendChild(s);
    });
    return ytPromise;
  }

  /* Pause works even without the API (enablejsapi=1 accepts postMessage commands). */
  function pause(item) {
    if (!item.iframe) return;
    try { if (item.player && item.player.pauseVideo) item.player.pauseVideo(); else item.iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func: "pauseVideo", args: [] }), "*"); } catch (e) { /* ignore */ }
  }
  C.pauseAll = (except) => C.items.forEach((it) => { if (it !== except) pause(it); });

  C.build = function (f, i, c) {
    const v = C.parse(f.clip && f.clip.url);
    const wrap = MU.h("figure", { class: "clip" });
    const frame = MU.h("div", { class: "clip__frame" });
    const cap = MU.h("figcaption", { class: "clip__cap" });
    cap.append(MU.h("span", { class: "clip__film", text: f.title + " (" + f.year + ")" }), MU.h("span", { class: "clip__line", text: f.clip.line }));
    const yt = MU.h("a", { class: "clip__link", target: "_blank", rel: "noopener noreferrer", href: v ? watchUrl(v) : searchUrl(f), text: c.youtubeLabel, "aria-label": "Open the " + f.title + " scene on YouTube (new tab)" });
    cap.append(yt);
    wrap.append(frame, cap);
    const item = { f, v, frame, iframe: null, player: null };
    C.items.push(item);

    const embeds = !(MU.cfg.embeds === false);
    function facade(failed) {
      frame.innerHTML = "";
      const thumb = v && embeds
        ? MU.h("img", { src: "https://i.ytimg.com/vi/" + v.id + "/hqdefault.jpg", alt: "", loading: "lazy", decoding: "async", width: 480, height: 360, referrerpolicy: "no-referrer" })
        : MU.image(f.poster, "", { eager: false, ratio: 1.5 });
      thumb.className = "clip__thumb" + (v && embeds ? "" : " clip__thumb--poster");
      if (v && embeds) thumb.addEventListener("error", () => { if (thumb.dataset.fb) return; thumb.dataset.fb = "1"; thumb.src = f.poster; thumb.classList.add("clip__thumb--poster"); }, { once: false });
      frame.append(thumb, MU.h("span", { class: "clip__shade", "aria-hidden": "true" }));
      if (v && !failed && embeds) {
        const btn = MU.h("button", { type: "button", class: "clip__play", "aria-label": c.playClip + ": " + f.title, html: '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="31" fill="rgb(10 15 51 / .72)" stroke="rgb(255 255 255 / .6)" stroke-width="1.5"/><path d="M26 20 L46 32 L26 44 Z" fill="#fff"/></svg><span>' + MU.esc(c.playClip) + "</span>" });
        btn.addEventListener("click", play);
        frame.append(btn);
      } else {
        const a = MU.h("a", { class: "clip__out btn", target: "_blank", rel: "noopener noreferrer", href: v ? watchUrl(v) : searchUrl(f), text: v ? c.watchOnYoutube : c.watchOnYoutube });
        frame.append(a);
        if (!v) frame.append(MU.h("p", { class: "clip__note", text: c.noClip }));
      }
    }

    function play() {
      MU.audio && MU.audio.pauseAll();
      C.pauseAll(item);
      const origin = location.protocol.startsWith("http") ? "&origin=" + encodeURIComponent(location.origin) : "";
      const ifr = MU.h("iframe", {
        src: "https://www.youtube-nocookie.com/embed/" + v.id + "?start=" + (v.start || 0) + "&rel=0&playsinline=1&enablejsapi=1&autoplay=1" + origin,
        title: f.title + ": " + f.clip.scene,
        allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        allowfullscreen: true,
        referrerpolicy: "strict-origin-when-cross-origin"
      });
      frame.innerHTML = "";
      frame.append(ifr);
      item.iframe = ifr;
      loadYT().then((YT) => {
        if (!YT || item.iframe !== ifr) return;
        try {
          item.player = new YT.Player(ifr, {
            events: {
              onError: (e) => { if (ERR.includes(e.data)) { item.iframe = null; item.player = null; facade(true); } },
              onStateChange: (e) => { if (e.data === 1) { C.pauseAll(item); MU.audio && MU.audio.pauseAll(); } }
            }
          });
        } catch (e) { /* the clip still plays without the API */ }
      });
    }

    facade(false);
    // Pause when she scrolls away from the clip.
    MU.watch(wrap, (on) => { if (!on) pause(item); });
    return wrap;
  };
})();
