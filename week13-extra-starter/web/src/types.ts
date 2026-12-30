// The same shapes as the API (api/docs/api-contract.md)

export interface BookSummary {
  id: number;
  title: string;
  genre: string;
  year: number;
  author: { id: number; name: string };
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

export interface Genre {
  name: string;
  count: number;
}

export interface Reservation {
  id: number;
  bookId: number;
  title: string;
  studentId: string;
  createdAt: string;
}
