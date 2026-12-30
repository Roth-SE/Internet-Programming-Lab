// The tables. The API builds a new database in memory each time it starts,
// so there is nothing to install and nothing to migrate.
export const SCHEMA = `
  CREATE TABLE authors (
    id    INTEGER PRIMARY KEY,
    name  TEXT NOT NULL
  );

  CREATE TABLE books (
    id        INTEGER PRIMARY KEY,
    title     TEXT NOT NULL,
    authorId  INTEGER NOT NULL REFERENCES authors(id),
    genre     TEXT NOT NULL,
    year      INTEGER NOT NULL,
    copies    INTEGER NOT NULL,
    summary   TEXT NOT NULL
  );

  CREATE TABLE reservations (
    id         INTEGER PRIMARY KEY,
    bookId     INTEGER NOT NULL REFERENCES books(id),
    studentId  TEXT NOT NULL,
    createdAt  TEXT NOT NULL
  );
`;
