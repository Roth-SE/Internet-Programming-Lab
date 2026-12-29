# Week 12 Extra — Explain It

1. **POST /jobs answers 202 Accepted, not 201 Created. What does 202 promise, and what would go wrong if the request waited until the job was printed?**

   `202 Accepted` promises that the server has received and queued the job for processing, not that the work is finished (it could still fail later). If `POST /jobs` waited until printing finished, long jobs or slow retries would tie up HTTP connections and risk browser or proxy timeouts. The UI would also appear frozen instead of showing live progress, and users might retry and accidentally submit duplicate jobs.

2. **live.ts loads the list in the open listener, after the stream is connected. What could the page miss if it loaded the list first and opened the stream after? Why does the store compare version before it replaces a job?**

   If the page fetched `GET /jobs` first and opened the SSE stream afterward, any job created, updated, or removed in the gap between the two requests would be missed. Opening the stream first guarantees live events are captured right away, and loading the list on `open` fills in the existing state. Because the `GET /jobs` response and SSE messages travel over separate connections and can arrive out of order, comparing `version` ensures an older snapshot never overwrites a newer update that already arrived on the stream.

3. **This app uses Server-Sent Events, the main practice used socket.io. Why are SSE enough here? Give one feature that would make you switch to WebSockets.**

   SSE are enough here because live updates only flow one way — from the server to the browser — while occasional client actions like submitting or cancelling a job work cleanly with standard `POST` and `DELETE` HTTP requests. SSE also run over plain HTTP with built-in automatic reconnection in `EventSource`, making them simpler than WebSockets. You would switch to WebSockets if the app needed frequent, low-latency two-way (or binary) communication from the client as well, such as live collaborative editing, real-time chat with typing indicators, or interactive streaming controls.

4. **Why wait longer after each failure (exponential backoff) instead of retrying at once? Think of a mail server that is down and 200 jobs that all retry together.**

   If a mail server is down or overloaded and 200 jobs all retry immediately, they hit the struggling server in a synchronized burst ("thundering herd") that can keep it from recovering while wasting your own worker capacity. Exponential backoff (1 s, 2 s, 4 s, …) gives the failing service breathing room to come back online and reduces pressure over time. Transient glitches still recover quickly on the first short retry, while longer outages stop hammering the server.

5. **The API restarts while 3 jobs are waiting. What happens to them? What would a real job queue (for example BullMQ with Redis, lecture slide 22) change?**

   Because `JobsStore` keeps all jobs only in memory, restarting the API permanently loses those 3 waiting jobs, and reconnecting browsers see an empty list. A real job queue like BullMQ with Redis persists jobs outside the Node.js process, so they survive restarts and are automatically resumed when the worker comes back up. It also lets multiple workers share the same queue safely without printing a job twice, and handles retries and backoff out of the box.
