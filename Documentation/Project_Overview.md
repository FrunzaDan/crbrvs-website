# Cerb Website — Project Overview

## What is it?

This is the official website of **Cerb** (Cerga Andrei, formerly known as CRBRVS), a Romanian rapper. It's a single page that brings together everything a fan might be looking for:

- **Music:** a built-in music player with the artist's tracks, a YouTube playlist and a teaser video;
- **Merch:** T-shirts and other items with prices, shown in a scrolling carousel;
- **Contact:** a form that sends a message straight to the artist;
- links to the artist on Spotify, Apple Music, YouTube Music and Tidal.

The site is fast, works well on phones, and can be saved to a phone's home screen like an app.

## Why it exists

It was built for the artist, as an online home of their own, separate from the streaming platforms. The most interesting part to build was the **custom music player**: it doesn't rely on any player library, just the browser's own `<audio>` element and a lot of attention to how it feels in the hand.

---

## The big picture

```
┌──────────────────────────┐        ┌───────────────────────────────────────────────────┐
│  Firebase Hosting        │  ───►  │  Visitor's browser — the Angular app              │
│  serves pre-built HTML,  │        │                                                   │
│  JS, CSS, images, MP3s,  │        │   music-list.json ──► music section + player      │
│  the teaser video        │        │   merch-list.json ──► merch carousel              │
└──────────────────────────┘        │   YouTube (nocookie) ──► embedded playlist        │
                                    │   Contact form ──► EmailJS ──► artist's inbox     │
                                    │   Firebase Analytics (only after cookie consent)  │
                                    └───────────────────────────────────────────────────┘
```

There's no backend and no database. Songs and merch are two small JSON files shipped with the site, so updating them doesn't require any code change.

---

## The building blocks

The whole site is one page (`/`), plus the privacy policy (`/privacy`) and a `/404` page. Anything else redirects to `/404`.

| Component | What it does |
|---|---|
| `navbar` | The top menu with links that scroll to each section (music, merch, contact). |
| `main-page` | The page layout: navbar, then the music, merch and contact sections, then the footer. |
| `music` | The track list with artwork, the embedded YouTube playlist and the self-hosted teaser video. |
| `music-player` | The audio player: play, pause, stop, previous, next, a progress bar and the current song's artwork and time. |
| `merch` | A horizontal carousel of items with prices in RON. Clicking one opens a larger image with its description. |
| `contact` | A validated contact form. |
| `back-to-top`, `footer`, `hamburger-button`, `page-not-found` | The usual supporting pieces. |

| Service | Job |
|---|---|
| `MusicCatalogService` | Loads the track list from `music-list.json`. |
| `MerchCatalogService` | Loads the merch list from `merch-list.json`. |
| `SendEmailService` | Sends the contact form through EmailJS. |
| `SeoService` | Sets the page title, description, social-sharing tags and canonical address. |
| `StructuredDataService` | Writes the home page's schema.org JSON-LD (built in `shared/structured-data.ts` from the songs, the merch and `shared/artist.ts`) and a `rel="me"` link to each of the artist's profiles into the page head. |
| `ScrollerService` | Smooth scrolling to a section. |

---

## How things work

### The content files

Songs, in `public/assets/music-list.json`:

```json
{ "title": "In the backseat",
  "artwork": "/assets/MusicPlayer/playerImages/music-1.webp",
  "src": "/assets/MusicPlayer/playerSongs/music-1.mp3" }
```

Merch, in `public/assets/merch-list.json`:

```json
{ "id": 1, "title": "T-Shirt", "price": 90, "description": "'Make Love' T-Shirt",
  "src": "/assets/images/merch/merch-1.webp", "width": 1000, "height": 966 }
```

The image size is stored with each item so the browser can reserve the right space before the image loads, and the page doesn't jump around.

### The music player

Built on the browser's standard `<audio>` element, with Angular signals for its state:

- **Play / pause / stop / previous / next**, with the artwork and elapsed time of the current song.
- **Drag to seek:** drag the progress bar to jump anywhere in the song.
- **Press and hold to scrub:** hold the previous/next button and, after a short delay, the song fast-forwards or rewinds. The longer you hold, the faster it goes, up to 8 seconds per step. A quick tap still just changes the track.
- **Keyboard:** the progress bar can be moved with the arrow keys, so the player works without a mouse.

### The contact form

The form checks the fields in the browser, then sends the message through **EmailJS**, a service that delivers emails from a web page using a template, so no mail server is needed. The visitor sees a clear success or failure message.

### How the page is built and served

The page is **pre-rendered** at build time into plain HTML, so it shows up instantly and search engines see all the content. Firebase Hosting serves the files with security headers, and caches images, audio and the hashed JavaScript/CSS bundles for a long time.

---

## Packages and tools, and why they're used

| Package / tool | Why |
|---|---|
| `@angular/*` (core, router, forms, common) | The framework and the contact form. |
| `@angular/ssr`, `@angular/platform-server` | Pre-rendering the page to static HTML at build time. |
| `@emailjs/browser` | Sends the contact form by email, straight from the browser. |
| `firebase` | Firebase Analytics only, loaded in a separate chunk once the visitor accepts the cookie banner (`ConsentService`), and never during pre-rendering. |
| `bootstrap-icons` | Icons; only the ones used are bundled, as a small subset font. |
| `rxjs` | Loading the JSON files. |
| `vitest`, `jsdom` | Unit tests. |
| `eslint`, `angular-eslint`, `prettier` | Code style and formatting. |
| **Firebase Hosting** | Serves the site. |

Instead of the full Bootstrap library, the site uses a hand-picked subset of its grid and utility classes (`src/bootstrap-essentials.css`). The rest of the styling is plain CSS with custom properties.

---

## Setting it up (for future me)

### What you need

- Node.js 22, 24 or 26 with npm
- Firebase CLI (`npm install -g firebase-tools`), only for deploying

### Run it

```bash
./run.sh               # dev server on http://localhost:4206, opens the browser
```

### Build and check

```bash
./build.sh             # npm ci and the production build
./build-test.sh        # build.sh, then format check, lint, tests (--skip-tests to skip tests)
./test.sh              # the same checks and tests, without the build
```

### Publish and deploy

```bash
./publish.sh                   # builds, then puts the finished site in output/site/; deploys nothing
./build.sh                     # makes the build to deploy
firebase deploy --only hosting # deploys dist/crbrvs-website/browser to the Firebase project "crbrvs-rap" (.firebaserc)
```

### Where to change things

| To change… | Look in… |
|---|---|
| Songs | `public/assets/music-list.json`, plus the MP3 and artwork files under `public/assets/MusicPlayer/` |
| Merch | `public/assets/merch-list.json`, plus the images under `public/assets/images/merch/` |
| Firebase and EmailJS keys | `src/environments/environment.ts` (public client-side keys, so no `.env` file) |
| Caching and security headers | `firebase.json` |
| Sitemap / robots | `src/sitemap.xml`, `src/robots.txt` |

---

## Decisions and why I made them

- **A custom player instead of a library or only embeds.** The tracks play directly on the site, styled to match it, with no third-party player and no tracking.
- **Content in JSON files.** Adding a song or a T-shirt is an edit to a JSON file and an upload of the image or MP3, with no code changes.
- **YouTube through `youtube-nocookie.com`.** YouTube's privacy-enhanced mode doesn't set tracking cookies until a video is actually played.
- **The teaser video is self-hosted**, so it plays without a third-party player.
- **No backend.** EmailJS handles the contact form, and Firebase Hosting serves files, so there's nothing to run or maintain.
- **Pre-rendered, single page.** Instant first view and good search-engine visibility for an artist's name.
- **Analytics only with consent.** A cookie banner asks first, as EU law requires; nothing is tracked until the visitor accepts, the answer can be changed from "Cookie settings" in the footer, and the privacy policy is at `/privacy`. Analytics also loads late, so it never competes with the page's own content.

---

## Interesting bits

- **The scrub speeds up the longer you hold.** It starts at a gentle step and accelerates every second, which feels natural on both mouse and touch.
- **Add to home screen.** A web manifest and touch icons make the site look like an app when saved on a phone.
- **Social previews.** Open Graph and Twitter tags mean a link shared in a chat or on social media shows the artist's image and description.
- **Accessible modals.** The merch pop-up keeps keyboard focus inside it while it's open and returns focus when it closes.

## Glossary

| Term | Meaning |
|---|---|
| Merch | Merchandise: T-shirts and other items with the artist's branding. |
| Scrub | Moving quickly forwards or backwards through a song. |
| Pre-rendering | Building the page's HTML ahead of time instead of in the visitor's browser. |
| EmailJS | A service that sends emails from a web page using a template, without a mail server. |
| Open Graph | Tags that control how a link looks when shared on social media. |

The music, artwork, video and merch images belong to Cerb and aren't for reuse.
