/* Maria, Wrapped: 7. Finale: bouquet assembly, petal rain, PNG export, birthday card.

   Sharpness rules (root causes of the earlier blur):
   - nothing is scaled up from small: layers move by translate/opacity, scale never below 0.92,
   - no CSS filter / blur, no raster image of the bouquet, no will-change left behind,
   - at the end every layer's transform is cleared, so it renders at full resolution.
   Petal rain: canvas sized with ResizeObserver (DPR-aware, max 2) and re-checked right before
   it starts; started only by the "bouquet:revealed" event; one requestAnimationFrame loop. */
(function () {
  "use strict";
  const MU = window.MU;
  let sec, wrap, box, canvas, statusEl, saveBtn, layers = [], parts = [], revealed = false;
  let mounting = null, sprites = null, spriteDpr = 0, rain = null, pngFile = null, pngBlob = null, rendering = null;

  const counts = () => ({ tulips: MU.cfg.songs.items.length, ranunculus: MU.cfg.films.items.length });

  MU.buildFinale = function () {
    const c = MU.cfg.finale;
    sec = MU.h("section", { class: "chapter finale", id: "ch-finale", "data-chapter": "finale", "aria-label": c.tag });
    sec.append(MU.h("div", { class: "finale__glow", "aria-hidden": "true" }), MU.h("div", { class: "finale__dark", "aria-hidden": "true" }));
    const stage = MU.h("div", { class: "stage" });
    wrap = MU.h("div", { class: "bq-wrap" });
    box = MU.h("div", { class: "bouquet", role: "img", "aria-label": MU.bouquetLabel(c.tag) });
    wrap.append(MU.buildCard(), box);
    const n = counts();
    const legend = MU.h("p", { class: "finale__legend", text: MU.fmt(c.legend, n) });
    // The card hint is a real button too: a second, obvious way to open the card.
    const hint = MU.h("button", { type: "button", class: "finale__hint", text: MU.cfg.card.hint });
    hint.addEventListener("click", () => MU.card && MU.card.toggle());
    MU.card.el.addEventListener("card:change", (e) => { hint.textContent = e.detail ? MU.cfg.card.hintClose : MU.cfg.card.hint; });
    const cap = MU.h("p", { class: "finale__caption", text: c.caption });
    const nl = MU.h("p", { class: "finale__nl", lang: "nl", text: c.captionNl });
    saveBtn = MU.h("button", { type: "button", class: "btn btn--kaas", lang: "nl" });
    saveBtn.innerHTML = MU.icon(coarse() ? "share" : "download") + "<span>" + MU.esc(c.saveButton) + "</span>";
    saveBtn.addEventListener("click", save);
    statusEl = MU.h("p", { class: "finale__status", "aria-live": "polite" });
    stage.append(wrap, hint, legend, cap, nl, saveBtn, statusEl);
    sec.append(stage);
    canvas = MU.h("canvas", { class: "petals", "aria-hidden": "true" });
    sec.append(canvas);
    parts = [hint, legend, cap, nl, saveBtn];
    if (window.gsap && !MU.rm) gsap.set(parts, { opacity: 0 });
    return sec;
  };

  /* ---------- build early: bouquet layers + petal sprites (called at the countdown) ---------- */
  const mount = () => mounting || (mounting = MU.mountBouquet(box, Object.assign({ tagText: MU.cfg.finale.tag }, counts())).then((l) => (layers = l)));
  MU.prepareFinale = function () {
    if (!sec) return;
    mount().then(() => { makeSprites(); pngWhenQuiet(); });
  };
  /* The 2160x2700 PNG takes a moment of main-thread work (drawing the SVG, encoding the PNG).
     Do it while she reads the countdown, never while the bouquet assembles or petals fall. */
  let pngTimer = 0;
  function pngWhenQuiet() {
    if (rendering || pngTimer) return;
    const busy = assemble.running || (rain && rain.debug().running);
    const go = () => { pngTimer = 0; if (assemble.running || (rain && rain.debug().running)) return pngWhenQuiet(); prerender(); };
    pngTimer = busy ? setTimeout(go, 800)
      : window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 300);
  }

  const coarse = () => window.matchMedia && matchMedia("(pointer: coarse)").matches;
  const L = (kind) => layers.filter((l) => l._part.kind === kind);

  /* ---------- the reveal ---------- */
  function assemble() {
    if (revealed || assemble.running) return;
    assemble.running = true;
    const done = () => {
      assemble.running = false;   // without this the PNG pre-render waited forever and saving needed a slow first tap
      revealed = true;
      document.dispatchEvent(new CustomEvent("bouquet:revealed"));
    };
    if (!window.gsap || MU.rm) {
      layers.forEach((l) => (l.style.opacity = l._part.kind === "bud" ? "0" : "1"));
      if (window.gsap) gsap.set(parts, { opacity: 1 });
      done();
      return;
    }
    const G = gsap;
    const set = (arr, v) => G.set(arr, Object.assign({ opacity: 0 }, v));
    set(L("back"), { y: 26 });
    set(L("leaves"), { y: 30, scale: 0.94 });
    set(L("filler"), { y: 22 });
    set(L("stem").concat(L("bud"), L("ran")), { y: 60, scale: 0.95 });
    set(L("open"), { scale: 0.92 });
    set(L("front"), { y: 50 });
    set(L("ribbon"), { scale: 0.92 });
    set(L("tag"), { rotation: -30 });
    set(L("grain"), {});
    // Flowers one by one, each stem with its bud.
    const flowers = [];
    layers.forEach((l) => {
      const p = l._part;
      if (p.kind === "stem") flowers.push([l, layers.find((b) => b._part.kind === "bud" && b._part.flower === p.flower)]);
      if (p.kind === "ran") flowers.push([l]);
    });
    const tl = G.timeline({ delay: 0.45, onComplete: finish });
    tl.to(MU.qs(".finale__glow", sec), { opacity: 1, duration: 2.4, ease: "power1.out" }, 0)
      .to(L("back"), { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, 0.1)
      .to(L("leaves"), { opacity: 1, y: 0, scale: 1, duration: 0.9, ease: "power3.out" }, 0.35)
      .to(L("filler"), { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.12 }, 0.5);
    flowers.forEach((pair, k) => tl.to(pair, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: "power3.out" }, 0.75 + k * 0.22));
    const t1 = 0.75 + flowers.length * 0.22;
    tl.to(L("front"), { opacity: 1, y: 0, duration: 0.9, ease: "power3.out" }, t1 - 0.2)
      .to(L("ribbon"), { opacity: 1, scale: 1, duration: 0.6, ease: "back.out(1.6)" }, t1 + 0.4)
      .to(L("tag"), { opacity: 1, duration: 0.3 }, t1 + 0.7)
      .to(L("tag"), { rotation: 0, duration: 1.6, ease: "elastic.out(1, 0.35)" }, t1 + 0.7);
    // ...then the tulips gently open (cross-fade bud → open).
    L("open").forEach((o, k) => {
      const bud = layers.find((b) => b._part.kind === "bud" && b._part.flower === o._part.flower);
      tl.to(bud, { opacity: 0, duration: 1.1, ease: "power1.inOut" }, t1 + 1 + k * 0.18)
        .to(o, { opacity: 1, scale: 1, duration: 1.2, ease: "power2.out" }, t1 + 1 + k * 0.18);
    });
    tl.to(parts, { opacity: 1, y: 0, duration: 0.8, ease: "power2.out", stagger: 0.14 }, t1 + 1.4);
    function finish() {
      // Leave nothing scaled or promoted: render the final bouquet at full resolution.
      G.set(layers, { clearProps: "transform,willChange" });
      L("bud").forEach((b) => (b.style.display = "none"));
      G.to(L("grain"), { opacity: 1, duration: 0.8, ease: "none", onComplete: () => G.set(L("grain"), { clearProps: "transform" }) });
      done();
    }
  }

  /* ---------- petal rain ---------- */
  function makeSprite(color, dpr) {
    const S = Math.round(44 * dpr), c = document.createElement("canvas");
    c.width = S; c.height = S;
    const x = c.getContext("2d");
    x.translate(S / 2, S / 2);
    const g = x.createLinearGradient(0, -S * 0.45, 0, S * 0.45);
    g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(0.35, color); g.addColorStop(1, color);
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(0, S * 0.42);
    x.bezierCurveTo(S * 0.34, S * 0.2, S * 0.3, -S * 0.32, 0, -S * 0.44);
    x.bezierCurveTo(-S * 0.3, -S * 0.32, -S * 0.34, S * 0.2, 0, S * 0.42);
    x.fill();
    x.globalAlpha = 0.16; x.strokeStyle = "#5a3a2a"; x.lineWidth = Math.max(1, dpr * 0.6);
    x.beginPath(); x.moveTo(0, S * 0.36); x.quadraticCurveTo(S * 0.04, 0, 0, -S * 0.3); x.stroke();
    return c;
  }
  function makeSprites() {
    const dpr = MU.dpr();
    if (sprites && spriteDpr === dpr) return sprites;
    spriteDpr = dpr;
    return (sprites = MU.petalColors.map((col) => makeSprite(col, dpr)));
  }

  function Rain(cv) {
    const ctx = cv.getContext("2d");
    let W = 0, H = 0, dpr = 1, list = [], spawned = 0, t0 = 0, last = 0, raf = 0, running = false, visible = true;
    const cfg = MU.cfg.finale;
    const total = Math.round((cfg.petals || 100) * ((navigator.hardwareConcurrency || 8) <= 4 ? 0.6 : 1));
    const dur = (cfg.petalSeconds || 8) * 1000, spawnFor = dur * 0.7;
    const size = () => {
      const r = cv.getBoundingClientRect();
      dpr = MU.dpr(); W = r.width || innerWidth; H = r.height || innerHeight;
      const w = Math.round(W * dpr), h = Math.round(H * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      makeSprites();
    };
    if ("ResizeObserver" in window) new ResizeObserver(() => size()).observe(cv); else addEventListener("resize", size);
    const spawn = () => {
      const r = Math.random;
      list.push({ x: r() * W, y: -30 - r() * 60, s: 11 + r() * 13, vy: H * (0.13 + r() * 0.12), sway: 18 + r() * 46, sf: 0.35 + r() * 0.7,
        ph: r() * 6.28, rot: r() * 6.28, vr: (r() - 0.5) * 2.4, fl: 1 + r() * 2.2, k: (r() * sprites.length) | 0, born: performance.now() });
      spawned++;
    };
    const target = (el) => Math.round(total * (1 - Math.pow(1 - Math.min(1, el / spawnFor), 1.8)));
    const frame = (now) => {
      raf = 0;
      if (!running || !visible) return;
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const el = now - t0, fade = el > dur ? Math.max(0, 1 - (el - dur) / 1400) : 1;
      while (spawned < target(el) && spawned < total) spawn();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i], age = (now - p.born) / 1000;
        p.y += p.vy * dt; p.rot += p.vr * dt;
        if (p.y > H + 40 || fade <= 0) { list.splice(i, 1); continue; }
        const x = p.x + Math.sin(age * p.sf * 6.283 + p.ph) * p.sway, f = Math.cos(age * p.fl * Math.PI), m = dpr * (p.s / 44);
        ctx.setTransform(Math.cos(p.rot) * f * m, Math.sin(p.rot) * f * m, -Math.sin(p.rot) * m, Math.cos(p.rot) * m, x * dpr, p.y * dpr);
        ctx.globalAlpha = 0.95 * fade;
        const spr = sprites[p.k];
        ctx.drawImage(spr, -spr.width / 2 / dpr, -spr.height / 2 / dpr, spr.width / dpr, spr.height / dpr);
      }
      if ((spawned >= total || fade <= 0) && !list.length) return stop();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => { running = false; cv.classList.remove("is-raining"); if (raf) cancelAnimationFrame(raf); raf = 0; MU.petalsDone = true; };
    this.start = () => {
      if (running) return;
      size();                                   // re-check size right before starting
      if (!cv.width || !cv.height) { cv.width = Math.round(innerWidth * dpr); cv.height = Math.round(innerHeight * dpr); W = innerWidth; H = innerHeight; }
      list = []; spawned = 0; MU.petalsDone = false; running = true;
      cv.classList.add("is-raining");
      t0 = last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    this.setVisible = (v) => {
      visible = v;
      if (v && running && !raf) { const now = performance.now(), gap = now - last; t0 += gap; list.forEach((p) => (p.born += gap)); last = now; raf = requestAnimationFrame(frame); }
    };
    this.debug = () => ({ running, live: list.length, spawned, total, w: cv.width, h: cv.height, dpr });
  }

  let rainStarted = false;
  function startRain() {
    if (rainStarted) return;            // guard against double starts
    rainStarted = true;
    if (MU.rm) return;                  // calm version: no falling petals
    makeSprites();
    rain = rain || new Rain(canvas);
    MU.petals = rain;
    rain.start();
  }

  /* ---------- PNG export (2160 x 2700), pre-rendered when the reveal finishes ---------- */
  function wrapText(ctx, text, maxW) {
    const words = text.split(" "), lines = [];
    let line = "";
    words.forEach((w) => { const t = line ? line + " " + w : w; if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t; });
    if (line) lines.push(line);
    return lines;
  }
  MU.renderBouquetPNG = async function () {
    const c = MU.cfg.finale;
    const W = 2160, H = 2700, BW = 1760, BH = 2200, BX = (W - BW) / 2, BY = 60;
    const svg = MU.bouquetSVG(Object.assign({ forExport: true, width: BW, height: BH }, counts()));
    /* Load the SVG with onload (Safari's img.decode() can reject for SVG images), blob URL first,
       data URL as a fallback. */
    const load = (src) => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(new Error("svg load")); im.src = src; });
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    let img;
    try { img = await load(url); } catch (e) { img = await load("data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg)); }
    try { if (img.decode) await img.decode(); } catch (e) { /* onload already fired; decode is only a hint */ }
    const cv = document.createElement("canvas");
    cv.width = W; cv.height = H;
    const ctx = cv.getContext("2d");
    const paint = () => {
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#0E1546"); bg.addColorStop(1, "#060920");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
      const glow = ctx.createRadialGradient(W / 2, 1050, 0, W / 2, 1050, 1250);
      glow.addColorStop(0, "rgba(255,200,61,.16)"); glow.addColorStop(1, "rgba(255,200,61,0)");
      ctx.fillStyle = glow; ctx.fillRect(0, 0, W, H);
      ctx.drawImage(img, BX, BY, BW, BH);
    };
    // Safari can rasterise an SVG image a moment after onload, so the first draw may come out empty.
    // Check the middle of the bouquet (the wrapping paper) and redraw until it's really there.
    const drawn = () => { try { const d = ctx.getImageData(W / 2, BY + BH * 0.62, 1, 1).data; return d[0] + d[1] + d[2] > 200; } catch (e) { return true; } };
    for (let tries = 0; tries < 8; tries++) {
      paint();
      if (drawn()) break;
      await new Promise((r) => setTimeout(r, 120));
    }
    URL.revokeObjectURL(url);
    // Fonts, then text drawn on the canvas (so the handwriting never falls back).
    await Promise.all([document.fonts.load("700 40px Caveat"), document.fonts.load("600 40px Inter"), document.fonts.load("500 40px Inter")]);
    const T = MU.bouquetTag, k = BW / 800;
    ctx.save();
    ctx.translate(BX + T.cx * k, BY + T.cy * k);
    ctx.rotate((T.angle * Math.PI) / 180);
    ctx.font = "700 " + T.fontSize * k + "px Caveat";
    ctx.fillStyle = T.ink; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
    ctx.fillText(c.tag, T.textX * k, T.fontSize * 0.33 * k);
    ctx.restore();
    ctx.textAlign = "center"; ctx.fillStyle = "#FFFFFF"; ctx.font = "600 64px Inter";
    let y = 2370;
    wrapText(ctx, c.caption, 1480).forEach((l) => { ctx.fillText(l, W / 2, y); y += 82; });
    ctx.font = "500 50px Inter"; ctx.fillStyle = "rgba(255,255,255,.78)";
    ctx.fillText(c.captionNl, W / 2, y + 22);
    const blob = await new Promise((res) => cv.toBlob(res, "image/png"));
    return blob;
  };
  MU.bouquetPNGReady = () => !!pngBlob;
  function prerender() {
    if (!rendering) rendering = MU.renderBouquetPNG().then((b) => {
      pngBlob = b;
      try { pngFile = new File([b], MU.cfg.finale.exportFileName, { type: "image/png" }); } catch (e) { pngFile = null; }
    }).catch((e) => { rendering = null; console.warn("[Maria, Wrapped] Could not prepare the bouquet image:", e); });
    return rendering;
  }

  /* ---------- save: into Photos (iPhone) / Gallery (Android) / Downloads (computer) ----------
     A web page can't write to the photo library directly. What gets it there:
     - iPhone/iPad: the share sheet, whose "Save Image" puts it in Photos.
     - Android: a normal download. Chrome saves it in Downloads, which Gallery and Google Photos show.
     - In-app browsers (Instagram, Facebook…): the share sheet if they support it, otherwise the
       picture full-screen with "press and hold to save".
     Share and download only work straight from a tap, so the PNG is made before she taps (at the
     countdown). If she's faster than that, the first tap prepares it and the second one saves. */
  const UA = navigator.userAgent || "";
  const isIOS = () => /iPad|iPhone|iPod/.test(UA) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = () => /Android/i.test(UA);
  const inApp = () => /FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Snapchat|TikTok|musical_ly|LinkedInApp|Twitter|WhatsApp|GSA\/|; wv\)/i.test(UA);
  const canShareFile = () => !!(pngFile && navigator.canShare && navigator.share && navigator.canShare({ files: [pngFile] }));
  let waiting = false;
  function save() {
    const c = MU.cfg.finale;
    if (!pngBlob) {
      if (waiting) return;
      waiting = true;
      say(c.saving);
      prerender().then(() => {
        waiting = false;
        if (!pngBlob) return overlayFallbackText();
        if (!coarse() && !isIOS()) return save();          // computers: a download doesn't need a fresh tap
        say(c.ready);
      });
      return;
    }
    const share = (hint) => {
      say(hint || "");
      navigator.share({ files: [pngFile] })
        .then(() => status(c.saved + ". " + (hint || "")))
        .catch((e) => { if (e && e.name === "AbortError") status(hint || ""); else overlay(); });
    };
    if (isIOS()) return canShareFile() ? share(c.savedIos) : overlay();
    if (inApp() || MU.cfg.embeds === false) return canShareFile() ? share("") : overlay();
    if (download()) return status(c.saved + ". " + (isAndroid() ? c.savedAndroid : coarse() ? "" : c.savedDesktop));
    return canShareFile() ? share("") : overlay();
  }
  function download() {
    try {
      const url = URL.createObjectURL(pngBlob);
      const a = MU.h("a", { href: url, download: MU.cfg.finale.exportFileName });
      if (!("download" in a)) { URL.revokeObjectURL(url); return false; }
      a.style.display = "none";
      document.body.append(a);
      a.click();
      // Keep the file alive for a minute. Revoking it after 1 s broke the download on Android Chrome:
      // its download manager is still reading the 5 MB picture at that point, and the download fails.
      setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 60000);
      return true;
    } catch (e) { return false; }
  }
  function say(text) { statusEl.textContent = text; }
  function status(text) {
    const c = MU.cfg.finale;
    statusEl.textContent = "";
    if (text) statusEl.append(document.createTextNode(text + " "));
    const more = MU.h("button", { type: "button", class: "linklike", text: c.showImage });
    more.addEventListener("click", overlay);
    statusEl.append(more);
  }
  function overlayFallbackText() { say(""); }
  // The full-screen picture uses a data: URL: long-press "Save to Photos" / "Download image" is most
  // reliable on those (some browsers don't offer it for blob: URLs).
  let dataUrl = null;
  const toDataUrl = () => dataUrl ? Promise.resolve(dataUrl) : new Promise((res) => {
    const r = new FileReader(); r.onload = () => res((dataUrl = r.result)); r.onerror = () => res(null); r.readAsDataURL(pngBlob);
  });
  function overlay() {
    if (!pngBlob) return;
    const c = MU.cfg.finale;
    const blobUrl = URL.createObjectURL(pngBlob);
    const ov = MU.h("div", { class: "png-overlay", role: "dialog", "aria-modal": "true", "aria-label": c.saveButton });
    const img = MU.h("img", { src: dataUrl || blobUrl, alt: MU.bouquetLabel(c.tag), width: 2160, height: 2700, draggable: "true" });
    if (!dataUrl) toDataUrl().then((d) => { if (d && img.isConnected) img.src = d; });
    const close = MU.h("button", { type: "button", class: "btn btn--kaas", text: c.close });
    const tip = isIOS() ? c.longPressIos : isAndroid() ? c.longPressAndroid : coarse() ? c.longPress : c.rightClick;
    ov.append(img, MU.h("p", { text: tip }));
    // Inside Instagram, Facebook, WhatsApp etc. saving is often blocked altogether. Offer the real browser.
    if (inApp()) {
      if (isAndroid()) {
        const here = location.href.replace(/^https?:\/\//, "").replace(/#.*$/, "");
        const chrome = MU.h("a", { class: "btn btn--ghost", href: "intent://" + here + "#Intent;scheme=https;package=com.android.chrome;end", text: c.openInChrome });
        ov.append(chrome);
      } else {
        ov.append(MU.h("p", { class: "png-overlay__note", text: c.openInSafari }));
      }
    }
    ov.append(close);
    const shut = () => { ov.remove(); URL.revokeObjectURL(blobUrl); document.removeEventListener("keydown", esc); saveBtn.focus({ preventScroll: true }); };
    const esc = (e) => { if (e.key === "Escape") shut(); };
    close.addEventListener("click", shut);
    document.addEventListener("keydown", esc);
    document.body.append(ov);
    close.focus({ preventScroll: true });
  }
  MU.showBouquetOverlay = overlay;

  /* ---------- wiring ---------- */
  document.addEventListener("bouquet:revealed", () => { startRain(); pngWhenQuiet(); });   // ready already in most visits

  MU.initFinale = function () {
    if (!sec) return;
    // Build the bouquet when the finale is near (it's normally already built at the countdown).
    MU.watch(sec, (on) => { if (on) MU.prepareFinale(); }, "200% 0px 200% 0px");
    MU.watch(sec, (on) => {
      if (on) mount().then(assemble);
      if (rain) rain.setVisible(on);
    }, "0px 0px -35% 0px");
  };
})();
