# Campus Events API (week 13)

Week 12 plus performance work: gzip compression, `Cache-Control` headers with ETags (`src/common/cache-control.ts`), and three indexes found with `EXPLAIN ANALYZE` (migration `20261110090000_performance_indexes`). `docs/performance.md` has the measurements. Week 12 added real time: a socket.io gateway (`src/realtime/`) and an hourly reminder job. Swagger documentation at http://localhost:3000/docs.

```bash
cp .env.example .env         # set JWT_SECRET
docker compose up -d
npm install
npx prisma migrate dev
npx prisma db seed
npm run start:dev            # http://localhost:3000
npm run test:e2e
npm run db:seed-many         # 50,000 events, to measure queries (npm run db:seed puts the 6 back)
```

- The API contract is in `docs/api-contract.md`; `requests.http` logs in and calls the protected routes.
- `src/auth/` holds the login code: the service, the JWT guard, the roles guard and `@CurrentUser()`.
