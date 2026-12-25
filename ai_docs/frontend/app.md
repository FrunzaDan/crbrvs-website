# Frontend app

Read when: changing the page, the music player, merch, contact form, cookie banner, dialogs or styles.
Last verified: 2026-12-25, 183a34f

## Structure

- Routes: `/` (`main-page`, the whole site: music, merch, contact), `/privacy`, `/404`. Any other URL redirects to `/404`. All are prerendered.
- `src/app/components/`: one folder per section or widget. `src/app/services/`: catalogs, consent, email, scrolling, head tags. `src/app/shared/`: `artist.ts`, `parsers.ts`,
  `structured-data.ts`, `audio-visualizer.ts`, `focus-trap.ts`, `form-patterns.ts`.
- `MusicCatalogService` and `MerchCatalogService` load the JSON files once with `httpResource`. `value()` throws while a resource is in error: guard it with `hasValue()`.

## Music player

- `music-player.component.ts` drives one `<audio>` element. The first song's audio is set up when the list loads, so its duration shows before playing.
- The skip buttons do two things: a quick tap changes the song, holding for 300 ms starts scrubbing, faster the longer it is held (up to 8 s a step). The click that
  follows a pointer press is handled apart from the hold.
- The progress bar can be dragged, and moved with the keyboard (5 s a step).
- **Equalizer** (`shared/audio-visualizer.ts`): decoration only, any Web Audio error is swallowed so playback never suffers. It is off without Web Audio or with reduced
  motion, and turned on after the first render so the prerendered HTML matches. The audio must be same-origin (or sent with CORS headers): otherwise it plays silent.

## Music section

- The YouTube playlist uses `youtube-nocookie.com`, which sets no tracking cookies until a video plays.
- The teaser is 2 MB: it loads and plays only while near the screen. If the browser blocks autoplay, its poster stays.

## Contact and dialogs

- `contact-form.ts` holds the Signal Forms schema. `SendEmailService` sends through EmailJS; the keys of `templateParams` are the variable names in the EmailJS template, so
  renaming one breaks the email without an error.
- The merch and contact dialogs keep Tab inside with `trapTabKey`, close on Escape, and give focus back to where it was.

## Consent

- `ConsentService` keeps the answer in local storage under `analytics-consent` and starts Firebase Analytics only after a yes, in its own chunk. A no also deletes the `_ga` cookies.
- The banner is never prerendered: `isReady` stays false until the browser has read the answer, so it doesn't flash for visitors who already answered.
- "Cookie settings" in the footer reopens it. Tests replace `ANALYTICS_LOADER`.

## Styles

- Tokens (colours, glass surfaces, shadows, motion) are in `src/styles.css`. Bootstrap and its icons are hand-cut subsets in `src/`: a class or icon that isn't in them does
  nothing. A component's CSS over 8 kB fails the build (warning at 4 kB).
- The skip link moves focus in code, because `#main-content` would resolve against `<base href="/">`.
