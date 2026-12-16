/* =============================================================================
   MARIA, WRAPPED: config.js
   -----------------------------------------------------------------------------
   Everything you might want to change lives in this one file.
   You never need to touch /js or /css.

   Small conventions used below:
   - Text written as { nl: "...", en: "..." } shows the Dutch line big and the
     English translation small underneath. Leave en: "" to hide the translation.
   - Words in {curly braces} are filled in automatically (numbers, names...).
     Keep the braces exactly as they are.
   - Every number on the stats screens is CALCULATED from the songs and films
     below. Change the data and the stats update themselves.
   ========================================================================== */

window.MARIA_CONFIG = {

  /* ---------------------------------------------------------------------------
     BASICS
     ------------------------------------------------------------------------ */
  siteTitle: "Maria's, Wrapped",
  embeds: true,   // false = links-only mode: songs and clips open in Spotify/YouTube instead of playing in the page
  name: "Maria",                 // used in the calendar and on the bouquet tag

  /* ---------------------------------------------------------------------------
     CHAPTERS: set any to false to skip it entirely.
     ------------------------------------------------------------------------ */
  chapters: {
    lock: true,       // 0. "Is this it?" code screen
    intro: true,      // 1. Hoera, je bent jarig!
    songs: true,      // 2. Top 5 songs
    stats: true,      // 3. Taste stats (needs songs: true)
    films: true,      // 4. Top 4 films + film stats
    game: true,       // 5. Strokes or Niet Strokes?
    calendar: true,   // 6. Toilet calendar countdown
    finale: true      // 7. Bouquet + birthday card
  },

  /* ---------------------------------------------------------------------------
     LOCK SCREEN
     The code is stored as a SHA-256 hash, not as plain text.
     The current hash is for 1712.
     To change the code, open the site, open the browser console and type:
         MU.hash("1234")
     then paste the result below. (Or in a terminal: printf 1234 | shasum -a 256)
     Note: this is a gift-wrap, not real security. A 4-digit code can be guessed.
     ------------------------------------------------------------------------ */
  lock: {
    codeHash: "1c918023d679a37e1f3338c9029fe54730b3338643dea17773a25e4c67956699",
    codeLength: 4,
    title: "Is this it?",
    subtitle: { nl: "Voer de code in", en: "enter the code" },
    // Shown one after another on each wrong attempt, then loops.
    wrongMessages: [
      { nl: "Nee hoor.", en: "" },
      { nl: "Bijna.", en: "almost" },
      { nl: "Probeer het nog eens.", en: "try again" },
      { nl: "", en: "That's not it. Is this it? Also no." }
    ]
  },

  /* ---------------------------------------------------------------------------
     BIRTHDAY + COUNTDOWN
     The countdown uses the calendar date in this time zone, so daylight
     saving time never shifts it. On the birthday itself it says VANDAAG!,
     and from the next day it counts to the following year.
     Tip: add ?now=2026-12-17T09:00 to the address to preview any moment.
     ------------------------------------------------------------------------ */
  birthday: {
    month: 12,                     // December
    day: 17,
    timeZone: "Europe/Amsterdam"   // any IANA zone, e.g. "Europe/London"
  },

  /* ---------------------------------------------------------------------------
     COLOURS (the fixed ones; song screens sample colours from the covers)
     ------------------------------------------------------------------------ */
  palette: {
    delft:   "#1F3FD6",   // Delft blue: lock screen
    night:   "#0A0F33",   // deep night blue: films, finale, dark text
    oranje:  "#FF5A1F",   // Dutch orange: game
    tulip:   "#F23A5E",   // tulip red-pink
    kaas:    "#FFC83D",   // cheese yellow
    tile:    "#EEF2F4",   // toilet-wall tile white
    paper:   "#FFFDF8",   // calendar paper
    ink:     "#0A0F33"    // dark text colour
  },

  /* ---------------------------------------------------------------------------
     1. INTRO
     ------------------------------------------------------------------------ */
  intro: {
    first:  { nl: "Hoera, je bent jarig!", en: "Hooray, it's your birthday!" },
    second: "Maria's, Wrapped.",
    line: "A year-in-review, except the year is you and the review is very positive.",
    scrollHint: "Scroll, swipe or use the arrow keys"
  },

  /* ---------------------------------------------------------------------------
     2. TOP 5 SONGS (keep #1 first; the site counts down from #5 to #1)
     - cover:          path to the image (square, ideally 1200 px or larger)
     - spotify:        paste the track link from Spotify (Share > Copy Song Link),
                       e.g. "https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=..."
                       The 22-character track ID is read from it; "?si=" is ignored.
                       While it still says PASTE_SPOTIFY_LINK, the player is hidden
                       and "Open in Spotify" searches Spotify for the song instead.
     - highlightStart: where the highlight starts, in SECONDS (e.g. 95 = 1:35)
     - trackNumber / albumTracks: position on the album. Used for the
       "opens an album / closes one" stat.
     - fallbackColor:  used if the cover image is missing, and as the accent
                       colour when a cover is very muted (e.g. black and white).
     Audio notes:
     - Each song shows Spotify's own player. Its play button always works.
     - Only one song plays at a time, and music pauses when she scrolls on.
     - Spotify plays the full track only if Maria is logged in to Spotify in
       that browser. Otherwise it plays a 30-second preview, and the highlight
       time is skipped (the preview picks its own 30 seconds).
     - Open the site through a web address (http/https). Spotify players don't
       run from a file opened straight from your computer.
     ------------------------------------------------------------------------ */
  songs: {
    heading: "Your year in sound",
    sub: "Your top 5, counted down. Press play on the good ones. They're all good ones.",
    openLabel: "Open in Spotify ↗",
    listenLabel: "Play it on Spotify ↗",   // used when the site runs in links-only mode (embeds: false)
    fileWarning: "Spotify players only work when the site is opened through a web address, not from a file.",
    items: [
      {
        title: "Is This It",
        artist: "The Strokes",
        album: "Is This It",
        year: 2001,
        trackNumber: 1, albumTracks: 11,
        cover: "assets/songs/01-is-this-it.jpg",
        spotify: "https://open.spotify.com/track/0jBE7Fn78EAvmIs3dCd6GO",
        highlightStart: 0,
        fallbackColor: "#C0392B"
      },
      {
        title: "Stop Whispering",
        artist: "Radiohead",
        album: "Pablo Honey",
        year: 1993,
        trackNumber: 4, albumTracks: 12,
        cover: "assets/songs/02-stop-whispering.jpg",
        spotify: "https://open.spotify.com/track/3CbAW3GjkBKfErt4LLbSzr",
        highlightStart: 0,
        fallbackColor: "#3E7CB1"
      },
      {
        title: "Ode to the Mets",
        artist: "The Strokes",
        album: "The New Abnormal",
        year: 2020,
        trackNumber: 9, albumTracks: 9,
        cover: "assets/songs/03-ode-to-the-mets.jpg",
        spotify: "https://open.spotify.com/track/1BLOVHYYlH4JUHQGcpt75R",
        highlightStart: 0,
        fallbackColor: "#E0452B"
      },
      {
        title: "Call It Fate, Call It Karma",
        artist: "The Strokes",
        album: "Comedown Machine",
        year: 2013,
        trackNumber: 11, albumTracks: 11,
        cover: "assets/songs/04-call-it-fate-call-it-karma.jpg",
        spotify: "https://open.spotify.com/track/3Y4rUyw7XBCK6hGHCOt6rp",
        highlightStart: 0,
        fallbackColor: "#B3122E"
      },
      {
        title: "I Want You (She's So Heavy)",
        version: "Remastered 2009",
        artist: "The Beatles",
        album: "Abbey Road",
        year: 1969,
        trackNumber: 6, albumTracks: 17,
        cover: "assets/songs/05-i-want-you-shes-so-heavy.jpg",
        spotify: "https://open.spotify.com/track/3Z25k4ZF6QENy2d9YatsM5",
        highlightStart: 0,
        fallbackColor: "#2D6AA6"
      }
    ]
  },

  /* ---------------------------------------------------------------------------
     3. TASTE STATS (all numbers are computed; only the words live here)
     ------------------------------------------------------------------------ */
  stats: {
    heading: "The numbers",
    sub: "All computed. None rounded up to be nice.",
    topArtist: {
      line: "of your top {total} is {artist}.",
      joke: "Julian Casablancas should be paying you."
    },
    span: {
      unit: "years",
      line: "Your songs span {from} to {to}."
    },
    bookends: {
      openerOne: "Your {ranks} opens an album.",
      openerMany: "Your {ranks} open albums.",
      closerOne: "Your {ranks} closes one.",
      closerMany: "Your {ranks} each close one.",
      joke: "Very cinematic of you.",
      trackOf: "track {n} of {total}"
    },
    personality: {
      label: "Listening personality",
      text: "Early-2000s New York, but make it timeless."
    }
  },

  /* ---------------------------------------------------------------------------
     4. TOP 4 FILMS
     - shortTitle: used in the "... alone is a third of that" joke
     - bestPicture: true if it won the Academy Award for Best Picture
     - clip.url:    a YouTube link to the scene. Any format works
                    (youtube.com/watch?v=..., youtu.be/..., /shorts/...).
                    Add &t=95 or ?start=95 to start at 1:35.
                    While it says PASTE_YOUTUBE_LINK, the clip panel shows the
                    poster and links to a YouTube search for the scene instead.
     - clip.scene:  what the scene is (also used for that search)
     - clip.line:   one short deadpan line shown under the clip
     ------------------------------------------------------------------------ */
  films: {
    heading: "Now showing",
    sub: "Four tickets. Drag across the dotted line to tear each one, then scroll down for the scene.",
    watchHint: "watch the scene",
    playClip: "Play the scene",
    youtubeLabel: "YouTube ↗",
    watchOnYoutube: "Watch on YouTube ↗",
    noClip: "This one plays best on YouTube.",   // shown when a clip link is still a placeholder
    tearHint: { nl: "Scheur hier", en: "drag to tear" },
    ticketLabel: { nl: "Toegangsbewijs", en: "" },
    directorLabel: "Regie",     // Dutch for "directed by"
    hallLabel: "Zaal",          // Dutch for "screen / hall"
    items: [
      { title: "Juno", shortTitle: "Juno", year: 2007, director: "Jason Reitman", runtime: 96,
        poster: "assets/films/01-juno.jpg", bestPicture: false,
        clip: { url: "https://www.youtube.com/watch?v=WLDTT9KaSTo", scene: "convenience store pregnancy test Rollo homeskillet",
                line: "A pregnancy test, a convenience store, and a cashier with notes." } },
      { title: "The Godfather Part II", shortTitle: "Godfather II", year: 1974, director: "Francis Ford Coppola", runtime: 202,
        poster: "assets/films/02-the-godfather-part-ii.jpg", bestPicture: true,
        clip: { url: "https://www.youtube.com/watch?v=CyFxxiKlGlA", scene: "New Year's Eve Havana I know it was you Fredo",
                line: "New Year's Eve in Havana. Worst party of the decade, best scene." } },
      { title: "After Hours", shortTitle: "After Hours", year: 1985, director: "Martin Scorsese", runtime: 97,
        poster: "assets/films/03-after-hours.jpg", bestPicture: false,
        clip: { url: "PASTE_YOUTUBE_LINK", scene: "Kiki throws the keys to Paul",
                line: "Some people buzz you in. Kiki throws the keys. The camera falls with them." } },
      { title: "The Sound of Music", shortTitle: "The Sound of Music", year: 1965, director: "Robert Wise", runtime: 174,
        poster: "assets/films/04-the-sound-of-music.jpg", bestPicture: true,
        clip: { url: "https://www.youtube.com/watch?v=I1zYxEtPcJ0", scene: "opening hilltop scene The hills are alive",
                line: "One woman, one hill, zero regard for the schedule." } }
    ],
    stats: {
      runtimeLine: "of cinema in total ({minutes} min).",
      longestJoke: "{film} alone is {fraction} of that.",
      fractionWords: { 2: "half", 3: "a third", 4: "a quarter", 5: "a fifth" },
      bestPicture: {
        all: "All your top films won Best Picture.",
        half: "Half your top films won Best Picture.",
        none: "None of your top films won Best Picture.",
        some: "{count} of your top {total} films won Best Picture.",
        halfJoke: "The other half is cooler.",
        allJoke: "Conventional, but correct.",
        noneJoke: "The Academy was wrong, as usual.",
        someJoke: "The rest were robbed."
      },
      spanLine: "Your films span {from} to {to}."
    }
  },

  /* ---------------------------------------------------------------------------
     5. MINI-GAME: Strokes or Niet Strokes?
     Each round mixes {realPerRound} real titles and {fakePerRound} fake ones.
     ------------------------------------------------------------------------ */
  game: {
    heading: "Strokes or Niet Strokes?",
    sub: "Ten song titles. Some are real Strokes songs. Some were invented for this website.",
    realPerRound: 6,
    fakePerRound: 4,
    real: ["Reptilia", "Last Nite", "Hard to Explain", "12:51", "Juicebox",
           "You Only Live Once", "Machu Picchu", "The Adults Are Talking",
           "Bad Decisions", "Brooklyn Bridge to Chorus"],
    fake: ["Velvet Parking Lot", "Neon Laundromat", "Subway Etiquette",
           "Polaroid Static", "Elevator Small Talk", "Mezzanine Kids"],
    buttonReal: "Strokes",
    buttonFake: "Niet Strokes",
    feedback: {
      rightReal: "Klopt. That one is real.",
      rightFake: "Klopt. Entirely made up.",
      wrongReal: "That one is real. Somewhere, a bass player sighs.",
      wrongFake: "Not a Strokes song. Not yet, anyway."
    },
    scoreLabel: "{score}/{total}",
    // Highest "min" that the score reaches wins.
    verdicts: [
      { min: 10, text: "Certified." },
      { min: 8,  text: "Basically in the band." },
      { min: 5,  text: "Respectable. Mostly." },
      { min: 0,  text: "Suspicious." }
    ],
    again: "Speel opnieuw"   // play again
  },

  /* ---------------------------------------------------------------------------
     6. TOILET CALENDAR
     Placeholders: {n} = nights (sleeps) left, {trips} = n × 7.
     "one" / "enOne" are used when n is 1, "other" / "en" for everything else.
     ------------------------------------------------------------------------ */
  calendar: {
    heading: { nl: "De verjaardagskalender", en: "It hangs in the toilet. As is tradition." },
    units: { days: "dagen", hours: "uur", minutes: "min", seconds: "sec" },
    lines: [
      { one: "Nog {n} nachtje slapen.", other: "Nog {n} nachtjes slapen.", enOne: "{n} more sleep", en: "{n} more sleeps" },
      { text: "The toilet calendar has been staring at your name all year. Weird, but loyal." },
      { one: "Estimated bathroom trips until your birthday: ~{trips}. Science.",
        other: "Estimated bathroom trips until your birthday: ~{trips}. Science." },
      { text: "Every Dutch person reads this calendar sitting down. Respect the tradition." }
    ],
    birthday: {
      big: "VANDAAG! 🎉",
      line: { nl: "Het is je verjaardag", en: "it's your birthday" },
      lines: [
        { text: "The toilet calendar has been staring at your name all year. Today it finally makes sense." },
        { text: "Every Dutch person reads this calendar sitting down. Respect the tradition." }
      ]
    },
    secondsPerLine: 6
  },

  /* ---------------------------------------------------------------------------
     7. FINALE: the bouquet
     ------------------------------------------------------------------------ */
  finale: {
    tag: "voor Maria",
    // {tulips} = number of songs, {ranunculus} = number of films (computed)
    legend: "{tulips} tulips: one for each song. {ranunculus} ranunculus: one for each film.",
    caption: "It's a digital bouquet. You don't have to worry about watering it.",
    captionNl: "Geen water nodig.",
    saveButton: "Bewaar je boeket",      // save your bouquet
    saving: "Even geduld…",              // one moment…
    ready: "Klaar. Tap the button again to save it.",
    saved: "Opgeslagen",                 // saved
    savedIos: "In the menu, tap “Save Image” to put it in Photos.",
    savedAndroid: "It's in your Gallery or Google Photos, in the Downloads folder.",
    savedDesktop: "It's in your Downloads folder.",
    showImage: "Doesn't save? Show the image",
    longPress: "Long-press to save",
    longPressIos: "Press and hold the bouquet, then tap “Save to Photos”.",
    longPressAndroid: "Press and hold the bouquet, then tap “Download image”.",
    rightClick: "Right-click the image to save it.",
    openInChrome: "Open in Chrome to save it",
    openInSafari: "Still won't save? Tap the ••• menu and choose “Open in browser”, then tap the button again.",
    close: "Sluiten",                    // close
    exportFileName: "voor-maria-bouquet.png",
    petals: 100,          // petal rain (about 60 are used on slower phones)
    petalSeconds: 8       // how long new petals keep falling
  },

  /* ---------------------------------------------------------------------------
     BIRTHDAY CARD (peeks out from behind the bouquet; tap to open)
     ------------------------------------------------------------------------ */
  card: {
    front: "Gefeliciteerd, Maria",
    hint: "There's a card. Tap it.",
    hintClose: "Close the card",
    message: "My birthday wish for you is a whole year with the wind at your back. I hear that's a pretty big deal on a Dutch bike, and if there's ever a headwind, I wish it's a small one, I hope you have a good one. You deserve it!",
    signature: "— Taksh",
    openLabel: "Open the birthday card",
    closeLabel: "Close the birthday card"
  }
};
