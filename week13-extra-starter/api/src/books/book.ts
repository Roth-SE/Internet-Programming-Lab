// What the API sends for a book

export interface BookSummary {
  id: number;
  title: string;
  genre: string;
  year: number;
  author: { id: number; name: string };
  // A picture in the web app's public/covers folder
  coverUrl: string;
}

export interface BookDetail extends BookSummary {
  summary: string;
  copies: number;
  available: number;
}

export interface Page<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

// One row of the books table, with the author's name
export interface BookRow {
  id: number;
  title: string;
  genre: string;
  year: number;
  authorId: number;
  authorName: string;
}

export const COVER_COUNT = 12;

export function toBookSummary(row: BookRow): BookSummary {
  return {
    id: row.id,
    title: row.title,
    genre: row.genre,
    year: row.year,
    author: { id: row.authorId, name: row.authorName },
    coverUrl: `/covers/${((row.id - 1) % COVER_COUNT) + 1}.svg`,
  };
}
