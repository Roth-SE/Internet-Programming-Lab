# Week 13 extra: my numbers

Fill in "Before" in Part A, and "After" in Part E.

| What | How | Before | After |
| --- | --- | --- | --- |
| SQL queries for one `GET /books` | `X-Query-Count` header (DevTools, Network, Headers) | 14 | 2 |
| Q1 time, plan | `npm run explain` in `api/` | 3.84 ms, `SCAN books` | 0.21 ms, `SEARCH books USING COVERING INDEX books_genre_title (genre=?)` |
| Q2 time, plan | `npm run explain` | 4.01 ms, `SCAN books` + `USE TEMP B-TREE FOR ORDER BY` | 0.02 ms, `SCAN books USING COVERING INDEX books_title` |
| Q3 time, plan | `npm run explain` | 3.62 ms, `SCAN books` + `USE TEMP B-TREE FOR ORDER BY` | 0.02 ms, `SEARCH books USING COVERING INDEX books_genre_title (genre=?)` |
| Q4 time, plan | `npm run explain` | 5.18 ms, `SCAN books` | 4.04 ms, `SCAN books USING COVERING INDEX books_title` |
| Bytes of `GET /books?pageSize=50` | `curl` with `Accept-Encoding: gzip` (handout, Part A) | 7861 bytes (plain: 7861, gzip: 7861) | 1352 bytes (plain: 7861, gzip: 1352) |
| First download: `index-….js` | `npm run build` in `web/` (size and gzip size) | 349.30 kB (gzip: 60.14 kB) | 101.49 kB (gzip: 39.21 kB) |
| List page: Performance / Accessibility / Best practices / SEO | Lighthouse, Desktop | 100 / 80 / 100 / 83 | 97 / 100 / 100 / 100 |
| List page: LCP / CLS | Lighthouse, Desktop | 0.5 s / 0.026 | 0.4 s / 0.103 |
| Book page (`/books/1`): the 4 scores | Lighthouse, Desktop | 100 / 89 / 100 / 92 | 100 / 100 / 100 / 100 |

Problems Lighthouse showed on the list page (Part A):

1. Image elements do not have `[alt]` attributes (Accessibility, SEO)
2. Select elements do not have associated label elements (Accessibility)
3. Background and foreground colors do not have a sufficient contrast ratio (Accessibility)
4. `<html>` element does not have a `[lang]` attribute (Accessibility)
5. Heading elements are not in a sequentially-descending order (Accessibility)
6. Document does not have a meta description (SEO)

Problems that only the keyboard test showed (Part E):

1. Closing the reservation notice removes the focused Close button, so focus is lost and drops back to the page body.
2. At 200% zoom, the top header does not wrap, so the navigation links crowd tightly next to the site title.
