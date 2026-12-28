// Week 13: fills the database with many events, so slow queries become visible.
// Run with: npm run db:seed-many            (50,000 events)
//       or: npm run db:seed-many -- 200000
// Six events are too few to measure anything: PostgreSQL reads a tiny table
// from start to end whatever indexes you have.
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';
import { resetDatabase } from './seed-data.js';

const count = Number(process.argv[2] ?? 50_000);
// Like real data, not evenly spread: sport events and the Coding Club's events are rare
const categories = ['talk', 'workshop', 'social'] as const;
const places = ['Amphi A', 'Amphi B', 'Lab 1', 'Lab 3', 'Student Hall', 'Main field'];
const DAY = 24 * 60 * 60 * 1000;
const start = Date.parse('2026-09-01T08:00:00.000Z');

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

await resetDatabase(prisma); // the 3 seed users and 6 seed events first

// createMany sends one INSERT per batch instead of one per row
for (let done = 0; done < count; done += 5_000) {
  const n = Math.min(5_000, count - done);
  await prisma.event.createMany({
    data: Array.from({ length: n }, (_, k) => {
      const i = done + k;
      const capacity = 20 + (i % 9) * 10;
      return {
        title: `Event ${i + 1}`,
        category: i % 50 === 0 ? 'sport' : categories[i % categories.length]!,
        // spread over two years, at different hours
        startsAt: new Date(start + (i % 730) * DAY + (i % 10) * 3_600_000),
        location: places[i % places.length]!,
        capacity,
        booked: (i * 7) % capacity,
        description: 'Generated for the performance practice.',
        organiserId: i % 100 === 0 ? 2 : 1, // 1 in 100 belongs to the Coding Club
      };
    }),
  });
}

// Fresh statistics, so the planner knows how big the table is now
await prisma.$executeRaw`ANALYZE "Event"`;
console.log(`The database now holds ${await prisma.event.count()} events`);
await prisma.$disconnect();
