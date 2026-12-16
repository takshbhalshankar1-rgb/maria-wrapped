/* Maria, Wrapped: the bouquet, hand-built inline SVG (viewBox 800 x 1000).
   A hand-tied bouquet from an Amsterdam flower market:
   - parrot tulips (ruffled petals): one for each song
   - ranunculus (dense layered petals): one for each film
   - silver-dollar eucalyptus, baby's breath, tulip leaves with a natural twist
   - cream tissue paper over kraft, a dusty-blue silk bow, a kraft tag on jute string.
   No filters on anything that animates; every petal has its own gradient fill.
   The page mounts it as small cropped layers (composited animation, no repaints).
   The PNG export uses one standalone SVG string built from the same parts: inline colours,
   no classes, no CSS variables, no foreignObject, no external references. */
(function () {
  "use strict";
  const MU = window.MU;
  const B = [405, 700];       // binding point (where the ribbon ties)

  /* ---------- palettes ---------- */
  // tulips: [edge light, base, dark, flame, deep]
  const TULIP_COLORS = {
    cream:   ["#FFFCF5", "#F6EBD8", "#D7C1A0", "#EC93A8", "#AE8F6C"],
    peach:   ["#FFEADB", "#F8BE98", "#D98D66", "#EE9584", "#B36646"],
    apricot: ["#FFE4BC", "#F7B26C", "#D7823B", "#EB8757", "#A85E27"],
    orange:  ["#FFD3A6", "#FA9C52", "#DD6F26", "#EE6B3B", "#AB4E16"],
    blushpeach: ["#FFF2EA", "#FAD3BF", "#E1A68A", "#F0A796", "#BD7F63"]
  };
  const TULIP_ORDER = ["cream", "peach", "apricot", "orange", "blushpeach", "peach", "apricot"];
  // ranunculus: [edge, base, dark, eye]
  const RAN_COLORS = {
    blush:  ["#FFF4F5", "#F7D0D7", "#DC9DA9", "#98A85A"],
    butter: ["#FFFCE6", "#F8E598", "#D9B85A", "#7F8F40"]
  };
  const RAN_ORDER = ["blush", "butter", "butter", "blush", "blush", "butter"];
  MU.petalColors = ["#F8BE98", "#F7B26C", "#F6EBD8", "#FA9C52", "#FAD3BF", "#F7D0D7", "#F8E598", "#EC93A8"];

  /* ---------- layout slots (head base x, y, scale) ---------- */
  const TULIP_SLOTS = [[405, 240, 1.2], [316, 280, 1.14], [496, 276, 1.15], [246, 364, 1.08], [566, 356, 1.08], [360, 214, 1.0], [452, 210, 1.0]];
  const RAN_SLOTS = [[352, 372, 50], [460, 366, 52], [298, 456, 46], [516, 450, 47], [406, 456, 44], [406, 300, 40]];
  const EUCALYPTUS = [[132, 356], [678, 344], [196, 214], [616, 206], [300, 168], [516, 160]];
  const BREATH = [[316, 186, 3], [500, 178, 5], [190, 460, 8], [622, 452, 11], [406, 150, 17], [262, 262, 19], [552, 252, 23], [404, 508, 29]];
  // tulip leaves: [base x, base y, angle, length, width]
  const LEAVES = [[396, 668, -50, 320, 46], [414, 668, 52, 320, 46], [400, 668, -26, 350, 40], [410, 668, 28, 350, 40], [404, 668, -6, 300, 36]];

  const f = (n) => (Math.round(n * 10) / 10).toString();

  /* Smooth closed path through points (Catmull-Rom → cubic Bézier). */
  function smooth(pts) {
    const n = pts.length;
    let d = "M" + f(pts[0][0]) + "," + f(pts[0][1]);
    for (let i = 0; i < n; i++) {
      const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
      d += "C" + f(p1[0] + (p2[0] - p0[0]) / 6) + "," + f(p1[1] + (p2[1] - p0[1]) / 6) + " " + f(p2[0] - (p3[0] - p1[0]) / 6) + "," + f(p2[1] - (p3[1] - p1[1]) / 6) + " " + f(p2[0]) + "," + f(p2[1]);
    }
    return d + "Z";
  }

  /* A parrot-tulip petal: base at (0,0), tip at (0,-L), ruffled and fringed towards the tip. */
  function petalPath(L, W, r, frill) {
    const N = 52, pts = [];
    const a1 = r() * 6.28, a2 = r() * 6.28, skew = (r() - 0.5) * 0.18;
    for (let k = 0; k < N; k++) {
      const t = (k / N) * Math.PI * 2;
      const up = (1 - Math.cos(t)) / 2;                         // 0 at base, 1 at tip
      let x = Math.sin(t) * W * Math.pow(0.3 + 0.7 * up, 0.75) * (1 - 0.3 * Math.pow(up, 3)) + skew * W * up;
      let y = -L * up;
      const w = Math.max(0, up - 0.42) / 0.58;                   // ruffles only on the upper part
      const n = frill * w * (0.12 * Math.sin(t * 5 + a1) + 0.07 * Math.sin(t * 11 + a2) + (k % 2 ? 0.028 : -0.028));
      x += x * n * 1.5;
      y += (y + L * 0.55) * n;
      pts.push([x, y]);
    }
    return smooth(pts);
  }

  function flames(L, W, r, color, op) {
    let d = "";
    const n = r() < 0.3 ? 0 : 1 + Math.floor(r() * 2);
    for (let i = 0; i < n; i++) {
      const x0 = (r() - 0.5) * W * 0.7, x1 = x0 + (r() - 0.5) * W * 0.5, top = 0.95 - r() * 0.15, bot = 0.3 + r() * 0.25;
      d += "M" + f(x0) + "," + f(-L * top) + " C" + f(x0 + (r() - 0.5) * W * 0.4) + "," + f(-L * (top - 0.2)) + " " + f(x1) + "," + f(-L * (bot + 0.15)) + " " + f(x1 * 0.6) + "," + f(-L * bot) + " ";
    }
    return d ? '<path d="' + d + '" stroke="' + color + '" stroke-opacity="' + f(op * (0.7 + r() * 0.6)) + '" stroke-width="' + f(W * (0.07 + r() * 0.07)) + '" stroke-linecap="round" fill="none"/>' : "";
  }

  /* ---------- tulip head (open or bud), base at (0,0) ---------- */
  function tulipHead(c, seed, open) {
    const r = MU.rng(seed), [, , , flame] = TULIP_COLORS[c];
    const P = open
      ? [ // [angle, L, W, dx, dy, gradient]
        [-30, 78, 32, -3, 0, "B"], [30, 78, 32, 3, 0, "B"], [0, 86, 34, 0, -2, "B"],
        [-52, 62, 28, -6, 4, "M"], [52, 62, 28, 6, 4, "M"],
        [-14, 72, 37, -5, 6, "F"], [16, 70, 37, 5, 6, "F"]]
      : [[0, 80, 25, 0, 0, "B"], [-13, 74, 27, -6, 2, "M"], [13, 74, 27, 6, 2, "M"], [0, 70, 30, 0, 5, "F"]];
    let s = '<ellipse cx="4" cy="-30" rx="' + (open ? 56 : 40) + '" ry="' + (open ? 58 : 52) + '" fill="url(#cshadow)"/>';
    P.forEach(([a, L, W, dx, dy, g]) => {
      const d = petalPath(L, W, r, open ? 1 : 0.55);
      s += '<g transform="translate(' + dx + " " + dy + ") rotate(" + a + ')">' +
        '<path d="' + d + '" fill="url(#tp' + c + g + ')" fill-opacity=".97"/>' +
        // flames: soft, irregular streaks from the tip down (not on every petal)
        flames(L, W, r, flame, c === "cream" ? 0.5 : 0.26) +
        // a parrot-tulip green feather at the base
        '<path d="M0,-4 C' + f(W * 0.1) + "," + f(-L * 0.18) + " " + f(-W * 0.06) + "," + f(-L * 0.32) + " " + f(W * 0.04) + "," + f(-L * 0.44) + '" stroke="#8FAE5C" stroke-opacity=".35" stroke-width="' + f(W * 0.16) + '" stroke-linecap="round" fill="none"/>' +
        // faint veins
        '<path d="M0,-3 Q' + f(W * 0.05) + "," + f(-L * 0.5) + " 0," + f(-L * 0.88) + " M" + f(-W * 0.35) + "," + f(-L * 0.2) + " Q" + f(-W * 0.5) + "," + f(-L * 0.5) + " " + f(-W * 0.4) + "," + f(-L * 0.78) + " M" + f(W * 0.35) + "," + f(-L * 0.2) + " Q" + f(W * 0.5) + "," + f(-L * 0.5) + " " + f(W * 0.4) + "," + f(-L * 0.78) +
        '" stroke="' + TULIP_COLORS[c][4] + '" stroke-opacity=".16" stroke-width=".7" fill="none"/>' +
        '<path d="' + d + '" fill="none" stroke="' + TULIP_COLORS[c][4] + '" stroke-opacity=".22" stroke-width=".7"/></g>';
    });
    return s;
  }

  /* ---------- ranunculus: rings of cupped petals, darker towards the centre ---------- */
  function ranunculus(cx, cy, R, c, seed) {
    const r = MU.rng(seed), [, , , eye] = RAN_COLORS[c];
    let s = '<g transform="translate(' + cx + " " + cy + ') scale(1 .86)"><ellipse cx="5" cy="10" rx="' + f(R * 1.12) + '" ry="' + f(R * 1.05) + '" fill="url(#cshadow)"/>';
    [[0.8, 13, 0.38, 0.36, 0], [0.62, 12, 0.34, 0.32, 1], [0.46, 10, 0.3, 0.27, 1], [0.32, 8, 0.25, 0.22, 2], [0.2, 6, 0.19, 0.17, 2]].forEach(([rr, n, w, h, g], ring) => {
      const off = r() * 360;
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * 360 + (r() - 0.5) * 10;
        const W = R * w * (0.9 + r() * 0.2), H = R * h * (0.9 + r() * 0.2);
        s += '<path transform="rotate(' + f(a) + ") translate(0 " + f(-R * rr) + ')" d="M' + f(-W) + ",0 C" + f(-W) + "," + f(-H * 1.25) + " " + f(W) + "," + f(-H * 1.25) + " " + f(W) + ",0 C" + f(W * 0.5) + "," + f(H * 0.3) + " " + f(-W * 0.5) + "," + f(H * 0.3) + " " + f(-W) + ',0Z" fill="url(#rn' + c + g + ')" stroke="' + RAN_COLORS[c][0] + '" stroke-width=".6" stroke-opacity=".9"/>';
        if (ring < 2) s += '<path transform="rotate(' + f(a) + ") translate(0 " + f(-R * rr) + ')" d="M' + f(-W * 0.6) + "," + f(-H * 0.2) + " Q0," + f(-H * 0.75) + " " + f(W * 0.6) + "," + f(-H * 0.2) + '" stroke="' + RAN_COLORS[c][2] + '" stroke-opacity=".22" stroke-width=".6" fill="none"/>';
      }
    });
    return s + '<circle r="' + f(R * 0.1) + '" fill="' + eye + '"/><circle cx="' + f(-R * 0.03) + '" cy="' + f(-R * 0.03) + '" r="' + f(R * 0.04) + '" fill="#C9D48E"/></g>';
  }

  /* ---------- stems: head → binding point → splayed cut end (hand-tied spiral) ---------- */
  function stemPath(hx, hy, k) {
    const off = (hx - 400) * 0.06, bx = B[0] + off;
    const ex = 400 - (hx - 400) * 0.24 + ((k * 37) % 13) - 6, ey = 930 + ((k * 23) % 30);
    return {
      d: "M" + f(hx) + "," + f(hy) + " C" + f(hx + (bx - hx) * 0.15) + "," + f(hy + (B[1] - hy) * 0.45) + " " + f(bx + (hx - 400) * 0.12) + "," + f(B[1] - 60) + " " + f(bx) + "," + f(B[1]) +
        " C" + f(bx - (hx - 400) * 0.05) + "," + f(B[1] + 50) + " " + f(ex + (bx - ex) * 0.4) + "," + f(ey - 80) + " " + f(ex) + "," + f(ey),
      end: [ex, ey]
    };
  }
  function stem(hx, hy, k, w, color) {
    const p = stemPath(hx, hy, k);
    return '<path d="' + p.d + '" stroke="' + (color || "url(#stemG)") + '" stroke-width="' + w + '" fill="none" stroke-linecap="butt"/>' +
      '<path d="' + p.d + '" stroke="#C3D99E" stroke-opacity=".35" stroke-width="' + f(w * 0.25) + '" fill="none" transform="translate(' + f(-w * 0.2) + ' 0)"/>' +
      '<ellipse cx="' + f(p.end[0]) + '" cy="' + f(p.end[1]) + '" rx="' + f(w * 0.55) + '" ry="' + f(w * 0.25) + '" fill="#D5E4B4" stroke="#6E8F4A" stroke-width=".6"/>';
  }

  /* ---------- foliage ---------- */
  function tulipLeaf(x, y, ang, L, W) {
    // lower half shows the light front, then it twists and shows the darker back
    const t = 0.5;
    const lower = "M0,0 C" + f(W) + "," + f(-L * 0.12) + " " + f(W * 0.8) + "," + f(-L * t * 0.8) + " " + f(W * 0.1) + "," + f(-L * t) +
      " C" + f(-W * 0.1) + "," + f(-L * t * 0.9) + " " + f(-W * 0.9) + "," + f(-L * t * 0.6) + " " + f(-W * 0.6) + "," + f(-L * 0.1) + "Z";
    const upper = "M" + f(W * 0.1) + "," + f(-L * t) + " C" + f(-W * 0.9) + "," + f(-L * 0.62) + " " + f(-W * 0.7) + "," + f(-L * 0.86) + " " + f(-W * 0.25) + "," + f(-L) +
      " C" + f(W * 0.25) + "," + f(-L * 0.9) + " " + f(W * 0.6) + "," + f(-L * 0.68) + " " + f(W * 0.1) + "," + f(-L * t) + "Z";
    return '<g transform="translate(' + x + " " + y + ") rotate(" + ang + ')">' +
      '<path d="' + lower + '" fill="url(#leafFront)"/><path d="M0,-2 Q' + f(W * 0.1) + "," + f(-L * 0.3) + " " + f(W * 0.08) + "," + f(-L * t + 4) + '" stroke="#CFE0C2" stroke-opacity=".6" stroke-width="1.2" fill="none"/>' +
      '<path d="' + upper + '" fill="url(#leafBack)"/><path d="M' + f(W * 0.05) + "," + f(-L * t - 4) + " Q" + f(-W * 0.3) + "," + f(-L * 0.75) + " " + f(-W * 0.22) + "," + f(-L * 0.97) + '" stroke="#A9C3A6" stroke-opacity=".5" stroke-width="1" fill="none"/></g>';
  }
  function eucalyptus(tx, ty, k) {
    const sx = B[0] + (tx - 400) * 0.08, sy = B[1] - 20;
    const cx = sx + (tx - sx) * 0.3, cy = sy + (ty - sy) * 0.75;
    const q = (t) => [(1 - t) * (1 - t) * sx + 2 * (1 - t) * t * cx + t * t * tx, (1 - t) * (1 - t) * sy + 2 * (1 - t) * t * cy + t * t * ty];
    const r = MU.rng(31 + k);
    let s = '<path d="M' + f(sx) + "," + f(sy) + " Q" + f(cx) + "," + f(cy) + " " + f(tx) + "," + f(ty) + '" stroke="#7D8468" stroke-width="2.2" fill="none"/>';
    let side = 1;
    for (let t = 0.38; t <= 1.001; t += 0.075) {
      const [px, py] = q(t), [qx, qy] = q(Math.min(1, t + 0.01));
      const len = Math.hypot(qx - px, qy - py) || 1, nx = -(qy - py) / len, ny = (qx - px) / len;
      const R = 17 - (t - 0.38) * 11 + r() * 2;
      const ox = px + nx * side * R * 0.95, oy = py + ny * side * R * 0.95;
      s += '<ellipse cx="' + f(ox) + '" cy="' + f(oy) + '" rx="' + f(R) + '" ry="' + f(R * 0.88) + '" transform="rotate(' + f(r() * 60 - 30) + " " + f(ox) + " " + f(oy) + ')" fill="url(#euc)" stroke="#86A092" stroke-width=".7"/>' +
        '<path d="M' + f(px) + "," + f(py) + " L" + f(ox) + "," + f(oy) + '" stroke="#9AAE9F" stroke-opacity=".7" stroke-width=".8"/>';
      side = -side;
    }
    return s;
  }
  function breath(x, y, seed) {
    const r = MU.rng(seed), sx = B[0] + (x - 400) * 0.08, sy = B[1] - 20;
    let s = '<path d="M' + f(sx) + "," + f(sy) + " Q" + f(sx + (x - sx) * 0.4) + "," + f(sy + (y - sy) * 0.7) + " " + f(x) + "," + f(y + 26) + '" stroke="#93A880" stroke-width="1.4" fill="none"/>';
    for (let b = 0; b < 7; b++) {
      const bx = x + (r() - 0.5) * 80, by = y + (r() - 0.6) * 54;
      s += '<path d="M' + f(x) + "," + f(y + 26) + " Q" + f((x + bx) / 2 + (r() - 0.5) * 10) + "," + f((y + 26 + by) / 2) + " " + f(bx) + "," + f(by) + '" stroke="#9DB18A" stroke-width=".8" fill="none"/>';
      for (let d = 0; d < 5; d++) {
        const cx = bx + (r() - 0.5) * 14, cy = by + (r() - 0.5) * 12, rr = 2 + r() * 1.5;
        s += '<circle cx="' + f(cx) + '" cy="' + f(cy) + '" r="' + f(rr) + '" fill="url(#bb)" stroke="#E4E0D6" stroke-width=".4"/>';
      }
    }
    return s;
  }

  /* ---------- tag geometry (shared with the PNG exporter) ---------- */
  const TAG = { cx: 548, cy: 814, angle: -9, w: 210, h: 80, fontSize: 38, textX: 16, ink: "#3A2A1A" };
  MU.bouquetTag = TAG;
  const rot = (x, y, a) => { const r = (a * Math.PI) / 180; return [x * Math.cos(r) - y * Math.sin(r), x * Math.sin(r) + y * Math.cos(r)]; };

  /* ---------- gradients (inline colours only) ---------- */
  function defs() {
    let d = "";
    Object.keys(TULIP_COLORS).forEach((k) => {
      const [l, b, dk, , dp] = TULIP_COLORS[k];
      d += '<radialGradient id="tp' + k + 'F" cx=".5" cy=".08" r=".95"><stop offset="0" stop-color="' + l + '"/><stop offset=".5" stop-color="' + b + '"/><stop offset="1" stop-color="' + dk + '"/></radialGradient>' +
        '<radialGradient id="tp' + k + 'M" cx=".5" cy=".1" r=".95"><stop offset="0" stop-color="' + l + '"/><stop offset=".55" stop-color="' + b + '"/><stop offset="1" stop-color="' + dp + '"/></radialGradient>' +
        '<radialGradient id="tp' + k + 'B" cx=".5" cy=".12" r=".95"><stop offset="0" stop-color="' + b + '"/><stop offset=".6" stop-color="' + dk + '"/><stop offset="1" stop-color="' + dp + '"/></radialGradient>';
    });
    Object.keys(RAN_COLORS).forEach((k) => {
      const [l, b, dk] = RAN_COLORS[k];
      [[l, b, dk], [b, b, dk], [b, dk, dk]].forEach(([a, m, z], g) => {
        d += '<radialGradient id="rn' + k + g + '" cx=".5" cy=".05" r=".95"><stop offset="0" stop-color="' + a + '"/><stop offset=".6" stop-color="' + m + '"/><stop offset="1" stop-color="' + z + '"/></radialGradient>';
      });
    });
    return d +
      '<radialGradient id="cshadow"><stop offset="0" stop-color="#3B2A1A" stop-opacity=".28"/><stop offset="1" stop-color="#3B2A1A" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="stemG" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#5E8444"/><stop offset=".5" stop-color="#86AA62"/><stop offset="1" stop-color="#557A3D"/></linearGradient>' +
      '<linearGradient id="leafFront" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#5D8A66"/><stop offset="1" stop-color="#9DBB97"/></linearGradient>' +
      '<linearGradient id="leafBack" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#4C7856"/><stop offset="1" stop-color="#6F9878"/></linearGradient>' +
      '<radialGradient id="euc" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#D5E1DA"/><stop offset=".65" stop-color="#A9BEB2"/><stop offset="1" stop-color="#8CA698"/></radialGradient>' +
      '<radialGradient id="bb" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#ECE8DE"/></radialGradient>' +
      '<linearGradient id="kraftBack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C79C6C"/><stop offset=".6" stop-color="#B0855A"/><stop offset="1" stop-color="#94693F"/></linearGradient>' +
      '<linearGradient id="kraftL" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D8B083"/><stop offset=".55" stop-color="#C69B6B"/><stop offset="1" stop-color="#A97D50"/></linearGradient>' +
      '<linearGradient id="kraftR" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#CDA373"/><stop offset="1" stop-color="#9F7447"/></linearGradient>' +
      '<linearGradient id="tissue" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBF3"/><stop offset=".6" stop-color="#F8EEDD"/><stop offset="1" stop-color="#EBDDC6"/></linearGradient>' +
      '<linearGradient id="tissueF" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFCF6"/><stop offset=".5" stop-color="#F6EAD7"/><stop offset="1" stop-color="#E6D5BB"/></linearGradient>' +
      '<linearGradient id="fold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6B4A2A" stop-opacity="0"/><stop offset=".5" stop-color="#6B4A2A" stop-opacity=".16"/><stop offset="1" stop-color="#6B4A2A" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="foldHi" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF" stop-opacity="0"/><stop offset=".5" stop-color="#FFFFFF" stop-opacity=".35"/><stop offset="1" stop-color="#FFFFFF" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="silk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#B7CAE0"/><stop offset=".3" stop-color="#8FA8C6"/><stop offset=".65" stop-color="#6E89AB"/><stop offset="1" stop-color="#8AA2C0"/></linearGradient>' +
      '<linearGradient id="silkLoop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#C3D3E6"/><stop offset=".45" stop-color="#8CA5C4"/><stop offset="1" stop-color="#5F7A9C"/></linearGradient>' +
      '<linearGradient id="silkTail" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#6E89AB"/><stop offset=".5" stop-color="#A3B9D4"/><stop offset="1" stop-color="#7590B2"/></linearGradient>' +
      '<linearGradient id="kraftTag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DDBE93"/><stop offset="1" stop-color="#C79F70"/></linearGradient>' +
      '<radialGradient id="domeShadow" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3B2A1A" stop-opacity=".3"/><stop offset="1" stop-color="#3B2A1A" stop-opacity="0"/></radialGradient>' +
      '<filter id="paperGrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="4" stitchTiles="stitch"/><feColorMatrix type="matrix" values="0 0 0 0 .32  0 0 0 0 .24  0 0 0 0 .16  0 0 0 .9 -.25"/></filter>';
  }

  /* Paper outlines (also used to clip the grain). */
  const KRAFT_BACK = "M372,724 L118,338 Q132,282 168,248 Q190,206 222,180 Q262,150 300,142 Q340,120 402,116 Q462,120 504,140 Q548,150 584,178 Q618,206 640,246 Q676,282 690,334 L440,724 Z";
  const TISSUE_BACK = "M378,716 L142,312 Q160,272 190,252 Q206,218 240,204 Q272,176 312,170 Q352,150 404,148 Q452,152 492,168 Q532,176 566,202 Q600,218 618,250 Q648,270 664,308 L432,716 Z";
  const KRAFT_R = "M330,548 C470,500 590,470 664,460 L432,888 L392,882 Z";
  const KRAFT_L = "M146,470 C240,462 350,486 476,536 L420,888 L378,884 Z";
  const TISSUE_L = "M172,486 C258,480 356,504 474,552 L414,882 L384,878 Z";

  const LABEL = "A hand-tied bouquet of parrot tulips and ranunculus with eucalyptus and baby's breath, wrapped in cream tissue and kraft paper, tied with a dusty-blue silk bow and a tag that says ";
  MU.bouquetLabel = (tagText) => LABEL + (tagText || "");

  /* ---------- the bouquet as ordered parts (back to front) ---------- */
  MU.bouquetParts = function (opts) {
    opts = opts || {};
    const nT = Math.max(0, Math.min(TULIP_SLOTS.length, opts.tulips != null ? opts.tulips : 5));
    const nR = Math.max(0, Math.min(RAN_SLOTS.length, opts.ranunculus != null ? opts.ranunculus : 4));
    const tagText = opts.forExport ? "" : MU.esc(opts.tagText || "");
    const parts = [];
    const add = (kind, body, extra) => parts.push(Object.assign({ kind, body }, extra || {}));

    // back papers + soft shadow the flowers cast on them
    add("back",
      '<path d="' + KRAFT_BACK + '" fill="url(#kraftBack)"/>' +
      '<path d="M222,180 L384,712 L300,142 Z M584,178 L424,712 L504,140 Z" fill="url(#fold)"/>' +
      '<path d="M168,248 L380,716 M402,116 L404,716 M640,246 L432,716" stroke="#E3C499" stroke-opacity=".35" stroke-width="2" fill="none"/>' +
      '<path d="' + TISSUE_BACK + '" fill="url(#tissue)" fill-opacity=".9"/>' +
      '<path d="M190,252 Q206,218 240,204 Q272,176 312,170 Q352,150 404,148 Q452,152 492,168 Q532,176 566,202 Q600,218 618,250" stroke="#FFFFFF" stroke-opacity=".85" stroke-width="2" fill="none"/>' +
      '<path d="M240,204 L392,708 M492,168 L418,708" stroke="#D9C6A6" stroke-opacity=".45" stroke-width="1.6" fill="none"/>' +
      '<ellipse cx="405" cy="360" rx="250" ry="190" fill="url(#domeShadow)"/>');
    // static paper grain on the back sheets: sits UNDER the flowers (faded in after the reveal)
    add("grain",
      '<clipPath id="paperClipBack"><path d="' + KRAFT_BACK + '"/></clipPath>' +
      '<rect x="100" y="100" width="610" height="640" filter="url(#paperGrain)" clip-path="url(#paperClipBack)" opacity=".55"/>');

    add("leaves", LEAVES.map((l) => tulipLeaf(...l)).join(""));
    add("filler", EUCALYPTUS.map(([x, y], k) => eucalyptus(x, y, k)).join(""));
    add("filler", BREATH.map(([x, y, s]) => breath(x, y, s)).join(""));

    // flowers, back (higher) to front (lower)
    const flowers = [];
    for (let k = 0; k < nT; k++) flowers.push({ type: "tulip", k, x: TULIP_SLOTS[k][0], y: TULIP_SLOTS[k][1], s: TULIP_SLOTS[k][2], c: TULIP_ORDER[k] });
    for (let k = 0; k < nR; k++) flowers.push({ type: "ran", k, x: RAN_SLOTS[k][0], y: RAN_SLOTS[k][1], R: RAN_SLOTS[k][2], c: RAN_ORDER[k] });
    flowers.sort((a, b) => a.y - b.y);
    flowers.forEach((fl, idx) => {
      if (fl.type === "tulip") {
        const p = stemPath(fl.x, fl.y, idx);
        const ang = (Math.atan2(fl.x - (B[0] + (fl.x - 400) * 0.06), -(fl.y - B[1])) * 180) / Math.PI * 0.55;
        const head = (open) => '<g transform="translate(' + fl.x + " " + fl.y + ") rotate(" + f(ang) + ") scale(" + fl.s + ')">' + tulipHead(fl.c, 100 + idx * 7, open) + "</g>";
        add("stem", stem(fl.x, fl.y, idx, 7.5 * fl.s), { flower: idx, end: p.end });
        add("bud", head(false), { flower: idx });
        add("open", head(true), { flower: idx });
      } else {
        add("ran", stem(fl.x, fl.y + fl.R * 0.6, idx, 5.5) + ranunculus(fl.x, fl.y, fl.R, fl.c, 200 + idx * 11), { flower: idx });
      }
    });

    // front: kraft panels with cream tissue layered over the left one, soft folds
    add("front",
      '<path d="' + KRAFT_R + '" fill="url(#kraftR)"/>' +
      '<path d="M560,520 L436,866 M620,490 L440,876" stroke="#7E5834" stroke-opacity=".22" stroke-width="1.6" fill="none"/>' +
      '<path d="M664,460 L432,888" stroke="#6E4C2C" stroke-opacity=".35" stroke-width="1.6"/>' +
      '<path d="' + KRAFT_L + '" fill="url(#kraftL)"/>' +
      '<path d="M146,470 C240,462 350,486 476,536" stroke="#E9C89C" stroke-width="2" fill="none"/>' +
      '<path d="' + TISSUE_L + '" fill="url(#tissueF)" fill-opacity=".92"/>' +
      '<path d="M172,486 C258,480 356,504 474,552" stroke="#FFFFFF" stroke-width="2.4" fill="none" stroke-opacity=".9"/>' +
      '<path d="M240,496 L392,870 Q300,700 240,496 Z M330,510 L404,876 Q356,720 330,510 Z" fill="url(#fold)"/>' +
      '<path d="M282,500 L398,872 M372,522 L408,874" stroke="url(#foldHi)" stroke-width="5" fill="none"/>' +
      '<path d="M474,552 L414,882" stroke="#C9B394" stroke-opacity=".6" stroke-width="1.4"/>');
    // static paper grain on the front panels: above the paper, below the ribbon and tag
    add("grain",
      '<clipPath id="paperClipFront"><path d="' + KRAFT_R + '"/><path d="' + KRAFT_L + '"/></clipPath>' +
      '<rect x="140" y="450" width="530" height="450" filter="url(#paperGrain)" clip-path="url(#paperClipFront)" opacity=".55"/>');

    // dusty-blue silk ribbon: band, bow with two loops, knot, long trailing ends
    add("ribbon",
      '<path d="M266,694 Q405,722 540,690 L540,716 Q405,748 270,720 Z" fill="url(#silk)"/>' +
      '<path d="M270,698 Q405,726 538,694" stroke="#DCE6F2" stroke-opacity=".6" stroke-width="1.4" fill="none"/>' +
      '<path d="M398,716 C390,760 360,790 370,834 C378,868 350,890 336,918 L352,928 L356,910 C372,884 392,866 386,830 C378,792 408,762 412,722 Z" fill="url(#silkTail)"/>' +
      '<path d="M412,716 C426,762 456,786 450,826 C444,862 470,884 490,910 L476,924 L470,906 C450,882 428,860 434,824 C440,788 414,764 400,722 Z" fill="url(#silkTail)"/>' +
      '<path d="M405,708 C366,650 296,640 290,688 C284,736 366,738 405,712 Z" fill="url(#silkLoop)"/>' +
      '<path d="M405,708 C444,650 514,640 520,688 C526,736 444,738 405,712 Z" fill="url(#silkLoop)"/>' +
      '<path d="M398,706 C370,672 326,664 314,684 M412,706 C440,672 484,664 496,684" stroke="#4E6788" stroke-opacity=".3" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M405,709 C376,676 330,670 326,692 C322,716 372,720 405,711" stroke="#4E6788" stroke-opacity=".45" stroke-width="2" fill="none"/>' +
      '<path d="M405,709 C434,676 480,670 484,692 C488,716 438,720 405,711" stroke="#4E6788" stroke-opacity=".4" stroke-width="2" fill="none"/>' +
      '<path d="M332,676 C352,668 374,674 392,690 M478,676 C458,668 436,674 418,690" stroke="#EEF3F9" stroke-opacity=".7" stroke-width="2.2" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="405" cy="711" rx="13" ry="11" fill="url(#silk)" stroke="#5F7A9C" stroke-width="1"/>' +
      '<path d="M398,706 Q405,702 412,706" stroke="#E6EEF7" stroke-opacity=".8" stroke-width="1.4" fill="none"/>');

    // kraft tag on a jute string
    const hole = rot(-TAG.w / 2 + 20, 0, TAG.angle);
    const hx = TAG.cx + hole[0], hy = TAG.cy + hole[1], hw = TAG.w / 2, hh = TAG.h / 2;
    const string = "M408,716 C420,760 " + f(hx - 30) + "," + f(hy - 14) + " " + f(hx) + "," + f(hy);
    add("tag",
      '<path d="' + string + '" stroke="#A98A5C" stroke-width="2.6" fill="none"/>' +
      '<path d="' + string + '" stroke="#D9C095" stroke-width="2.6" stroke-dasharray="2 3" fill="none"/>' +
      '<g transform="translate(' + TAG.cx + " " + TAG.cy + ") rotate(" + TAG.angle + ')">' +
      '<path d="M' + (-hw + 4) + "," + (-hh * 0.5 + 7) + " L" + (-hw + 26) + "," + (-hh + 7) + " H" + (hw + 4) + " V" + (hh + 7) + " H" + (-hw + 26) + " L" + (-hw + 4) + "," + (hh * 0.5 + 7) + ' Z" fill="#3B2A1A" opacity=".2"/>' +
      '<path d="M' + -hw + "," + -hh * 0.5 + " L" + (-hw + 22) + "," + -hh + " H" + hw + " V" + hh + " H" + (-hw + 22) + " L" + -hw + "," + hh * 0.5 + ' Z" fill="url(#kraftTag)" stroke="#A88052" stroke-width="1.2"/>' +
      '<path d="M' + (-hw + 6) + "," + (hh - 6) + " H" + (hw - 6) + '" stroke="#B8915F" stroke-opacity=".6" stroke-width=".8"/>' +
      '<circle cx="' + (-hw + 20) + '" cy="0" r="8" fill="#E8D4B0" stroke="#A88052" stroke-width="1"/><circle cx="' + (-hw + 20) + '" cy="0" r="3.8" fill="#4A3521"/>' +
      (tagText ? '<text x="' + TAG.textX + '" y="' + f(TAG.fontSize * 0.33) + '" text-anchor="middle" font-family="Caveat, cursive" font-weight="700" font-size="' + TAG.fontSize + '" fill="' + TAG.ink + '">' + tagText + "</text>" : "") +
      "</g>", { origin: [hx, hy] });

    return parts;
  };

  /* One standalone SVG for the PNG export: open tulips only, no classes, inline colours. */
  MU.bouquetSVG = function (opts) {
    opts = opts || {};
    const w = opts.width || 800, h = opts.height || 1000;
    return '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 800 1000"><defs>' + defs() + "</defs>" +
      MU.bouquetParts(opts).filter((p) => p.kind !== "bud").map((p) => "<g>" + p.body + "</g>").join("") + "</svg>";
  };

  /* On the page: each part becomes its own small, cropped SVG layer (built in idle slices),
     so the assembly moves composited layers and nothing repaints mid-animation. */
  MU.mountBouquet = function (box, opts) {
    box.innerHTML = '<svg class="bq-defs" aria-hidden="true" focusable="false"><defs>' + defs() + "</defs></svg>";
    const parts = MU.bouquetParts(opts), layers = [];
    return new Promise((resolve) => {
      const step = () => {
        parts.splice(0, 5).forEach((p) => {
          const el = document.createElementNS("http://www.w3.org/2000/svg", "svg");
          el.setAttribute("viewBox", "0 0 800 1000");
          el.setAttribute("class", "bq-layer b-" + p.kind);
          el.setAttribute("aria-hidden", "true");
          el.innerHTML = "<g>" + p.body + "</g>";
          el._part = p;
          el.style.opacity = "0";
          box.append(el);
          layers.push(el);
        });
        if (parts.length) MU.idle(step); else { crop(layers); resolve(layers); }
      };
      step();
    });
  };

  /* Crop each layer to its content (box must be in the DOM). */
  function crop(layers) {
    layers.forEach((el) => {
      let bb;
      try { bb = el.firstChild.getBBox(); } catch (e) { return; }
      if (!bb || !bb.width) return;
      const pad = 10;
      const x = Math.max(0, bb.x - pad), y = Math.max(0, bb.y - pad);
      const w = Math.min(800 - x, bb.width + pad * 2), h = Math.min(1000 - y, bb.height + pad * 2);
      el.setAttribute("viewBox", [x, y, w, h].map((v) => v.toFixed(1)).join(" "));
      el.style.left = x / 8 + "%"; el.style.top = y / 10 + "%";
      el.style.width = w / 8 + "%"; el.style.height = h / 10 + "%";
      const o = el._part.origin;
      el.style.transformOrigin = o ? ((o[0] - x) / w) * 100 + "% " + ((o[1] - y) / h) * 100 + "%" : "50% 100%";
    });
  }
})();
