# Index

Open only the rows that match the task.

| Read when... | File | Lines |
|---|---|---|
| Music player, merch, contact form, cookie banner, dialogs, styles | [frontend/app](frontend/app.md) | 43 |
| Songs, merch items, links, privacy text, meta tags, sitemap, structured data | [frontend/content-and-seo](frontend/content-and-seo.md) | 28 |
| Build or start fails, scripts, `firebase.json`, deploy, several agents at once | [workflows/build-and-deploy](workflows/build-and-deploy.md) | 29 |

## Feature map

Paths are under `src/app/`; a bare name is `services/<name>.service.ts`. Specs sit beside the code. Routes: `app.routes.ts`. `sitemap.xml`, `robots.txt` and `llms.txt` are in `src/`.

| Feature | Components | Services, helpers, data |
|---|---|---|
| Music | `components/music-player/`, `components/music/` | `music-catalog`, `shared/audio-visualizer.ts`, `public/assets/music-list.json` |
| Merch | `components/merch/` | `merch-catalog`, `scroller`, `shared/focus-trap.ts`, `public/assets/merch-list.json` |
| Contact | `components/contact/` | `send-email`, `shared/form-patterns.ts` |
| Consent, privacy | `components/cookie-banner/`, `components/privacy-policy/`, `components/footer/` | `consent`, `firebase.ts` |
| SEO | `components/main-page/` | `seo`, `structured-data`, `shared/artist.ts`, `shared/structured-data.ts` |

For people, not for tasks: `README.md`, `Documentation/`.
