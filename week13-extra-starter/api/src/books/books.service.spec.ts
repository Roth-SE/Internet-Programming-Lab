import { Database } from '../db/database.js';
import { INDEXES } from '../db/indexes.js';
import { BooksService } from './books.service.js';
import { ListBooksQuery } from './dto/list-books.query.js';

function query(extra: Partial<ListBooksQuery> = {}): ListBooksQuery {
  return Object.assign(new ListBooksQuery(), extra);
}

describe('BooksService', () => {
  let db: Database;
  let books: BooksService;

  beforeEach(() => {
    db = new Database({ books: 200, indexes: INDEXES });
    books = new BooksService(db);
  });
  afterEach(() => db.close());

  describe('list() (Part B1: the N+1 problem)', () => {
    it('gives each book its author', () => {
      const page = books.list(query({ pageSize: 12 }));
      expect(page.items).toHaveLength(12);
      for (const book of page.items) {
        // The same author as in the authors table
        const author = db.get<{ name: string }>(
          'SELECT name FROM authors WHERE id = ?',
          book.author.id,
        );
        expect(book.author.name).toBe(author!.name);
      }
    });

    it('sends 2 queries for a page of 12 books (count + page), not 1 + 1 + 12', () => {
      const before = db.queryCount;
      books.list(query({ pageSize: 12 }));
      expect(db.queryCount - before).toBe(2);
    });

    it('still sends 2 queries for a page of 50 books', () => {
      const before = db.queryCount;
      books.list(query({ pageSize: 50 }));
      expect(db.queryCount - before).toBe(2);
    });

    it('sorts by title and keeps the filters and the paging', () => {
      const page = books.list(query({ genre: 'Fiction', page: 2, pageSize: 5 }));
      expect(page.items.every((b) => b.genre === 'Fiction')).toBe(true);
      const titles = page.items.map((b) => b.title);
      expect(titles).toEqual([...titles].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
      expect(page).toMatchObject({ page: 2, pageSize: 5 });
      expect(page.total).toBeGreaterThan(10);
    });
  });

  it('findOne() gives the details and how many copies are free', () => {
    const book = books.findOne(1);
    expect(book).toMatchObject({
      id: 1,
      title: 'A Gentle Guide to Web Accessibility',
      coverUrl: '/covers/1.svg',
    });
    expect(book.available).toBe(book.copies);
    expect(() => books.findOne(9999)).toThrow('No book with id 9999');
  });
});
