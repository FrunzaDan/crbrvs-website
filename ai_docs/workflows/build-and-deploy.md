# Build and deploy

Read when: a build or start fails, changing `firebase.json` or scripts, planning a deploy, or several agents work at once.
Last verified: 2026-12-25, 183a34f

## Build

- `./build.sh`: `npm ci`, format check, lint, build, tests. `./run.sh`: installs packages if `node_modules` is missing, then starts the dev server.
- `npm run build` writes `dist/crbrvs-website/browser` and copies `404/index.html` to `404.html`, which Firebase serves for unknown URLs.
- `start`, `build` and `watch` set `NODE_OPTIONS=--no-experimental-webstorage`, which turns off Node's own `localStorage` while prerendering. It came with the consent code; what
  exactly fails without it is UNKNOWN.
- Node `^22.22.3`, `^24.15.0` or `>=26`.

## Deploy

`firebase deploy` (project `crbrvs-rap` in `.firebaserc`) is the user's to run. It ships whatever is in `dist/`, so build first. Whether the project still exists is UNKNOWN.

`firebase.json`: clean URLs, security headers, one-year caching for hashed bundles and `media/`, one week for `assets/`. A changed picture or MP3 under the same name can stay
cached for a week: give it a new name.

`.well-known/acme-challenge/` holds a domain verification file. It is outside `public/`, so the build doesn't publish it.

## Several agents at once

- Split by section: `music/` with `music-player/`, `merch/`, `contact/`, `cookie-banner/` with `privacy-policy/`, each with the service it uses.
- Lead only: `src/app/shared/`, `main-page/`, `src/index.html`, `src/styles.css`, both Bootstrap subsets, sitemap and `llms.txt`, `firebase.json`, `angular.json`, `package*.json`,
  `CLAUDE.md`, `ai_docs/index.md`.
- A worktree needs its own `npm ci`. Two dev servers need different ports: `npm start -- --port <free port>`.
- Report in at most 15 lines: files changed, checks run with results, lead-only changes needed, open questions.
