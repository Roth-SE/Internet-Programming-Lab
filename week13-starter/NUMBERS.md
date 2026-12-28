# Week 13 Lighthouse Numbers (Navigation, Desktop)

| Page | Performance | Accessibility | Best Practices | SEO | LCP | CLS |
| --- | --- | --- | --- | --- | --- | --- |
| `/` (list page) | _TODO_ | _TODO_ | _TODO_ | _TODO_ | _TODO_ | _TODO_ |
| `/events/2` | 75 | 86 | 81 | 83 | 1.1 s | 0.014 |

## Bundle Size (`npm run build`)

- Main JS bundle (`dist/assets/index-aNYgVi_X.js`): **162.22 kB** before gzip, **58.14 kB** after gzip.

## Network (`GET /events`)

- `GET /events?sort=startsAt&order=asc&page=1&pageSize=6`: **2.6 kB** transferred
- `Content-Encoding` response header: **none** (compression is not enabled yet)

## P4 — `EXPLAIN ANALYZE` (50,006 rows)

### Before indexes

| Query | Main Node | Rows Removed by Filter | Execution Time |
| --- | --- | --- | --- |
| `SELECT count(*) FROM "Event" WHERE category = 'sport'` | `Seq Scan` | `49005` | `3.165 ms` |
| `SELECT * FROM "Event" ORDER BY title ASC, id ASC LIMIT 10` | `Seq Scan` (+ `Sort`) | `0` (all 50,006 scanned) | `9.372 ms` |
| `SELECT count(*) FROM "Event" WHERE "organiserId" = 2` | `Seq Scan` | `49506` | `3.457 ms` |
| `SELECT * FROM "Event" WHERE title ILIKE '%lab%' LIMIT 10` | `Seq Scan` | `50006` | `16.247 ms` |

### After indexes (`@@index([category, startsAt])`, `@@index([title])`, `@@index([organiserId])`)

| Query | Main Node | Rows Removed by Filter | Execution Time |
| --- | --- | --- | --- |
| `SELECT count(*) FROM "Event" WHERE category = 'sport'` | `Index Only Scan` (`Event_category_startsAt_idx`) | `0` | `0.148 ms` |
| `SELECT * FROM "Event" ORDER BY title ASC, id ASC LIMIT 10` | `Index Scan` (`Event_title_idx`) | `0` | `0.036 ms` |
| `SELECT count(*) FROM "Event" WHERE "organiserId" = 2` | `Index Only Scan` (`Event_organiserId_idx`) | `0` | `0.070 ms` |
| `SELECT * FROM "Event" WHERE title ILIKE '%lab%' LIMIT 10` | `Seq Scan` | `50006` | `15.109 ms` |

## Part C — Web Audit (W1–W8)

| Item | Problem found | Found by | Fix |
| --- | --- | --- | --- |
| **W1** | Card `<img>` in `EventCard.vue` had no `alt`, no `width`/`height` or `aspect-ratio` (causing CLS), and no `loading="lazy"`. | Lighthouse, `tests/a11y.test.ts` (axe) | Added `alt=""`, `width="400" height="200"`, `loading="lazy"`, and `height: auto; aspect-ratio: 2 / 1;` on `.picture`. |
| **W2** | Card titles in `EventCard.vue` used `<h4>` directly under `<h1>` (`EventsPage.vue`), skipping `<h2>` and `<h3>`. | Lighthouse, `tests/a11y.test.ts` (axe `heading-order`) | Changed `<h4>` and its CSS selectors in `EventCard.vue` to `<h2>`. |
| **W3** | The dismiss `<button class="close">` in `NotificationToasts.vue` had no text or `aria-label`, so screen readers only announced "button". | Lighthouse, `tests/a11y.test.ts` (axe `button-name`) | Added `aria-label="Dismiss notification"` to the close button. |
| **W4** | `index.html` was missing `lang="en"`, `<meta name="description">`, and a favicon (causing a 404 console error); `public/robots.txt` was also missing. | Lighthouse (Accessibility, Best Practices, SEO), `tests/a11y.test.ts` | Added `lang="en"`, meta description, inline SVG favicon in `index.html`, and created `public/robots.txt`. |
| **W5** | `.card.full { opacity: 0.7 }` lowered contrast of all text inside full cards; `.meta` (`#9ca3af`), `.count` (`#6b7280` on `#f3f4f6`), `#3178c6`, `#d73a49`, and `#2da44e` were below 4.5:1. | Lighthouse (Accessibility colour contrast) | Replaced `opacity: 0.7` with background/border styling and darkened text/button colours to `#4b5563`, `#1d5fa7`, `#b91c1c`, and `#15803d` (all ≥ 4.5:1). |
| **W6** | All 6 pages were statically imported in `src/router/index.ts`, putting everything in `index-*.js` (`162.22 kB` / `58.14 kB` gzip). | `npm run build`, `tests/a11y.test.ts` | Lazy-loaded all routes except `events` with `() => import(...)`; `index-*.js` dropped to `94.78 kB` (`33.86 kB` gzip). |
| **W7** | No skip link to `#main`, focus stayed lost after navigating between pages, and `document.title` never updated per page or event. | Keyboard audit, `tests/a11y.test.ts` | Added a "Skip to main content" link and `id="main"` in `App.vue`, updated `document.title` and focused `main h1` in `router.afterEach`, and updated `document.title` to the event title in `EventDetailPage.vue`. |
| **W8** | Invalid form fields had no `aria-invalid`, were not linked to their error message via `aria-describedby`, and did not move focus to the first wrong field on submit. | Keyboard audit, `tests/a11y.test.ts` | Added `:aria-invalid`, `:aria-describedby`, error `<p id="...">`, and auto-focus on the first invalid field in `LoginPage.vue`, `BookingForm.vue`, and `EventForm.vue`. |
