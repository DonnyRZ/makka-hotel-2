# Mecca Hotel 2

Next.js 16, React 19, TypeScript and next-intl website, using the same application stack as Hadith Hotel. The approved desktop/tablet/mobile mockups supply the authored HTML and original CSS, fonts, colors, ornaments and layout geometry.

## Run locally

Run `npm ci` then `npm run dev` from `web/`. English is at `/en`, with `/id`, `/ru`, `/uz` for Indonesian, Russian and Uzbek. The root redirects to English.

`npm run build` creates the production standalone build. Docker packaging copies its public/static assets and runs the standalone Node server. `compose.yaml` runs the new app at loopback port3038 on the existing Mecca metrics network.

## Pages

Overview, Suites & Rooms, Cafe & Dining, News, Stories & Highlights and Gallery, with four room/dining details. Experience and Events are omitted. Known Mecca facts:30 rooms and four-star Class Rating. Supplied original logo is truly transparent, approved landscape photos are optimized WebP, and Gallery uses six distinct subjects without repeated bed/balcony views.

Navigation, language switching, the automatic/pauseable hero, room thumbnail selection, room/venue/news filtering, keyboard-capable gallery lightbox, accessibility/theme controls and metric geography dialogs are functional. Booking integration remains assigned to the separate team. Missing content/media uses **Soonest**; no real guest identities/testimonials/events are invented. Profile download remains Soonest until the actual file is supplied, so it does not create false download events.

## View continuity

Existing visitor/download API logic, cookie name and HMAC identity secret are preserved. The new runtime connects to the original PostgREST/PostgreSQL data service. There is no seed count and no reset. The deployment helper backs up the old database before starting the new app and checks the old/new totals before domain switching.

No production credentials are tracked. `.env.docker.example` documents required runtime keys; the release helper copies actual values directly on the VPS. See [deployment guide](deploy/README.md).

## Validation

- `npm run typecheck`
- `npm run build`
- `node --test tests/metrics.test.mjs` from `web/`
- `node scripts/check-content.cjs` from `web/`:40 localized page renders and asset/content invariants.
- `node scripts/smoke.mjs` from `web/` against the local production server; use `SMOKE_URL` for staging/production.
- `reports/visual-qa/checks.json`:all30 page/viewport checks. Overview's ten main blocks match the approved reference bounds with zero geometry delta on1280px,820px and390px widths. Expected content revisions are transparent logo, Soonest for missing media, six unique Gallery scenes, actual metric counters and the verified existing map.

Mockup history and original raw assets remain in the local project folder; production source is self-contained under `web/`. Production photos, transparent logo and required design-kit files are tracked.

## Follow-up fixes

Dialog state is isolated from the enhanced page DOM so closing statistics, gallery or availability dialogs preserves counters and controls without registering additional visits. `npm test` covers the reported failure, including Escape/close and photo controls. Dark mode uses readable paired surface/text colors and an ivory-wordmark transparent logo variant. The room product name is Balcony; former URLs redirect permanently. The original TITF article, three photos and event video from the older Mecca site are restored in four languages, with its original slug and no invented date. HTTP smoke now checks44 localized pages and legacy redirects.
