# Content and SEO

Read when: changing songs, merch, the artist's links or contact data, the privacy policy, meta tags, sitemap or structured data.
Last verified: 2026-12-28, 0aaa01a

## What to change together

| Change | Files |
|---|---|
| A song | `public/assets/music-list.json` (`title`, `artwork`, `src`), the MP3 and picture, `src/sitemap.xml` (picture), `src/llms.txt` |
| A merch item | `public/assets/merch-list.json`, the picture, `src/sitemap.xml` (picture), `src/llms.txt` |
| A profile link | `ARTIST_PROFILES` in `src/app/shared/artist.ts`, `src/llms.txt`, and the templates if it shows on the page |
| Email or phone | `ARTIST` in `artist.ts`, `src/llms.txt`, and the failure message in `contact.component.ts` |
| Merch stock, delivery or returns | `merch.component.html`, `availability` and `hasMerchantReturnPolicy` in `structured-data.ts`, `src/llms.txt` |
| Privacy policy text | `privacy-policy.component.html` and `PRIVACY_POLICY_UPDATED` in the component |
| The page description or picture | `main-page.component.ts` and the static tags in `src/index.html` |
| Any visible content | `<lastmod>` in `src/sitemap.xml` |

- `parsers.ts` drops an item with a missing or invalid field and only logs "Skipping malformed item". A merch item needs an integer `id`, `title`, `price` (RON), `src`,
  the picture's `width` and `height` in pixels, and `description`. A new field must be added to the parser, or it is lost.
- A merch `description` quotes the design's name, as in `'Make Love' T-Shirt`. `structured-data.ts` uses it as the product name search engines see ("Cerb 'Make Love' T-Shirt").
- All merch is out of stock and ordered on demand, so `structured-data.ts` marks every item `BackOrder`. `shippingDetails` is left out on purpose: delivery is only
  within Cluj, and Google can only take Romania as a whole. Returns are accepted within 14 days; who pays for them is not known, so `returnFees` is left out.

## Head tags

- `SITE_URL` in `seo.service.ts` is `https://crbrvsraphive.com`. `src/index.html`, `robots.txt`, `sitemap.xml` and `llms.txt` repeat it by hand.
- `SeoService.updateMetaTags()` runs after the page title is set, since the social title is copied from it.
- `buildHomePageGraph` (`shared/structured-data.ts`) builds the JSON-LD from the artist, songs and merch. It is written while prerendering, so search engines read it
  without running scripts.
- `robots.txt`, `sitemap.xml`, `llms.txt` and the Google verification file are in `src/` and copied by the `assets` list in `angular.json`.
