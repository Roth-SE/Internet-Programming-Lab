# Week 12 Answers

1. **Polling vs. Server-Sent Events vs. WebSockets**
   Polling repeatedly sends HTTP requests on a timer, which wastes bandwidth and adds delay; Server-Sent Events (SSE) keeps one HTTP connection open for one-way server-to-browser updates; WebSockets open a full-duplex two-way connection over TCP. Without `socket.io`, I would pick **Server-Sent Events (SSE)** because live seat counts only need one-way updates from the server, and browsers support it natively via `EventSource` with automatic reconnection and no extra library.

2. **Why data is changed only via HTTP and the socket only announces changes**
   First, keeping all writes on HTTP lets the API reuse its existing JWT/role guards, DTO validation, rate limiting, status codes, and Swagger documentation instead of duplicating that logic in WebSocket handlers. Second, it keeps the app resilient: the database and HTTP endpoints stay the single source of truth, so bookings and cancellations still work even if the socket disconnects or drops a message.

3. **Forged token connecting as anonymous**
   An anonymous socket still receives the public **`seats`** broadcasts (sent to every connected client), since seat counts are public. It can never receive **`notification`** messages, because those are sent only to `user:<id>` rooms and `handleConnection` only joins a room after `jwt.verifyAsync()` succeeds.

4. **Two API servers behind a load balancer**
   By default, socket.io stores rooms and connections only in each process's memory, so when server 1 emits `seats` and `notification` after Dara's booking, server 2 never hears about it and the organiser receives nothing. The usual fix is to add a shared pub/sub **adapter** (such as `@socket.io/redis-adapter` backed by Redis) so events emitted on server 1 are broadcast to all API instances, allowing server 2 to deliver them to the organiser's socket.

5. **Server restarts at 10:59 and misses the 11:00 reminder job**
   Because the job only checks the `(23h, 24h]` window once an hour, events that fell in the 11:00 window are permanently skipped—by the 12:00 run they are less than 23 hours away, so those students never get a reminder. A persistent **job queue** (e.g. BullMQ with Redis or a database-backed queue) stores each reminder job durably, so if the server is down at 11:00 the job remains pending and runs as soon as the server restarts (and can retry on failure).
