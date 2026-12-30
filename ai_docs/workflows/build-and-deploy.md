# Build and deploy

Read when: a build or start fails, changing `firebase.json` or scripts, planning a deploy, or several agents work at once.
Last verified: 2026-12-28, 639f0c9

## Build

- `./build.sh`: `npm ci`, then the production build. `./build-test.sh` is the full check: `build.sh`, then `test.sh` (format check, lint, tests), which also runs alone.
- `./run.sh`: stops if the port is taken, installs packages if `node_modules` is missing or older than `package-lock.json`, then starts the dev server.
- The five root scripts and `scripts/common.sh` (steps, failure messages, tool checks) are byte-identical in bakery-, crbrvs-, dan-frunza-, imalo-education-website and wedding-invite: change all five together. What differs
  comes from `angular.json` (port) and `firebase.json` (build folder).
- `./publish.sh`: `build.sh`, then a copy of the finished site in `output/site/` (git-ignored, replaced on every run). No checks or tests, deploys nothing.
- `npm run build` writes `dist/crbrvs-website/browser` and copies `404/index.html` to `404.html`, which Firebase serves for unknown URLs.
- `start`, `build` and `watch` set `NODE_OPTIONS=--no-experimental-webstorage`, which turns off Node's own `localStorage` while prerendering. It came with the consent code; what
  exactly fails without it is UNKNOWN.
- Node `^22.22.3`, `^24.15.0` or `>=26`.

## Deploy

`firebase deploy --only hosting` (project `crbrvs-rap` in `.firebaserc`) is the user's to run, after `./build-test.sh`: it asks nothing and ships whatever is in `dist/`
(`hosting.public`), not `output/site/`. Whether the project still exists is UNKNOWN.

`firebase.json`: clean URLs, security headers, one-year caching for hashed bundles and `media/`, one week for `assets/`. A changed picture or MP3 under the same name can stay
cached for a week: give it a new name.

`.well-known/acme-challenge/` holds a domain verification file. It is outside `public/`, so the build doesn't publish it.

## Several agents at once

- Split by section: `music/` with `music-player/`, `merch/`, `contact/`, `cookie-banner/` with `privacy-policy/`, each with the service it uses.
- Lead only: `src/app/shared/`, `main-page/`, `src/index.html`, `src/styles.css`, both Bootstrap subsets, sitemap and `llms.txt`, `firebase.json`, `angular.json`, `package*.json`,
  `CLAUDE.md`, `ai_docs/index.md`.
- A worktree needs its own `npm ci`. Two dev servers need different ports: `npm start -- --port <free port>`.
- Report in at most 15 lines: files changed, checks run with results, lead-only changes needed, open questions.
