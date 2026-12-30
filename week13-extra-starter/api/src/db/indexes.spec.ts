import { Database } from './database.js';
import { INDEXES } from './indexes.js';

// Part B2: the same queries as npm run explain.
// SCAN books = reads every row. SEARCH = uses an index to find the rows.
// USE TEMP B-TREE FOR ORDER BY = has to sort all matching rows first.
describe('indexes (Part B2)', () => {
  let db: Database;
  beforeAll(() => {
    db = new Database({ books: 2000, indexes: INDEXES });
  });
  afterAll(() => db.close());

  const plan = (sql: string, ...params: string[]) => db.plan(sql, ...params).join(' | ');

  it('Q1: counting one genre uses an index', () => {
    expect(plan('SELECT count(*) FROM books WHERE genre = ?', 'Fiction')).toMatch(
      /SEARCH books USING (COVERING )?INDEX/,
    );
  });

  it('Q2: the first page by title is read in order, without sorting', () => {
    const p = plan('SELECT id, title FROM books ORDER BY title, id LIMIT 12');
    expect(p).toMatch(/INDEX/);
    expect(p).not.toMatch(/TEMP B-TREE/);
  });

  it('Q3: one genre by title uses an index and does not sort', () => {
    const p = plan(
      'SELECT id, title FROM books WHERE genre = ? ORDER BY title, id LIMIT 12',
      'Fiction',
    );
    expect(p).toMatch(/SEARCH books USING (COVERING )?INDEX/);
    expect(p).not.toMatch(/TEMP B-TREE/);
  });

  it('Q4: a search with % at the start still reads every row (no index can help)', () => {
    expect(plan('SELECT count(*) FROM books WHERE title LIKE ?', '%moon%')).toMatch(/SCAN books/);
  });

  it('there are not more than 3 indexes: each one slows down every INSERT', () => {
    expect(INDEXES.length).toBeGreaterThan(0);
    expect(INDEXES.length).toBeLessThanOrEqual(3);
  });
});
