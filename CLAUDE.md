# Cerb Website

The official website of the rapper Cerb (formerly CRBRVS): one page with a custom music player, videos, merch and a contact form, in English. One zoneless
Angular 22 app, prerendered to static files for Firebase Hosting, with no backend. Songs and merch are JSON files.

Before non-trivial work, read `ai_docs/index.md`, then open only the docs that match the task.

## Commands (repo root)

| Task | Command |
|---|---|
| Full check, starts nothing | `./build-test.sh` (`--skip-tests` for a faster one) |
| The same checks and tests without the build | `./test.sh` |
| Build only | `./build.sh` |
| Unit tests | `npm test -- --watch=false` |
| One spec | `npm test -- --watch=false --include='src/app/shared/parsers.spec.ts'` |
| Lint, format check, build | `npm run lint`, `npm run format:check`, `npm run build` |
| Run the app | `./run.sh` (opens a browser) |
| Finished site in `output/site/`, deploys nothing | `./publish.sh` (builds first; no checks or tests) |
| Deploy (the user's to run) | `firebase deploy --only hosting`, after a build |

## Environment

- Dev server `http://localhost:4206`. Check the port before starting it.
- Start and build through the npm scripts, not `ng` directly: they set `NODE_OPTIONS=--no-experimental-webstorage`.
- The EmailJS settings are real: sending the contact form sends an email to the artist. Don't submit it while testing.
- No e2e tests, no CI.

## Hard rules

- `src/environments/environment.ts` is public client config. Never put a secret in it.
- Nothing that tracks a visitor may load before `ConsentService` has a yes. A new tracker or cookie also changes the privacy policy text and
  `PRIVACY_POLICY_UPDATED`.
- Content changes in several places at once (JSON, sitemap, `llms.txt`, structured data): see `ai_docs/frontend/content-and-seo.md`.
- Data from the JSON files goes through `src/app/shared/parsers.ts`, never through a cast.
- State a template reads must be a signal: the app is zoneless. Forms are Signal Forms.
- Every page is prerendered: browser-only APIs need `afterNextRender` or a platform check.
- Don't delete `src/google829ea8c08fad9b84.html` (Google site verification).
- The music, artwork, video and merch images belong to the artist. Don't reuse them elsewhere.

When code and docs disagree, trust the code and fix the doc in the same change.
