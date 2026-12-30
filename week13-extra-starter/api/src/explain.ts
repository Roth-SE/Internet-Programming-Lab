// npm run explain
// Builds the same database as the API (50,000 books, the indexes of
// src/db/indexes.ts), then shows for 4 queries of GET /books how SQLite runs
// them and how long they take. Run it before and after Part B2.
import { Database } from './db/database.js';
import { INDEXES } from './db/indexes.js';

const books = Number(process.env.SEED_BOOKS ?? 50000);
const db = new Database({ books, indexes: INDEXES });

const QUERIES: { name: string; sql: string; params: string[] }[] = [
  {
    name: 'Q1 count one genre',
    sql: "SELECT count(*) FROM books WHERE genre = ?",
    params: ['Fiction'],
  },
  {
    name: 'Q2 first page, by title',
    sql: 'SELECT id, title FROM books ORDER BY title, id LIMIT 12',
    params: [],
  },
  {
    name: 'Q3 one genre, first page, by title',
    sql: 'SELECT id, title FROM books WHERE genre = ? ORDER BY title, id LIMIT 12',
    params: ['Fiction'],
  },
  {
    name: 'Q4 count the titles with a word in them',
    sql: 'SELECT count(*) FROM books WHERE title LIKE ?',
    params: ['%moon%'],
  },
];

console.log(`${books} books, ${INDEXES.length} index(es) in src/db/indexes.ts\n`);
for (const q of QUERIES) {
  // Run it 50 times and take the average: one run is too fast to measure well
  const runs = 50;
  const start = performance.now();
  for (let i = 0; i < runs; i++) db.all(q.sql, ...q.params);
  const ms = (performance.now() - start) / runs;
  console.log(q.name);
  console.log(`  ${q.sql}`);
  for (const step of db.plan(q.sql, ...q.params)) console.log(`  plan: ${step}`);
  console.log(`  time: ${ms.toFixed(2)} ms\n`);
}
console.log('SCAN books = reads every row. SEARCH ... USING INDEX = jumps to the right rows.');
console.log('USE TEMP B-TREE FOR ORDER BY = sorts all matching rows before it can take the first 12.');
db.close();
