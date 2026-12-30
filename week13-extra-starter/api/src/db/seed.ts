import type { DatabaseSync } from 'node:sqlite';

// Made-up books and authors. The same numbers give the same data every time,
// so book 1 is always the same book for everybody in the class.

export const GENRES = [
  'Computer Science',
  'Engineering',
  'Fiction',
  'History',
  'Languages',
  'Mathematics',
  'Science',
  'Travel',
] as const;

export const AUTHOR_COUNT = 400;

// The first books are written by hand, so the demo always shows the same page
const FIRST_BOOKS = [
  ['A Gentle Guide to Web Accessibility', 'Computer Science'],
  ['Moonlight over the Mekong', 'Fiction'],
  ['Databases in Plain Words', 'Computer Science'],
  ['The Bridge Builders', 'Engineering'],
  ['Khmer for Beginners', 'Languages'],
  ['Numbers Everywhere', 'Mathematics'],
] as const;

const ADJECTIVES = [
  'Silent', 'Hidden', 'Practical', 'Modern', 'Quiet', 'Golden', 'Simple',
  'Lost', 'Bright', 'Gentle', 'Rapid', 'Ancient', 'Clever', 'Open', 'Little',
  'Endless', 'Careful', 'Wild', 'Hungry', 'Patient',
];
const NOUNS = [
  'River', 'Algorithm', 'Garden', 'Engine', 'Library', 'Island', 'Network',
  'Market', 'Theory', 'Journey', 'Teacher', 'Signal', 'Forest', 'Machine',
  'Temple', 'Harbour', 'Number', 'Kitchen', 'Planet', 'Compiler', 'Moon',
  'Bicycle', 'Lantern', 'Monsoon',
];
const PLACES = [
  'Phnom Penh', 'the North', 'the Sea', 'Tomorrow', 'the City', 'the Hills',
  'Old Siem Reap', 'the Delta', 'Small Things', 'Everyday Life',
];
const FIRST_NAMES = [
  'Sokha', 'Dara', 'Vanna', 'Chantha', 'Rithy', 'Bopha', 'Sophea', 'Vichea',
  'Maly', 'Kosal', 'Anna', 'Lucas', 'Mei', 'Kenji', 'Amara', 'Tomas',
  'Leila', 'Noah', 'Ines', 'Ravi',
];
const LAST_NAMES = [
  'Chan', 'Keo', 'Sok', 'Lim', 'Heng', 'Phan', 'Meas', 'Ouk', 'Tan', 'Yim',
  'Martin', 'Silva', 'Nguyen', 'Sato', 'Okafor', 'Novak', 'Haddad', 'Berg',
  'Costa', 'Rao',
];
const SENTENCES = [
  'A clear and friendly introduction, with many small examples.',
  'Written for students who want to understand the ideas, not only use them.',
  'Each chapter ends with exercises and short answers.',
  'The author tells the story through the people who lived it.',
  'Full of drawings, maps and tables that make hard parts easy.',
  'A favourite of the reading club since it arrived in the library.',
  'Short chapters that you can read between two classes.',
  'It starts slowly, then you cannot stop reading.',
];

// A small random number generator that always gives the same numbers for the same seed
function random(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function seed(db: DatabaseSync, bookCount: number): void {
  const rnd = random(13);
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rnd() * list.length)]!;

  db.exec('BEGIN');
  const addAuthor = db.prepare('INSERT INTO authors (id, name) VALUES (?, ?)');
  for (let id = 1; id <= AUTHOR_COUNT; id++) {
    addAuthor.run(id, `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`);
  }

  const addBook = db.prepare(
    `INSERT INTO books (id, title, authorId, genre, year, copies, summary)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  for (let id = 1; id <= bookCount; id++) {
    const first = FIRST_BOOKS[id - 1];
    const title = first
      ? first[0]
      : rnd() < 0.5
        ? `The ${pick(ADJECTIVES)} ${pick(NOUNS)}`
        : `${pick(ADJECTIVES)} ${pick(NOUNS)}s of ${pick(PLACES)}`;
    const genre = first ? first[1] : pick(GENRES);
    const summary = [pick(SENTENCES), pick(SENTENCES), pick(SENTENCES)].join(' ');
    addBook.run(
      id,
      title,
      1 + Math.floor(rnd() * AUTHOR_COUNT),
      genre,
      1960 + Math.floor(rnd() * 66),
      1 + Math.floor(rnd() * 3),
      summary,
    );
  }
  db.exec('COMMIT');
}
