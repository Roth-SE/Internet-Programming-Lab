# Week 13 Answers

1. **The N+1 problem**
   The N+1 problem happens when code runs 1 query to load a list of N rows, and then runs 1 extra query per row inside a loop. I saw it by running the API with `LOG_QUERIES=true` and opening "My bookings": for 4 bookings, `GET /bookings` sent **5 queries** (1 for the bookings + 4 for the events). After replacing the loop in `findMine` with Prisma `include`, `GET /bookings` sends **1 query** no matter how many bookings there are.

2. **`no-cache` vs `no-store` vs `max-age=31536000, immutable`**
   `no-cache` lets the browser save a copy but forces it to check with the server (via `ETag`) before using it—used on `GET /events` (and `GET /events/:id`) because seat counts can change anytime. `private, no-store` means never save the response in any browser or proxy cache—used on personal routes like `GET /bookings` (and `GET /auth/me`). `max-age=31536000, immutable` tells the browser to reuse the file for a full year without asking the server—used on `/uploads/<name>` because uploaded pictures get unique filenames and never change.

3. **Why not index every column?**
   Every index uses extra disk space and memory, and PostgreSQL must update every index whenever a row is inserted, updated, or deleted, which slows down writes. Adding unused indexes also gives the query planner more work without helping real queries, so we only index columns that slow queries actually filter or sort on.

4. **Two accessibility problems automated tools cannot find**
   First, tools can check that an `alt` attribute or `aria-label` exists, but they cannot tell if the text is actually helpful (for example, `alt="photo1"` passes a check even though it is useless). Second, tools cannot tell if keyboard navigation feels logical—such as whether Tab order makes sense or whether focus moves to the right place after opening a modal or changing pages.

5. **Why an SPA needs code to move focus after navigation**
   On a normal multi-page website, clicking a link loads a brand-new HTML page, so the browser automatically moves focus back to the top and announces the new page. In a single-page app, the browser never reloads the page—JavaScript only swaps the DOM—so without our `router.afterEach` code, focus stays lost on the old link and screen-reader users may not realize the page changed.
