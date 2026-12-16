/* Maria, Wrapped: Spotify players.
   Each song gets Spotify's official embed (dark theme, 152 px). Her tap on Spotify's own
   play button is the primary control and works on every device.
   Spotify's iFrame API (https://open.spotify.com/embed/iframe-api/v1) is used on top to:
   - keep only one song playing at a time,
   - pause everything when she scrolls out of the songs chapter,
   - jump to `highlightStart` the first time a full track starts.
   Notes:
   - Spotify plays full tracks only when the listener is logged in to Spotify in that
     browser. Otherwise it plays a 30-second preview; then we never seek.
   - The API itself gives its iframe allow="autoplay; clipboard-write; encrypted-media;
     fullscreen; picture-in-picture". Our fallback iframe sets the same.
   - Players need http(s). Opened from file:// they can't run (we say so on the page). */
(function () {
  "use strict";
  const MU = window.MU;
  const API_SRC = "https://open.spotify.com/embed/iframe-api/v1";
  const ALLOW = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture";
  const A = (MU.audio = { players: [], mode: "idle" });
  const listeners = new Set();
  A.on = (fn) => listeners.add(fn);
  const emit = () => listeners.forEach((fn) => fn(A));

  /* 22-character track ID from a link, URI or bare ID; null for placeholders. */
  A.trackId = function (v) {
    v = String(v || "").trim();
    let m = v.match(/^spotify:track:([A-Za-z0-9]{22})$/) || v.match(/open\.spotify\.com\/(?:intl-[a-z-]+\/)?(?:embed\/)?track\/([A-Za-z0-9]{22})/) || v.match(/^([A-Za-z0-9]{22})$/);
    return m ? m[1] : null;
  };
  A.openUrl = function (song) {
    const id = A.trackId(song.spotify);
    return id ? "https://open.spotify.com/track/" + id : "https://open.spotify.com/search/" + encodeURIComponent(song.title + " " + song.artist);
  };
  A.isFile = location.protocol === "file:";
  // Links-only mode (config `embeds: false`, for hosts that can't show Spotify's player): no players,
  // just a clear "Open in Spotify" link per song.
  A.embeds = !(window.MARIA_CONFIG && window.MARIA_CONFIG.embeds === false);

  /* Load the API once. The ready callback is defined BEFORE the script is added. */
  let apiPromise = null;
  A.loadApi = function () {
    if (apiPromise) return apiPromise;
    apiPromise = new Promise((resolve) => {
      if (A.isFile || !A.embeds) return resolve(null);
      const done = (api) => { clearTimeout(timer); resolve(api); };
      const timer = setTimeout(() => done(null), 12000);
      const prev = window.onSpotifyIframeApiReady;
      window.onSpotifyIframeApiReady = (IFrameAPI) => { if (typeof prev === "function") try { prev(IFrameAPI); } catch (e) { /* ignore */ } done(IFrameAPI); };
      const s = document.createElement("script");
      s.src = API_SRC; s.async = true;
      s.onerror = () => done(null);
      document.head.appendChild(s);
    });
    return apiPromise;
  };

  /* Mount the player for song i into `host` (idempotent). */
  A.mount = function (i, song, host) {
    const id = A.trackId(song.spotify);
    if (!id || !A.embeds || A.players[i]) return;
    const p = (A.players[i] = { i, song, id, host, ctrl: null, playing: false, seeked: false, duration: 0, position: 0, iframe: null });
    const mount = MU.h("div");
    host.append(mount);
    A.loadApi().then((api) => {
      if (api) {
        A.mode = "api";
        // `theme` is not a createController option; the dark theme comes from ?theme=0 on the URL.
        api.createController(mount, { url: "https://open.spotify.com/track/" + id + "?theme=0", width: "100%", height: 152 }, (ctrl) => {
          p.ctrl = ctrl;
          p.iframe = host.querySelector("iframe");
          if (p.iframe && !p.iframe.getAttribute("allow")) p.iframe.setAttribute("allow", ALLOW);
          if (p.iframe) p.iframe.title = "Spotify player: " + song.title + " by " + song.artist;
          ctrl.addListener("playback_update", (e) => onUpdate(p, (e && e.data) || {}));
        });
      } else {
        // Fallback: Spotify's standard embed (still fully playable by tapping it).
        A.mode = "embed";
        const f = MU.h("iframe", {
          src: "https://open.spotify.com/embed/track/" + id + "?utm_source=generator&theme=0",
          title: "Spotify player: " + song.title + " by " + song.artist,
          width: "100%", height: "152", loading: "lazy", allow: ALLOW, allowfullscreen: true
        });
        f.style.border = "0";
        mount.replaceWith(f);
        p.iframe = f;
      }
      emit();
    });
  };

  function onUpdate(p, d) {
    const wasPlaying = p.playing;
    p.playing = d.isPaused === false;
    p.duration = d.duration || p.duration;
    p.position = d.position || 0;
    if (p.playing && !wasPlaying) {
      // Only one song at a time.
      A.players.forEach((o) => { if (o && o !== p && o.playing && o.ctrl) { o.ctrl.pause(); o.playing = false; } });
      if (MU.clips) MU.clips.pauseAll();
    }
    // Highlight: on the first real start of a FULL track (previews are 30 s), jump once.
    const hs = Number(p.song.highlightStart) || 0;
    if (p.playing && !p.seeked && !d.isBuffering && p.duration) {
      p.seeked = true;
      if (hs > 0 && p.duration > 30000 && hs * 1000 < p.duration - 2000) p.ctrl.seek(Math.round(hs));
    }
    emit();
  }

  A.isPlaying = (i) => !!(A.players[i] && A.players[i].playing);
  A.toggle = function (i) {
    const p = A.players[i];
    if (!p || !p.ctrl) return false;
    p.ctrl.togglePlay();
    return true;
  };
  A.pauseAll = function (except) {
    A.players.forEach((p) => {
      if (!p || p.i === except) return;
      if (p.ctrl && p.playing) { p.ctrl.pause(); p.playing = false; }
      // Fallback embeds can't be paused by script: reload the one she interacted with.
      if (!p.ctrl && p.iframe && p.touched) { p.iframe.src = p.iframe.src; p.touched = false; }
    });
    emit();
  };
  // Tapping into a cross-origin iframe blurs the window: remember which fallback player was used.
  addEventListener("blur", () => setTimeout(() => {
    A.players.forEach((p) => { if (p && p.iframe && document.activeElement === p.iframe) p.touched = true; });
  }, 0));
})();
