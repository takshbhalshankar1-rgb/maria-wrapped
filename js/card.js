/* Maria, Wrapped: the birthday card that peeks out from behind the bouquet.
   Tap: it slides out and opens with a real 3D fold (top hinge on phones, left hinge on wide
   screens). Tap again to close. When open, the card itself has transform: none and the
   message page is never transformed, so the text is razor-sharp. No will-change is used. */
(function () {
  "use strict";
  const MU = window.MU;

  /* Warm off-white paper with a deckled (slightly torn) edge. */
  function paper(seed) {
    const r = MU.rng(seed), W = 400, H = 280, pts = [];
    const edge = (x0, y0, x1, y1, n) => { for (let i = 0; i < n; i++) { const t = i / n; pts.push([x0 + (x1 - x0) * t + (y0 === y1 ? 0 : (r() - 0.5) * 2.4), y0 + (y1 - y0) * t + (x0 === x1 ? 0 : (r() - 0.5) * 2.4)]); } };
    edge(3, 3, W - 3, 3, 60); edge(W - 3, 3, W - 3, H - 3, 42); edge(W - 3, H - 3, 3, H - 3, 60); edge(3, H - 3, 3, 3, 42);
    const d = "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join(" L") + "Z";
    return '<svg class="bcard__paper" viewBox="0 0 400 280" preserveAspectRatio="none" aria-hidden="true"><defs>' +
      '<linearGradient id="cardPaper' + seed + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFBF3"/><stop offset=".6" stop-color="#FAF3E6"/><stop offset="1" stop-color="#F1E6D2"/></linearGradient></defs>' +
      '<path d="' + d + '" fill="url(#cardPaper' + seed + ')" stroke="#E2D3BA" stroke-width="1" vector-effect="non-scaling-stroke"/></svg>';
  }

  /* Fine line-art: a Dutch bike with tulips in the front basket, wind lines behind it. */
  const BIKE =
    '<svg class="bcard__bike" viewBox="0 0 320 180" aria-hidden="true" fill="none" stroke="#2B3550" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' +
    // wind
    '<path d="M8 74 C30 70 44 78 66 72 M2 98 C26 94 40 102 60 96 M14 122 C32 118 44 124 58 120" stroke-opacity=".55" stroke-dasharray="1 0"/>' +
    '<path d="M22 60 C34 58 40 62 50 58" stroke-opacity=".35"/>' +
    // wheels + spokes
    '<circle cx="104" cy="132" r="40"/><circle cx="104" cy="132" r="36" stroke-opacity=".35"/><circle cx="104" cy="132" r="3"/>' +
    '<circle cx="248" cy="132" r="40"/><circle cx="248" cy="132" r="36" stroke-opacity=".35"/><circle cx="248" cy="132" r="3"/>' +
    '<g stroke-opacity=".28" stroke-width="1">' +
    [0, 30, 60, 90, 120, 150].map((a) => { const r = (a * Math.PI) / 180, dx = Math.cos(r) * 36, dy = Math.sin(r) * 36; return '<path d="M' + (104 - dx).toFixed(1) + " " + (132 - dy).toFixed(1) + " L" + (104 + dx).toFixed(1) + " " + (132 + dy).toFixed(1) + '"/><path d="M' + (248 - dx).toFixed(1) + " " + (132 - dy).toFixed(1) + " L" + (248 + dx).toFixed(1) + " " + (132 + dy).toFixed(1) + '"/>'; }).join("") +
    "</g>" +
    // step-through frame (omafiets), chain stays, seat, handlebar
    '<path d="M104 132 L150 132 L132 84 M150 132 C170 112 196 98 222 80 M132 84 L104 132 M150 132 L230 92 L248 132 M222 80 L230 92"/>' +
    '<path d="M126 84 L140 84 M121 78 C126 74 140 74 146 78 C140 82 128 82 121 78 Z"/>' +
    '<path d="M222 80 L216 62 M206 60 C214 58 222 58 230 62 C236 64 238 70 234 74"/>' +
    '<path d="M150 132 m-7 0 a7 7 0 1 0 14 0 a7 7 0 1 0 -14 0"/><path d="M104 132 C120 128 136 130 150 132" stroke-opacity=".5"/>' +
    // front basket with tulips
    '<path d="M232 70 L286 70 L280 98 L238 98 Z"/><path d="M236 80 L284 80 M238 89 L282 89 M248 70 L246 98 M260 70 L260 98 M272 70 L274 98" stroke-opacity=".5" stroke-width="1.1"/>' +
    '<path d="M246 70 C246 56 248 46 252 38 M260 70 C260 54 262 44 264 32 M272 70 C274 58 276 50 282 42"/>' +
    '<path d="M246 40 C244 32 248 26 252 24 C256 26 260 32 258 40 C255 44 249 44 246 40 Z" fill="#F7B26C" fill-opacity=".55"/>' +
    '<path d="M258 34 C256 26 260 20 264 18 C268 20 272 26 270 34 C267 38 261 38 258 34 Z" fill="#F8BE98" fill-opacity=".6"/>' +
    '<path d="M276 44 C274 36 278 30 282 28 C286 30 290 36 288 44 C285 48 279 48 276 44 Z" fill="#F6EBD8" fill-opacity=".9"/>' +
    '<path d="M250 56 C244 52 240 54 238 58 M268 50 C274 46 278 48 280 52" stroke="#5E8A66"/>' +
    "</svg>";

  /* A tiny postage stamp with a tulip. */
  const STAMP =
    '<svg class="bcard__stamp" viewBox="0 0 46 56" aria-hidden="true">' +
    '<rect x="1" y="1" width="44" height="54" fill="#FFFDF8" stroke="#C9B9A0" stroke-width=".8" stroke-dasharray="2 2.2"/>' +
    '<rect x="5" y="5" width="36" height="46" fill="#EAF0F8" stroke="#1F3FD6" stroke-opacity=".5" stroke-width=".8"/>' +
    '<path d="M23 44 C23 36 23 30 23 26" stroke="#5E8A66" stroke-width="1.4" fill="none"/>' +
    '<path d="M23 40 C18 36 16 32 17 30 C20 32 22 35 23 38" fill="#7FA36E"/>' +
    '<path d="M16 20 C15 13 18 9 20 8 L23 12 L26 8 C28 9 31 13 30 20 C28 25 18 25 16 20 Z" fill="#FA9C52"/>' +
    '<path d="M20 8 L23 12 L26 8" stroke="#FFD3A6" stroke-width=".8" fill="none"/>' +
    '<text x="23" y="49.5" text-anchor="middle" font-family="Inter, sans-serif" font-size="4.6" font-weight="700" fill="#1F3FD6">NL</text></svg>';

  MU.buildCard = function () {
    const c = MU.cfg.card;
    const card = MU.h("div", { class: "bcard is-waiting", role: "button", tabindex: "0", "aria-expanded": "false", "aria-label": c.openLabel });
    const shadow = MU.h("div", { class: "bcard__shadow", "aria-hidden": "true" });
    const inside = MU.h("div", { class: "bcard__inside" });
    inside.innerHTML = paper(11);
    const msg = MU.h("div", { class: "bcard__msg" });
    msg.append(MU.h("p", { class: "bcard__text", text: c.message }), MU.h("p", { class: "bcard__sig", text: c.signature }));
    inside.insertAdjacentHTML("beforeend", STAMP);
    inside.append(msg);

    const cover = MU.h("div", { class: "bcard__cover" });
    const front = MU.h("div", { class: "bcard__face bcard__face--front" });
    front.innerHTML = paper(23) + BIKE;
    front.append(MU.h("p", { class: "bcard__title", text: c.front }));
    const back = MU.h("div", { class: "bcard__face bcard__face--back", "aria-hidden": "true" });
    back.innerHTML = paper(37) + '<svg class="bcard__doodle" viewBox="0 0 120 60" aria-hidden="true" fill="none" stroke="#2B3550" stroke-opacity=".55" stroke-width="1.3" stroke-linecap="round"><path d="M14 40 C30 30 42 46 58 36 C74 26 86 42 106 30"/><path d="M60 34 C60 26 60 20 60 16 M54 14 C53 8 56 5 58 4 L60 7 L62 4 C64 5 67 8 66 14 C64 18 56 18 54 14 Z"/></svg>';
    cover.append(front, back);
    card.append(shadow, inside, cover);

    let open = false, timer = null, hintTimer = null, opened = false;
    // Hidden while the bouquet assembles; slides in once it's complete, then glows and nudges until first opened.
    const arrive = () => {
      if (!card.classList.contains("is-waiting")) return;
      card.classList.remove("is-waiting");
      if (!opened) hintTimer = setTimeout(() => { if (!opened) card.classList.add("is-hinting"); }, 900);
    };
    document.addEventListener("bouquet:revealed", arrive, { once: true });
    const set = (v) => {
      open = v;
      clearTimeout(timer);
      if (v) { opened = true; clearTimeout(hintTimer); card.classList.remove("is-hinting", "is-waiting"); }
      card.classList.toggle("is-closing", !v);
      if (card.parentNode) card.parentNode.classList.toggle("has-open-card", v);   // phones: make room below
      if (v) {
        card.classList.add("is-front");          // in front of the bouquet while it slides out
        card.classList.add("is-open");
        const wrap = card.parentNode;
        if (wrap && wrap.scrollIntoView) wrap.scrollIntoView({ block: "center", behavior: MU.rm ? "auto" : "smooth" });
      } else {
        card.classList.remove("is-open");
        timer = setTimeout(() => card.classList.remove("is-front"), 1500);   // tuck it back behind after it slides home
      }
      card.setAttribute("aria-expanded", v ? "true" : "false");
      card.setAttribute("aria-label", v ? c.closeLabel : c.openLabel);
      card.dispatchEvent(new CustomEvent("card:change", { detail: v }));
    };
    card.addEventListener("click", () => set(!open));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); set(!open); }
      if (e.key === "Escape" && open) set(false);
    });
    MU.card = { el: card, toggle: () => set(!open), isOpen: () => open };
    return card;
  };
})();
