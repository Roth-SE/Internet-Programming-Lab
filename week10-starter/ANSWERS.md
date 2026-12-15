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
