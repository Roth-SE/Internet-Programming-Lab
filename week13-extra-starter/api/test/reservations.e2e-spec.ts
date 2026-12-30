import type { INestApplication } from '@nestjs/common';
import type request from 'supertest';
import { startApp } from './app.js';

// Complete in the starter: the API behind the reservation form of Part D
describe('Reservations (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  beforeEach(async () => ({ app, http } = await startApp()));
  afterEach(() => app.close());

  it('reserves a book, and the student sees it in their list', async () => {
    const res = await http
      .post('/reservations')
      .send({ bookId: 2, studentId: 'e20230001' })
      .expect(201);
    expect(res.body).toMatchObject({ bookId: 2, title: 'Moonlight over the Mekong' });
    const list = await http.get('/reservations?studentId=e20230001').expect(200);
    expect(list.body).toHaveLength(1);
    const other = await http.get('/reservations?studentId=e20239999').expect(200);
    expect(other.body).toEqual([]);
  });

  it('answers 400 with a clear message for a wrong student ID', async () => {
    const res = await http
      .post('/reservations')
      .send({ bookId: 2, studentId: '1234' })
      .expect(400);
    expect(res.body.message).toEqual([
      'Student ID must be the letter e and 8 digits, for example e20230001',
    ]);
  });

  it('answers 404 for a book that does not exist', () =>
    http.post('/reservations').send({ bookId: 9999, studentId: 'e20230001' }).expect(404));

  it('answers 409 when every copy is reserved', async () => {
    const { body } = await http.get('/books/3').expect(200);
    for (let i = 0; i < body.copies; i++) {
      await http.post('/reservations').send({ bookId: 3, studentId: 'e20230001' }).expect(201);
    }
    const res = await http
      .post('/reservations')
      .send({ bookId: 3, studentId: 'e20230002' })
      .expect(409);
    expect(res.body.message).toBe('All copies of this book are reserved');
  });
});
