# Week 10 — Answers

1. **The unit tests pass with a fake `PrismaService`. Name two bugs they can never find, and the kind of test that finds them.**
   Unit tests with a mocked `PrismaService` cannot catch **database constraint/schema bugs** (like a missing `@@unique([userId, eventId])` constraint, wrong foreign key cascade, or a migration not applied) or **NestJS wiring/HTTP pipeline bugs** (like a missing `@UseGuards(JwtAuthGuard, RolesGuard)`, wrong route path, broken `ValidationPipe` DTO rules, or CORS/status code issues). **End-to-end (e2e) tests** running the real NestJS app against a real PostgreSQL database catch both kinds of bugs.

2. **Why do the e2e tests use their own database, reset before every test, and run one file at a time?**
   They use their own `campus_events_test` database so tests never corrupt or depend on your development data. Resetting the database before every test (`TRUNCATE ... RESTART IDENTITY CASCADE`) guarantees each test starts from the exact same clean state and cannot pass or fail depending on test order. Running one file at a time (`fileParallelism: false`) prevents multiple test files from truncating and seeding the shared test database at the same time and colliding with each other.

3. **A double click sends two bookings at the same moment. Why does “find a booking first, then create one” not stop it, when the unique constraint does?**
   With “find first, then create,” both concurrent requests can run `findUnique` at the same instant, both see `null`, and both proceed to `create`—a classic race condition (time-of-check to time-of-use). A database unique constraint (`@@unique([userId, eventId])`) is enforced atomically by PostgreSQL inside the index on insert: the first `INSERT` succeeds and locks the key, and the second `INSERT` is guaranteed to fail with `P2002`.

4. **Coverage is 100% for a service. Does that mean the service has no bugs? Give an example.**
   No—100% line/statement coverage only proves every line was *executed* during tests, not that every edge case, requirement, or assertion is right. For example, `BookingsService.create` would still have 100% line coverage even if you changed `lte` to `lt` (an off-by-one bug that refuses booking the very last seat), or if a test called the method without asserting the right error message or side effects.

5. **In Part B you checked what the app sent to the API and what the user sees, not the component's variables. Why is that better?**
   Testing internal ref/variable names ties your tests to how the component is implemented, so refactoring (like renaming a variable or moving logic into a composable) breaks the test even though the app still works. Checking what the user actually sees (headings, `[role="alert"]`, links, forms) and what HTTP requests leave the app tests real user behavior and catches wiring bugs across the template, store, and router.

---

# Week 10b (Playwright) — Answers

1. **In Part D you created the events through the API, but booked through the page. Why not do everything through the page? Why not everything through the API?**
   Creating events through the UI form in every test would be slow, repetitive, and brittle—if the New Event form broke, every booking test would fail even though booking itself still worked. Conversely, doing everything through the API would skip testing the real browser UI (Vue components, form validation, routing, confirm dialogs, and `localStorage`), so arranging via the API and acting/asserting through the page gives fast, isolated tests that still verify the real user journey.

2. **The 47 Vue component tests pass with a fake API. Name one bug that only a Playwright test can find, and say why the component tests miss it.**
   A Playwright test can catch **CORS misconfiguration** (or a **mismatch between the JSON shape the real NestJS API returns and what the Vue frontend expects**, or a **broken `Authorization` header / real `confirm()` / CSS hiding a button**). The Vue component tests run in jsdom with `mockFetch`, which never makes real HTTP requests over a browser network stack, never enforces CORS headers, and returns whatever hand-written fake JSON the test author assumed the API sends.

3. **Why is `await expect(page).toHaveURL('/my-bookings')` reliable when `expect(page.url()).toContain('/my-bookings')` is not?**
   `expect(page.url()).toContain('/my-bookings')` reads the current URL synchronously once—immediately after clicking Book, before the `POST` request and Vue Router navigation have finished—so it fails or races randomly. `await expect(page).toHaveURL('/my-bookings')` is a web-first auto-retrying assertion that keeps polling the page URL until it matches (or times out), making it reliable across varying network and CPU speeds.

4. **Your test passes alone and fails when the whole suite runs. Give two possible causes and how you would find which one it is.**
   Two common causes are **shared mutable data** (another parallel test creates, modifies, or deletes the same seeded event/booking or registers the same email) and **leaked browser/auth state or missing waits under load** (e.g., an event created without cleanup breaking a card count, or timing becoming slower with multiple workers). To diagnose it, open the failed test's Playwright **trace** (`npm run report`) to inspect the DOM snapshot, network requests, and console at the moment of failure, and run the suite with `--workers=1` vs `--workers=4` (or bisect with two files at a time) to see whether it's parallel contention or test-order pollution.

5. **E2 mocks the booking request. What does that test prove, and what does it not prove?**
   E2 proves that the **Vue frontend** correctly handles a `409` JSON error response from `POST /events/:id/bookings`: it displays the API's `message` inside `[role="alert"]`, stays on the event page, and re-enables the `Book` button afterward. It does **not** prove that the real NestJS API actually enforces seat limits, returns status `409` with that exact JSON shape, or leaves the database unchanged—those require unmocked tests against the real API and database.
