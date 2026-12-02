# Week 08 — Answers

1. **Give one request on the Campus Events API that returns 401 and one that returns 403. What is the difference?**
   Sending `POST /events` (or `GET /auth/me`) without an `Authorization: Bearer <token>` header—or with an invalid/expired token—returns **401 Unauthorized**. Sending `POST /events` with a valid student token (or `PATCH /events/2` with a different organiser's token) returns **403 Forbidden**. The difference is that `401` means the server does not know who you are (authentication failed or is missing), whereas `403` means it knows who you are, but your role or ownership does not allow that action (authorization failed).

2. **The database leaks. Why can the attacker not log in as Dara, even though they have her `passwordHash`? What would change if we had used SHA-256 without a salt?**
   Login requires the plaintext password because `argon2.verify(user.passwordHash, dto.password)` hashes the candidate password and compares it to the stored hash; Argon2 is one-way, intentionally slow/memory-hard, and includes a unique random salt per user, so cracking it by brute force is impractical. If we had used unsalted SHA-256, it is fast enough to test billions of guesses per second on a GPU, and precomputed rainbow tables or identical hashes for reused passwords would let an attacker recover common passwords almost immediately.

3. **The JWT payload says `"role": "STUDENT"`. A student edits it to `ORGANISER` and sends it. Which line of code refuses it, and why?**
   Line 27 of `api/src/auth/jwt-auth.guard.ts` (`const payload = await this.jwt.verifyAsync<JwtPayload>(token);`) throws an error, which is caught and turned into a `401 UnauthorizedException` on line 35. Because the JWT signature was computed using the server's secret over the original header and payload, changing `"STUDENT"` to `"ORGANISER"` invalidates the signature, and the student cannot re-sign it without knowing `JWT_SECRET`.

4. **The Vue router guard already hides `/events/new` from students. Why must the API check the role again?**
   The Vue router runs in the user's browser, where anyone can bypass the UI completely by sending HTTP requests directly (with `curl`, `fetch`, Postman, or a modified client) or by tampering with client-side JavaScript/Pinia state. Because the client cannot be trusted to enforce security, the API must verify the JWT signature and check `@Roles(['ORGANISER'])` on the server for every request.

5. **We keep the token in `localStorage`. What can an XSS attack do with it, and what would an `httpOnly` cookie change?**
   Any JavaScript running on the page during an XSS attack can call `localStorage.getItem("campus-events-token")`, read the JWT, and exfiltrate it to an attacker so they can impersonate the user from anywhere until the token expires. Storing the JWT in an `httpOnly` cookie prevents client-side JavaScript (`document.cookie`) from reading or stealing the token, while still letting the browser attach it automatically to requests (though `SameSite` or CSRF protection is then needed to guard against cross-site request forgery).
