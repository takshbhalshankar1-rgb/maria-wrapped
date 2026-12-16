/* Maria, Wrapped: shared helpers. No need to edit; see config.js. */
(function () {
  "use strict";
  const MU = (window.MU = window.MU || {});
  const cfg = (MU.cfg = window.MARIA_CONFIG || {});
  const root = document.documentElement;

  /* ---------- motion preference ---------- */
  const rmQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  MU.rm = rmQuery.matches;
  if (MU.rm) root.classList.add("rm");

  /* ---------- tiny DOM helpers ---------- */
  MU.qs = (sel, el) => (el || document).querySelector(sel);
  MU.qsa = (sel, el) => Array.from((el || document).querySelectorAll(sel));
  MU.h = function (tag, attrs, children) {
    const el = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      const v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "text") el.textContent = v;
      else if (k === "html") el.innerHTML = v;
      else if (k.startsWith("on") && typeof v === "function") el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? "" : v);
    }
    (children || []).forEach((c) => c != null && el.append(c));
    return el;
  };
  MU.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  MU.fmt = (tpl, vars) => String(tpl == null ? "" : tpl).replace(/\{(\w+)\}/g, (m, k) => (vars && vars[k] != null ? vars[k] : m));

  /* Dutch line + small English translation, from { nl, en } or a plain string */
  MU.pair = function (t, cls) {
    const wrap = MU.h("span", { class: cls || "" });
    if (t == null) return wrap;
    if (typeof t === "string") { wrap.textContent = t; return wrap; }
    if (t.nl) wrap.append(MU.h("span", { lang: "nl", text: t.nl }));
    if (t.en) wrap.append(MU.h("span", { class: "en", lang: "en", text: t.en }));
    return wrap;
  };

  /* ---------- icons (Lucide, ISC licence, inlined) ---------- */
  const ICONS = {
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    del: '<path d="M10 5a2 2 0 0 0-1.344.519l-6.328 5.74a1 1 0 0 0 0 1.481l6.328 5.741A2 2 0 0 0 10 19h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2z"/><path d="m12 9 6 6"/><path d="m18 9-6 6"/>',
    play: '<path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"/>',
    pause: '<rect x="14" y="3" width="5" height="18" rx="1"/><rect x="5" y="3" width="5" height="18" rx="1"/>',
    down: '<path d="m7 6 5 5 5-5"/><path d="m7 13 5 5 5-5"/>',
    download: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
    share: '<path d="M12 2v13"/><path d="m16 6-4-4-4 4"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>',
    again: '<path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    ticket: '<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2"/><path d="M13 17v2"/><path d="M13 11v2"/>',
    arrowR: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
  };
  MU.icon = (name, cls) =>
    '<svg class="icon ' + (cls || "") + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (ICONS[name] || "") + "</svg>";

  /* ---------- SHA-256 (WebCrypto, with a small pure-JS fallback for http://) ---------- */
  function sha256js(ascii) {
    const rr = (v, a) => (v >>> a) | (v << (32 - a));
    const K = [], H = [];
    let p = 2, n = 0;
    const isPrime = (c) => { for (let d = 2; d * d <= c; d++) if (c % d === 0) return false; return true; };
    while (n < 64) { if (isPrime(p)) { if (n < 8) H[n] = (Math.pow(p, 1 / 2) * 4294967296) | 0; K[n++] = (Math.pow(p, 1 / 3) * 4294967296) | 0; } p++; }
    const bytes = Array.from(new TextEncoder().encode(ascii));
    const bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (let i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (bitLen >>> (i * 8)) & 255);
    for (let j = 0; j < bytes.length; j += 64) {
      const w = [];
      for (let i = 0; i < 16; i++) w[i] = (bytes[j + i * 4] << 24) | (bytes[j + i * 4 + 1] << 16) | (bytes[j + i * 4 + 2] << 8) | bytes[j + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i - 15], 7) ^ rr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rr(w[i - 2], 17) ^ rr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
      }
      let [a, b, c, d, e, f, g, h] = H;
      for (let i = 0; i < 64; i++) {
        const t1 = (h + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
        const t2 = ((rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    return H.map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  MU.hash = async function (text) {
    text = String(text);
    try {
      if (window.crypto && crypto.subtle) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, "0")).join("");
      }
    } catch (e) { /* fall through */ }
    return sha256js(text);
  };

  /* ---------- colour ---------- */
  const hex2rgb = (MU.hex2rgb = (hex) => {
    let h = String(hex).replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  });
  const rgb2hex = (MU.rgb2hex = (c) => "#" + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join(""));
  const lum = (c) => {
    const a = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
  };
  const contrast = (MU.contrast = (a, b) => { const l1 = lum(a), l2 = lum(b); return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05); });
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const sat = (c) => { const mx = Math.max(...c), mn = Math.min(...c); return mx === 0 ? 0 : (mx - mn) / mx; };

  const rgb2hsl = (c) => {
    let [r, g, b] = c.map((v) => v / 255);
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    let h = 0, s2 = 0;
    if (mx !== mn) {
      const d = mx - mn;
      s2 = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
      h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
      h /= 6;
    }
    return [h, s2, l];
  };
  const hsl2rgb = ([h, s2, l]) => {
    if (!s2) return [l * 255, l * 255, l * 255];
    const q = l < 0.5 ? l * (1 + s2) : l + s2 - l * s2, p = 2 * l - q;
    const f = (t) => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
    return [f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255];
  };
  MU.rgb2hsl = rgb2hsl; MU.hsl2rgb = hsl2rgb;
  const boost = (c) => { const [h, s2, l] = rgb2hsl(c); return s2 < 0.08 ? c : hsl2rgb([h, Math.min(0.92, s2 * 1.3 + 0.08), l]); };

  /* Pick ink (white or night blue) and nudge colours until text passes WCAG AA (4.5:1). */
  MU.makeReadable = function (colors) {
    const WHITE = [255, 255, 255], DARK = hex2rgb((cfg.palette && cfg.palette.ink) || "#0A0F33");
    const minW = Math.min(...colors.map((c) => contrast(c, WHITE)));
    const minD = Math.min(...colors.map((c) => contrast(c, DARK)));
    const ink = minW >= 2.4 || minW >= minD * 0.6 ? WHITE : DARK;   // prefer white on rich colour
    const away = ink === WHITE ? [0, 0, 0] : [255, 255, 255];
    const fix = (c, target) => { let out = c.slice(), i = 0; while (contrast(out, ink) < target && i++ < 40) out = mix(out, away, 0.06); return out; };
    return { ink, colors: colors.map((c) => fix(c, 4.6)), fix };
  };

  /* Dominant colours of an image via a tiny canvas. Returns array of [r,g,b] or null. */
  MU.samplePalette = function (img) {
    try {
      const S = 48, c = document.createElement("canvas");
      c.width = S; c.height = S;
      const x = c.getContext("2d", { willReadFrequently: true });
      x.drawImage(img, 0, 0, S, S);
      const d = x.getImageData(0, 0, S, S).data;
      const bins = new Map();
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 128) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const key = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        const e = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 };
        e.n++; e.r += r; e.g += g; e.b += b; bins.set(key, e);
      }
      const cands = Array.from(bins.values()).map((e) => {
        const col = [e.r / e.n, e.g / e.n, e.b / e.n];
        const l = lum(col);
        const w = (l < 0.012 || l > 0.85 ? 0.25 : 1) * (0.3 + sat(col));
        return { col, score: e.n * w };
      }).sort((a, b) => b.score - a.score);
      const out = [];
      for (const c2 of cands) {
        if (out.every((o) => Math.hypot(o[0] - c2.col[0], o[1] - c2.col[1], o[2] - c2.col[2]) > 70)) out.push(c2.col);
        if (out.length === 3) break;
      }
      if (!out.length) return null;
      while (out.length < 3) out.push(mix(out[0], out.length === 1 ? [0, 0, 0] : [255, 255, 255], 0.35));
      return out;
    } catch (e) {
      return null; // tainted canvas (e.g. opened from file://): fall back to config colour
    }
  };

  MU.paletteFromHex = function (hex) {
    const c = hex2rgb(hex || "#333");
    return [c, mix(c, [0, 0, 0], 0.45), mix(c, [255, 255, 255], 0.25)];
  };

  /* Apply a sampled palette to the page: background gradient + readable text colours. */
  let bgFlip = 0;
  MU.applyPalette = function (raw, accentHex) {
    if (!raw) return;
    raw = raw.map(boost);
    const { ink, colors, fix } = MU.makeReadable(raw);
    const [c1, c2, c3] = colors.map(rgb2hex);
    const white = ink[0] === 255;
    // Surfaces: tonal steps of the most colourful sampled hue, so bands never go grey.
    let hero = raw.slice().sort((a, b) => rgb2hsl(b)[1] * (0.4 + rgb2hsl(b)[2]) - rgb2hsl(a)[1] * (0.4 + rgb2hsl(a)[2]))[0];
    // Very muted cover (little colour anywhere): use the song's accent colour from config instead.
    if (accentHex && (Math.max(...hero) - Math.min(...hero)) / 255 < 0.25) hero = hex2rgb(accentHex);
    const [hh, hs] = rgb2hsl(hero);
    const sat2 = Math.max(0.5, Math.min(0.85, hs));
    const tone = (l, dh) => rgb2hex(fix(hsl2rgb([(hh + (dh || 0) + 1) % 1, sat2, l]), 4.8));
    const s1 = white ? tone(0.32) : tone(0.78), s2 = white ? tone(0.22, 0.02) : tone(0.86, -0.02), s3 = white ? tone(0.38, -0.04) : tone(0.7, 0.04);
    const st = root.style;
    st.setProperty("--fg", rgb2hex(ink));
    st.setProperty("--fg-rgb", ink.join(" "));
    st.setProperty("--bg1", c1); st.setProperty("--bg2", c2); st.setProperty("--bg3", c3);
    st.setProperty("--surface", s1); st.setProperty("--surface2", s2); st.setProperty("--surface3", s3);
    st.setProperty("--accent", rgb2hex(raw[0])); st.setProperty("--wipe", rgb2hex(raw[0]));
    MU.currentGradient = "radial-gradient(120% 80% at 15% 0%, " + c1 + " 0%, transparent 62%), radial-gradient(110% 90% at 100% 100%, " + c3 + " 0%, transparent 58%), " + c2;
    const layers = MU.qsa(".bg__layer");
    if (layers.length === 2) {
      const next = layers[bgFlip], prev = layers[1 - bgFlip];
      next.style.background = MU.currentGradient;
      next.style.transition = prev.style.transition = MU.rm ? "none" : "opacity .9s ease";
      next.classList.add("is-on"); prev.classList.remove("is-on");
      next.style.zIndex = 1; prev.style.zIndex = 0;
      bgFlip = 1 - bgFlip;
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", c2);
  };

  /* ---------- kinetic text ---------- */
  MU.split = function (el, text) {
    el.textContent = "";
    el.setAttribute("aria-label", text);
    const chars = [];
    const words = String(text).split(" ");
    words.forEach((word, wi) => {
      const w = MU.h("span", { class: "w", "aria-hidden": "true" });
      Array.from(word).forEach((ch) => { const s = MU.h("span", { class: "ch", text: ch }); w.append(s); chars.push(s); });
      el.append(w);
      if (wi < words.length - 1) el.append(document.createTextNode(" "));
    });
    return chars;
  };

  /* Letters assemble from scattered depth. */
  MU.assemble = function (chars, opts) {
    opts = opts || {};
    if (!window.gsap) return null;
    if (MU.rm) return gsap.fromTo(chars, { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.01, paused: !!opts.paused });
    const r = MU.rng(opts.seed || 7);
    return gsap.fromTo(chars,
      { opacity: 0, x: () => (r() - 0.5) * (opts.spread || 160), y: () => (r() - 0.3) * (opts.spread || 160), z: () => 200 + r() * 400, rotationX: () => (r() - 0.5) * 120, rotationY: () => (r() - 0.5) * 120 },
      { opacity: 1, x: 0, y: 0, z: 0, rotationX: 0, rotationY: 0, duration: opts.duration || 1.1, ease: "expo.out", stagger: { each: opts.stagger || 0.025, from: opts.from || "start" }, paused: !!opts.paused, delay: opts.delay || 0 });
  };

  /* Letters split apart and leave. */
  MU.scatter = function (chars, opts) {
    opts = opts || {};
    if (MU.rm) return gsap.to(chars, { opacity: 0, duration: 0.3 });
    const r = MU.rng(opts.seed || 11);
    return gsap.to(chars, {
      opacity: 0, x: () => (r() - 0.5) * 600, y: () => (r() - 0.5) * 400, z: () => -200 + r() * 600,
      rotationZ: () => (r() - 0.5) * 90, duration: opts.duration || 0.8, ease: "power3.in", stagger: { each: 0.012, from: "center" }
    });
  };

  /* ---------- random ---------- */
  MU.rng = function (seed) {
    let a = seed >>> 0;
    return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  };
  MU.shuffle = function (arr) {
    const a = arr.slice();
    const rnd = () => { if (window.crypto && crypto.getRandomValues) { const u = new Uint32Array(1); crypto.getRandomValues(u); return u[0] / 4294967296; } return Math.random(); };
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  };

  /* ---------- canvas pixel ratio (capped at 2) ---------- */
  MU.dpr = () => Math.min(2, Math.max(1, window.devicePixelRatio || 1));

  /* ---------- images: lazy, async decode, never upscaled, warn if small ---------- */
  const warned = new Set();
  MU.image = function (src, alt, opts) {
    opts = opts || {};
    const img = MU.h("img", { alt: alt || "", decoding: "async", loading: opts.eager ? "eager" : "lazy", draggable: "false", width: 1000, height: opts.ratio ? Math.round(1000 * opts.ratio) : 1000 });
    img.addEventListener("load", () => {
      if (img.naturalWidth < 1000 && !warned.has(src)) {
        warned.add(src);
        console.warn("[Maria, Wrapped] " + src + " is only " + img.naturalWidth + "px wide. Use 1000px or more so it stays sharp on high-density screens.");
      }
      if (opts.fitEl) MU.fitToHalf(img, opts.fitEl);
      if (opts.onload) opts.onload(img);
    });
    img.addEventListener("error", () => {
      if (!warned.has("x" + src)) { warned.add("x" + src); console.warn("[Maria, Wrapped] Image not found: " + src + " (see README: where to put the images)."); }
      if (opts.onerror) opts.onerror(img);
    });
    img.dataset.src = src;
    if (opts.defer) img.dataset.deferred = "1"; else img.src = src;
    return img;
  };
  /* Display at no more than half the native pixel size: shrink via transform (no layout shift). */
  MU.fitToHalf = function (img, el) {
    const box = el.getBoundingClientRect();
    const scaleNow = box.width && el.offsetWidth ? box.width / el.offsetWidth : 1; // ignore current animation scale
    const cssW = el.offsetWidth || box.width / scaleNow;
    if (!cssW || !img.naturalWidth) return;
    const maxCss = Math.min(img.naturalWidth, img.naturalHeight || img.naturalWidth) / 2;
    el.style.setProperty("--fit", Math.min(1, maxCss / cssW).toFixed(3));
  };
  /* Start loading deferred images inside an element (used to preload the next chapter). */
  MU.preload = function (el) {
    if (!el) return;
    MU.qsa("img", el).forEach((img) => {
      img.loading = "eager";
      if (img.dataset.deferred) { delete img.dataset.deferred; img.src = img.dataset.src; }
    });
  };

  /* ---------- visibility helper (pause off-screen work) ---------- */
  MU.watch = function (el, cb, margin) {
    if (!("IntersectionObserver" in window)) { cb(true); return; }
    const io = new IntersectionObserver((entries) => entries.forEach((e) => cb(e.isIntersecting, e)), { rootMargin: margin || "0px" });
    io.observe(el);
    return io;
  };

  /* ---------- time zones (calendar-day maths) ---------- */
  const fmtCache = {};
  MU.zoned = function (date, tz) {
    const f = fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric", hourCycle: "h23" }));
    const o = {};
    f.formatToParts(date).forEach((p) => { if (p.type !== "literal") o[p.type] = parseInt(p.value, 10); });
    return { y: o.year, m: o.month, d: o.day, h: o.hour % 24, mi: o.minute, s: o.second };
  };
  /* UTC instant for a wall-clock time in a zone. */
  MU.fromZoned = function (y, m, d, h, mi, s, tz) {
    const want = Date.UTC(y, m - 1, d, h || 0, mi || 0, s || 0);
    let t = want;
    for (let i = 0; i < 3; i++) { const z = MU.zoned(new Date(t), tz); t -= Date.UTC(z.y, z.m - 1, z.d, z.h, z.mi, z.s) - want; }
    return t;
  };
  MU.dayIndex = (y, m, d) => Math.round(Date.UTC(y, m - 1, d) / 86400000);

  /* "now", with an optional ?now=YYYY-MM-DDTHH:MM preview (read in the birthday time zone). */
  const tz = (cfg.birthday && cfg.birthday.timeZone) || "Europe/Amsterdam";
  let offset = 0;
  try {
    const q = new URLSearchParams(location.search).get("now");
    if (q) {
      let t;
      const mm = q.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?$/);
      if (mm) t = MU.fromZoned(+mm[1], +mm[2], +mm[3], +(mm[4] || 0), +(mm[5] || 0), +(mm[6] || 0), tz);
      else t = Date.parse(q);
      if (!isNaN(t)) { offset = t - Date.now(); console.info("[Maria, Wrapped] Previewing time: " + new Date(t).toString()); }
    }
  } catch (e) { /* ignore */ }
  MU.now = () => new Date(Date.now() + offset);

  /* ---------- misc ---------- */
  MU.keepEmoji = (t) => String(t).replace(/ (?=\p{Extended_Pictographic})/gu, "\u00A0");
  MU.listJoin = (arr, and) => (arr.length < 2 ? arr.join("") : arr.slice(0, -1).join(", ") + " " + (and || "and") + " " + arr[arr.length - 1]);
  MU.isIOS = () => /iP(hone|ad|od)/.test(navigator.platform || "") || (/Mac/.test(navigator.platform || "") && navigator.maxTouchPoints > 1) || /iPhone|iPad|iPod/.test(navigator.userAgent);
  MU.idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 30));
  MU.chapterOn = (k) => !cfg.chapters || cfg.chapters[k] !== false;
  MU.ready = [];   // chapter init functions push themselves here
})();
