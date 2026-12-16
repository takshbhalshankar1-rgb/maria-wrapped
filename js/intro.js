/* Maria, Wrapped: 1. Intro (kinetic type) */
(function () {
  "use strict";
  const MU = window.MU;
  let first, second, en, line, hint, typeBox, chars1, chars2, played = false;

  MU.buildIntro = function () {
    const c = MU.cfg.intro;
    const p = MU.cfg.palette;
    const sec = MU.h("section", { class: "chapter intro", id: "ch-intro", "data-chapter": "intro", "aria-label": c.second });
    const stage = MU.h("div", { class: "stage" });
    // depth blobs (pure CSS circles), move at different speeds while scrolling
    [[p.tulip, "-22vmax", "auto", "auto", "-16vmax", "44vmax", 0.6], [p.oranje, "auto", "-20vmax", "-16vmax", "auto", "52vmax", 1.2], [p.delft, "22%", "-4vmax", "auto", "auto", "11vmax", 2]]
      .forEach(([col, top, right, bottom, left, size, depth]) => {
        sec.append(MU.h("i", { class: "intro__blob", "data-depth": depth, "aria-hidden": "true", style: "background:" + col + ";width:" + size + ";height:" + size + ";top:" + top + ";right:" + right + ";bottom:" + bottom + ";left:" + left }));
      });
    typeBox = MU.h("div", { class: "intro__type display" });
    first = MU.h("p", { class: "intro__phrase intro__phrase--first", lang: "nl" });
    second = MU.h("h2", { class: "intro__phrase intro__phrase--second" });
    en = MU.h("span", { class: "intro__en", text: c.first.en || "" });
    chars1 = MU.split(first, c.first.nl || c.first);
    chars2 = MU.split(second, c.second);
    first.append(en);
    typeBox.append(first, second);
    line = MU.h("p", { class: "intro__line", text: c.line });
    hint = MU.h("p", { class: "intro__hint", html: MU.icon("down") + "<span>" + MU.esc(c.scrollHint) + "</span>" });
    const push = MU.h("div", { "data-push": "" }, [typeBox, line, hint]);
    stage.append(push);
    sec.append(stage);
    if (window.gsap) gsap.set([...chars1, ...chars2, en, line, hint], { opacity: 0 });
    return sec;
  };

  /* Both phrases share one box: size it to the taller of the two. */
  MU.sizeIntro = function () {
    if (!typeBox) return;
    typeBox.style.height = Math.ceil(Math.max(first.offsetHeight + (en.offsetHeight || 0) + 8, second.offsetHeight)) + "px";
  };

  MU.playIntro = function () {
    if (played || !typeBox) return;
    played = true;
    MU.sizeIntro();
    if (!window.gsap) return;
    if (MU.rm) {
      // Calm version: a simple cross-fade.
      gsap.timeline()
        .to([...chars1, en], { opacity: 1, duration: 0.6 })
        .to([...chars1, en], { opacity: 0, duration: 0.5 }, "+=1.6")
        .to(chars2, { opacity: 1, duration: 0.6 })
        .to([line, hint], { opacity: 1, duration: 0.6 });
      return;
    }
    const tl = gsap.timeline({ delay: 0.15 });
    tl.add(MU.assemble(chars1, { spread: 260, stagger: 0.03, duration: 1.2, seed: 3 }))
      .fromTo(en, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5 }, "-=0.5")
      .add(MU.scatter(chars1, { duration: 0.75 }), "+=1.5")
      .to(en, { opacity: 0, duration: 0.3 }, "<")
      .add(MU.assemble(chars2, { spread: 320, stagger: 0.035, duration: 1.25, from: "edges", seed: 9 }), "-=0.25")
      .fromTo(line, { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" }, "-=0.4")
      .fromTo(hint, { opacity: 0 }, { opacity: 1, duration: 0.6 }, "+=0.2");
  };
})();
