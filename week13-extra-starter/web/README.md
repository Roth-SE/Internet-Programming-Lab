# Campus Library web app

```bash
npm install
npm run dev                # http://localhost:5173, for working on the code
npm run build              # shows the size of each file of the first download
npm run preview            # serves the build on http://localhost:5173: run Lighthouse on this one
npm test                   # all tests; npm test -- BookCard runs only tests/BookCard.test.ts
```

The API must run on http://localhost:3000 (or set `VITE_API_URL`).
