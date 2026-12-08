# Week 09 — Answers

1. **Why does Prisma's `contains` stop SQL injection, when the hand-written query did not? What does the database receive in each case?**
   In the hand-written `$queryRawUnsafe` query, user input was concatenated directly into the SQL string, so the database received a single SQL command where quotes and SQL keywords like `' OR '1'='1` or `; DROP TABLE "Event"; --` were parsed as SQL syntax. With Prisma's `contains`, Prisma sends a **parameterized query** (`... ILIKE $1`) with the search string passed separately as a parameter value. Because SQL parsing happens before parameter binding, PostgreSQL always treats `$1` as literal text data and never as executable SQL.

2. **The API has a `ValidationPipe` with `whitelist: true`. Why did it not stop the `role` field, and what change made it stop it?**
   `ValidationPipe` only strips or rejects properties that are **not** declared on the DTO class, and `RegisterDto` explicitly declared `role?: 'STUDENT' | 'ORGANISER'`, so `role` was considered whitelisted. Removing `role` from `RegisterDto` (and removing `role: dto.role` from `AuthService.register`) made `ValidationPipe` (`forbidNonWhitelisted: true`) reject any request containing `"role"` with `400 Bad Request`.

3. **Our API takes the token from the `Authorization` header, not from a cookie. Why does that protect us from CSRF? What would we need if we moved the token to a cookie?**
   Browsers automatically attach cookies to cross-site requests (like a hidden `<form>` or `fetch` from an attacker's site), whereas custom `Authorization: Bearer <token>` headers are never sent automatically by the browser and must be added explicitly by our own JavaScript. If we moved the token into a cookie, we would need **CSRF protection**, such as setting `SameSite=Lax` (or `Strict`) on the cookie and/or requiring an anti-CSRF token header verified by the server.

4. **The CORS test still gets a `200` from the evil origin. So what does CORS protect, and what does it not protect?**
   CORS is enforced by **the user's browser**, not the server: when `Access-Control-Allow-Origin` does not match `https://evil.example`, the browser blocks JavaScript on that malicious page from reading the response (protecting a logged-in user's data from rogue websites). CORS does **not** protect the API itself from non-browser clients like `curl`, Postman, or an attacker's backend server, because those clients ignore CORS headers—so authentication and authorization must still be checked on the server.

5. **Behind Nginx on the VPS every request comes from `127.0.0.1`. What happens to the rate limit, and how do you fix it?**
   Because `@nestjs/throttler` keys rate limits by `req.ip` by default, every user behind Nginx shares the same `127.0.0.1` bucket—so 5 failed logins by one user (or 5 normal registrations) would lock out **everyone** on the site. To fix it, configure Nginx to forward the real client IP (`X-Forwarded-For` / `X-Real-IP`) and enable `trust proxy` on the Express/Nest app (`app.set('trust proxy', 1)` in `main.ts` / Express adapter) so `req.ip` reflects the actual client IP.
