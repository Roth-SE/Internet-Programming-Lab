# Campus Library API

```bash
npm install
npm run start:dev          # http://localhost:3000, 50,000 books
npm run explain            # how SQLite runs 4 queries of GET /books, and how long they take
npm test                   # unit tests
npm run test:e2e           # the real app with 300 books, over HTTP
```

`cp .env.example .env` (Windows: `copy .env.example .env`) only if you want to change a setting, for example
`LOG_QUERIES=true` to see every SQL query in the terminal. The watcher does not reload `.env`: restart the API.

The routes are in `docs/api-contract.md`. `requests.http` has one request for each.
