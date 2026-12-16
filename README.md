# Maria's, Wrapped

A private, scroll-driven birthday site. Plain static files, no build step.
Everything you can change (text, jokes, songs, films, code, birthday, colours,
chapter on/off switches, the card message) is in **`config.js`**. You never need to
touch `/js` or `/css`.

```
index.html      the page
config.js       ← edit this
css/            styles
js/             scripts (GSAP + ScrollTrigger in js/vendor)
fonts/          self-hosted Inter, Space Grotesk, Caveat (woff2)
assets/songs/   album covers
assets/films/   film posters
robots.txt      blocks all crawlers
_headers        Netlify: noindex header + caching
```

## 1. Where the images go

Your covers and posters are already in place under these names. To swap one,
replace the file and keep the name (or change the path in `config.js`):

| File | Used for |
|---|---|
| `assets/songs/01-is-this-it.jpg` | #1 Is This It |
| `assets/songs/02-stop-whispering.jpg` | #2 Stop Whispering |
| `assets/songs/03-ode-to-the-mets.jpg` | #3 Ode to the Mets |
| `assets/songs/04-call-it-fate-call-it-karma.jpg` | #4 Call It Fate, Call It Karma |
| `assets/songs/05-i-want-you-shes-so-heavy.jpg` | #5 I Want You (She's So Heavy) |
| `assets/films/01-juno.jpg` | Juno |
| `assets/films/02-the-godfather-part-ii.jpg` | The Godfather Part II |
| `assets/films/03-after-hours.jpg` | After Hours |
| `assets/films/04-the-sound-of-music.jpg` | The Sound of Music |

- Covers are square; posters are 2:3. Use **1000 px wide or more** so they stay sharp.
  The site never shows an image larger than half its real pixel size, and it
  logs a console warning for any image under 1000 px (currently: Is This It
  at 905 px, Stop Whispering and Comedown Machine at 640 px, Juno at 867 px).
- If an image is missing, a tidy typographic placeholder shows instead.
- Page colours on the songs and stats screens are sampled from the covers.
  For a very muted cover, the song's `fallbackColor` in `config.js` is used as the accent.

## 2. Spotify links and highlight times

All five songs already have real Spotify links. To change one, edit its
`spotify: "…"` in `config.js → songs.items` (or replace `PASTE_SPOTIFY_LINK`
if you add a song):

1. In Spotify, open the song → **Share → Copy Song Link**.
2. Paste it into `spotify: "…"`. Links like
   `https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC?si=…`, `intl-nl` links
   and `spotify:track:…` URIs all work; the 22-character ID is read from it.
3. Optional: set `highlightStart` to where the good bit starts, **in seconds**
   (1:35 → `95`).

How it works:
- Each song shows **Spotify's own player** (dark, 152 px) in a frosted frame.
  Its play button is the main control and works on iPhone, Android and desktop.
  Tapping the record also plays/pauses where the browser allows it.
- Spotify's iFrame API makes sure **only one song plays at a time**, and music
  **pauses when she scrolls out** of the songs chapter.
- The first time a **full** track starts, it jumps to `highlightStart`.
  **If Maria isn't logged in to Spotify in that browser, Spotify plays a
  30-second preview** instead, and then the site doesn't jump (the preview
  picks its own 30 seconds).
- Under each player there's an **"Open in Spotify ↗"** link (new tab).
- While a link is still `PASTE_SPOTIFY_LINK`, the player is hidden and the link
  searches Spotify for the song. Nothing looks broken, and no request goes to
  Spotify until there are real links.
- Players need a web address (http/https). Opened as a local file, the page
  shows a note instead (see "Local preview" below).

## 3. Film clips (YouTube)

Juno, The Godfather Part II and The Sound of Music already have scene links.
**After Hours is still `PASTE_YOUTUBE_LINK`** (no embeddable clip of the keys
scene was found), so it shows the poster and a YouTube search for now. To
add one, put a link to the scene in its `clip.url`. Any format works:
`youtube.com/watch?v=…`, `youtu.be/…`, `/shorts/…`. Add `t=95` or `start=95`
to start at 1:35.

- Each ticket is followed by its scene: scroll or swipe down from the ticket.
- The clip loads only when she taps play (thumbnail first, so nothing lags),
  from `youtube-nocookie.com`, and pauses when she scrolls away.
- If YouTube refuses to embed a video (some studios block it), the player is
  swapped for the thumbnail and a **"Watch on YouTube ↗"** button.
- A small **"YouTube ↗"** link always sits under each clip. While a link is
  still a placeholder, the panel shows the poster and links to a YouTube search
  for the scene.
- Clips need the page served over http/https: YouTube refuses embeds that
  arrive with no referrer (error 153), and then the fallback button shows.
- `clip.line` is the one-line caption under each clip.

## 4. The bouquet and the card

- The bouquet has one parrot tulip per song and one ranunculus per film; the
  legend under it is computed from those counts.
- "Bewaar je boeket" saves a 2160×2700 PNG (`voor-maria-bouquet.png`). On
  phones it opens the share sheet (Save Image); on computers it downloads. In
  in-app browsers (Instagram, WhatsApp and similar) it opens the image full
  screen with "Long-press to save".
- The birthday card's text lives in `config.js → card` (`front`, `message`,
  `signature`).

## 5. Deploy privately in 2 minutes (Netlify Drop)

1. Go to **https://app.netlify.com/drop** and log in (or sign up for free).
2. Drag the whole `maria-wrapped` folder onto the page.
3. **Claim the site** if Netlify asks you to. Drops that aren't claimed by an
   account are deleted after about an hour, and stay behind a temporary
   Netlify password until they're claimed.
4. Netlify gives you a link like `https://random-words-123.netlify.app`.
5. **Check that it's public.** Some new Netlify teams keep projects private by
   default. Open the link in a private/incognito window: if it asks for a
   Netlify login or password, open the project's settings and make it public.
6. **Test it the way she'll open it:** send the link to yourself on WhatsApp,
   open it from there on your phone, and play one song and one clip.
   Then send it to Maria.
7. Optional: in **Site configuration → Change site name**, pick something
   hard to guess.
8. To update it later (e.g. after adding the After Hours clip), open the site in
   Netlify, go to **Deploys**, and drag the folder onto it again.

The site is hidden from search engines (`noindex` meta tag, `X-Robots-Tag`
header, and a `robots.txt` that disallows everything). There are no analytics
and no trackers. The only outside requests are Spotify's players (once links
and YouTube thumbnails and clips.

**The code screen is gift-wrapping, not security.** The code is stored as a
SHA-256 hash, but a 4-digit code can be guessed and the files are public to
anyone with the link. Don't put anything secret in here.

## Handy things

- **Change the code:** open the site, open the browser console, run
  `MU.hash("1234")`, paste the result into `lock.codeHash`.
  (Terminal: `printf 1234 | shasum -a 256`.)
- **Preview any moment** (e.g. the birthday screen): add
  `?now=2026-12-17T09:00` to the address. The time is read in the birthday
  time zone (`Europe/Amsterdam` by default).
- **Turn chapters off:** `chapters: { game: false, … }`.
- **Local preview:** run `python3 -m http.server` in this folder and open
  `http://localhost:8000`. Don't double-click `index.html`: from a local file,
  browsers block the Spotify and YouTube players, the fonts and the colour
  sampling.
- Reduced motion is respected: with "reduce motion" on, the site uses calm
  fades instead of 3D and kinetic effects.

## Credits

GSAP 3 and ScrollTrigger (GreenSock, free "no charge" licence). Fonts: Inter,
Space Grotesk and Caveat (SIL Open Font License). Icons: Lucide (ISC).
Covers and posters belong to their owners and are used here privately.
