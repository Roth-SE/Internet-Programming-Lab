// Indexes, created when the API starts (after the books are added).
// Each one makes some reads faster, and every INSERT and UPDATE a little slower.
export const INDEXES: readonly string[] = [
  // TODO B2: run `npm run explain` first and write down the plans and times.
  // Then add 2 indexes here, one string each, for example:
  //   'CREATE INDEX books_title ON books (title)',
  // 1. one for the list sorted by title (Q2)
  // 2. one for "one genre, sorted by title" (Q1 and Q3): an index on two columns, (genre, title)
  // Run `npm run explain` again and compare.
  'CREATE INDEX books_title ON books (title)',
  'CREATE INDEX books_genre_title ON books (genre, title)',
];
