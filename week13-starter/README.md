# Week 13 practice: make it fast, make it usable

This is the Campus Events app as a teammate left it. It works, but it is slower than it should be and
some people cannot use it. Find the problems with the tools, fix them, and measure again.

```bash
cd api && npm install && npx prisma migrate dev && npm run db:seed-many && npm run start:dev
cd web && npm install && npm run build && npx vite preview --port 5173
```

Run Lighthouse on the built app (`vite preview`), not on `npm run dev`: the dev server sends every file
separately and unminified, so its performance score means nothing.

## API (TODOs in the code)

| TODO | File | What |
| --- | --- | --- |
| P1 | `src/bookings/bookings.service.ts` | `findMine` sends too many queries. Count them with `LOG_QUERIES=true`, then make it one |
| P2 | `src/setup.ts` | compress responses over 1 kB (`compression` is installed) |
| P3 | `src/common/cache-control.ts`, the controllers, `src/setup.ts` | `Cache-Control` for public data, personal data and pictures |
| P4 | `prisma/schema.prisma` | `EXPLAIN ANALYZE` the queries in the handout, add the indexes the slow ones need, write the migration |

## Vue app (no TODOs: this is an audit)

Run Lighthouse (Chrome DevTools, Lighthouse tab, or `npx lighthouse http://localhost:5173 --view`) on the
list page and on an event page with a picture, and `npm test` (`tests/a11y.test.ts` runs axe).
Then use the app with the keyboard only: Tab, Shift+Tab, Enter, Space. There are at least 8 problems
(W1 to W8 in the handout's checklist): pictures, headings, an icon button, the page's language and
description, colours, the first download, focus after navigation, and form errors.

Done when: API 38 unit and 67 e2e tests pass, web 71 tests pass, and Lighthouse gives 100 for
accessibility, best practices and SEO, and 90 or more for performance, on both pages.
Write down your before and after numbers: they go in your M5 report.
