/* Maria, Wrapped: boot. */
(function () {
  "use strict";
  const MU = window.MU;
  const cfg = MU.cfg;
  const root = document.documentElement;

  // Fixed colours from config.js
  Object.keys(cfg.palette || {}).forEach((k) => root.style.setProperty("--" + k, cfg.palette[k]));
  if (cfg.siteTitle) document.title = cfg.siteTitle;
  /* The lock screen needs nothing heavy. Animation libraries load (and the story builds)
     as soon as she starts typing the code, or after a few quiet seconds. */
  const loadScript = (src) => new Promise((res) => { const sc = document.createElement("script"); sc.src = src; sc.onload = res; sc.onerror = res; document.head.appendChild(sc); });
  let gsapLoading = null;
  MU.ensureGsap = () => gsapLoading || (gsapLoading = loadScript("js/vendor/gsap.min.js").then(() => loadScript("js/vendor/ScrollTrigger.min.js")).then(() => {
    if (window.gsap && window.ScrollTrigger) {
      gsap.registerPlugin(ScrollTrigger);
      ScrollTrigger.config({ ignoreMobileResize: true });
    }
  }));

  const story = MU.qs("#story");
  let storyBuilt = null;
  const prepare = () => storyBuilt || (storyBuilt = MU.ensureGsap().then(() => MU.buildStory()));
  ["keydown", "pointerdown"].forEach((t) => addEventListener(t, prepare, { once: true, passive: true }));
  addEventListener("load", () => setTimeout(prepare, 5000));

  let started = false;
  async function start() {
    if (started) return;
    started = true;
    prepare();
    await gsapLoading;
    MU.storyFinish && MU.storyFinish();
    await storyBuilt;
    root.classList.remove("is-locked");
    story.removeAttribute("inert");
    story.removeAttribute("aria-hidden");
    MU.qs(".progress").hidden = false;
    window.scrollTo(0, 0);
    MU.preload(MU.qs("#ch-songs"));
    MU.initScroll();
    MU.playIntro();
  }

  root.classList.remove("is-booting");

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";

  if (MU.chapterOn("lock") && cfg.lock && cfg.lock.codeHash) {
    root.classList.add("is-locked");
    story.setAttribute("inert", "");
    story.setAttribute("aria-hidden", "true");
    MU.initLock(start);
  } else {
    MU.qs("#lock").remove();
    start();
  }


  // Console helper for changing the code: MU.hash("1234")
  console.info("[Maria, Wrapped] To change the code: MU.hash(\"1234\") and paste the result into config.js.");
})();
