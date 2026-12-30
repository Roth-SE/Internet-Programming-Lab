# Campus Library API

All answers are JSON. Errors have the NestJS shape: `{ "statusCode": 400, "message": [...], "error": "Bad Request" }`.
Every answer has an `X-Query-Count` header: how many SQL queries the request sent.

| Route | Answer | Cache-Control (after Part B4) |
| --- | --- | --- |
| `GET /genres` | `[{ "name": "Fiction", "count": 6211 }, ...]` (8 genres) | `public, max-age=86400` |
| `GET /books?genre=&q=&page=1&pageSize=12` | `{ items: BookSummary[], total, page, pageSize }`, sorted by title. `pageSize` 1 to 50 | `no-cache` |
| `GET /books/:id` | `BookDetail`, or 404 | `no-cache` |
| `POST /reservations` | body `{ bookId, studentId }`. 201 with the reservation; 400 wrong student ID; 404 no such book; 409 no copy left | |
| `GET /reservations?studentId=e20230001` | `[{ id, bookId, title, studentId, createdAt }]`, newest first | `private, no-store` |

```ts
interface BookSummary {
  id: number;
  title: string;
  genre: string;
  year: number;
  author: { id: number; name: string };
  coverUrl: string; // "/covers/1.svg" to "/covers/12.svg", served by the web app
}

interface BookDetail extends BookSummary {
  summary: string;
  copies: number;
  available: number; // copies - reservations
}
```

A student ID is the letter `e` and 8 digits, for example `e20230001`. There is no login: this practice is
about speed and accessibility, not security.

The database is SQLite, in memory: it is built again (50,000 books) each time the API starts, so
reservations are lost on a restart.
