import type { INestApplication } from '@nestjs/common';
import type request from 'supertest';
import { startApp } from './app.js';

describe('Books (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  beforeAll(async () => ({ app, http } = await startApp()));
  afterAll(() => app.close());

  it('GET /books gives a page of books with their authors', async () => {
    const res = await http.get('/books').expect(200);
    expect(res.body).toMatchObject({ total: 300, page: 1, pageSize: 12 });
    expect(res.body.items).toHaveLength(12);
    expect(res.body.items[0]).toEqual({
      id: expect.any(Number),
      title: expect.any(String),
      genre: expect.any(String),
      year: expect.any(Number),
      author: { id: expect.any(Number), name: expect.any(String) },
      coverUrl: expect.stringMatching(/^\/covers\/\d+\.svg$/),
    });
  });

  it('GET /books sends 2 SQL queries, not 14 (Part B1)', async () => {
    const res = await http.get('/books').expect(200);
    expect(res.headers['x-query-count']).toBe('2');
  });

  it('GET /books filters by genre and by title', async () => {
    const res = await http.get('/books?genre=Languages&q=khmer').expect(200);
    expect(res.body.items[0].title).toBe('Khmer for Beginners');
    expect(res.body.items.every((b: { genre: string }) => b.genre === 'Languages')).toBe(true);
  });

  it('GET /books answers 400 for a genre that does not exist', () =>
    http.get('/books?genre=Cooking').expect(400));

  it('GET /books/1 gives the details', async () => {
    const res = await http.get('/books/1').expect(200);
    expect(res.body).toMatchObject({
      title: 'A Gentle Guide to Web Accessibility',
      genre: 'Computer Science',
      summary: expect.any(String),
    });
  });

  it('GET /books/9999 answers 404', () => http.get('/books/9999').expect(404));

  it('GET /genres gives the 8 genres with their counts', async () => {
    const res = await http.get('/genres').expect(200);
    expect(res.body).toHaveLength(8);
    expect(res.body.reduce((n: number, g: { count: number }) => n + g.count, 0)).toBe(300);
  });
});
