# Week 13 extra practice: Campus Library (starter)

A small app, separate from Campus Events: search 50,000 library books and reserve one.
It works, but it is slower than it should be, and some people cannot use it.
You fix it in small steps. Each TODO is a few lines, and tests tell you when it is right.

- `api/`: NestJS 12 with SQLite, which is built into Node 24. No Docker, no database to install:
  the API builds its database in memory (50,000 books) each time it starts.
- `web/`: Vue 3 + Vue Router.

Needs Node 24 LTS and Chrome (for Lighthouse).

```bash
cd api && npm install && npm run start:dev      # http://localhost:3000
cd web && npm install && npm run dev            # http://localhost:5173 (second terminal)
```

To measure with Lighthouse, use the build, not `npm run dev`:

```bash
cd web && npm run build && npm run preview      # also http://localhost:5173
```

| Part | TODO | File |
| --- | --- | --- |
| B: the API | B1 | `api/src/books/books.service.ts` |
| | B2 | `api/src/db/indexes.ts` |
| | B3 | `api/src/setup.ts` |
| | B4 | `api/src/books/books.controller.ts`, `api/src/reservations/reservations.controller.ts` |
| C: the first download | C1 | `web/src/router.ts` |
| | C2 | `web/src/components/BookCard.vue` |
| D: accessibility | D1 | `web/index.html` |
| | D2, D5, D6 | `web/src/components/BookCard.vue` |
| | D3 | `web/src/components/Notice.vue` |
| | D4 | `web/src/components/SearchBar.vue` |
| | D7 | `web/src/style.css` |
| | D8 | `web/src/components/ReserveForm.vue` |
| | D9 | `web/src/pages/BooksPage.vue` |
| | D10 | `web/src/router.ts` |

Write your numbers in `NUMBERS.md` and your answers in `ANSWERS.md`.

At the start: API `npm test` 6 of 10 fail, `npm run test:e2e` 5 of 17 fail, web `npm test` 24 of 35 fail.
When you are done, everything is green.
