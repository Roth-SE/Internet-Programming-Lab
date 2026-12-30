import type { INestApplication } from '@nestjs/common';
import type request from 'supertest';
import { startApp } from './app.js';

describe('Fewer bytes and fewer requests (e2e)', () => {
  let app: INestApplication;
  let http: ReturnType<typeof request>;
  beforeAll(async () => ({ app, http } = await startApp()));
  afterAll(() => app.close());

  describe('Part B3: compression', () => {
    it('gzips a big answer when the browser accepts gzip', async () => {
      const res = await http
        .get('/books?pageSize=50')
        .set('Accept-Encoding', 'gzip')
        .expect(200);
      expect(res.headers['content-encoding']).toBe('gzip');
      expect(res.body.items).toHaveLength(50); // supertest unzips it for us
    });

    it('does not gzip a small answer (under 1 kB)', async () => {
      const res = await http.get('/books/1').set('Accept-Encoding', 'gzip').expect(200);
      expect(res.headers['content-encoding']).toBeUndefined();
    });
  });

  describe('Part B4: Cache-Control', () => {
    it('GET /genres may be kept for a day', async () => {
      const res = await http.get('/genres').expect(200);
      expect(res.headers['cache-control']).toBe('public, max-age=86400');
    });

    it('GET /books and GET /books/1 may be kept, but must be checked first', async () => {
      expect((await http.get('/books').expect(200)).headers['cache-control']).toBe('no-cache');
      expect((await http.get('/books/1').expect(200)).headers['cache-control']).toBe('no-cache');
    });

    it('GET /reservations (personal) is never stored', async () => {
      const res = await http.get('/reservations?studentId=e20230001').expect(200);
      expect(res.headers['cache-control']).toBe('private, no-store');
    });

    it('a second GET /books/1 with the ETag answers 304 Not Modified, without a body', async () => {
      const first = await http.get('/books/1').expect(200);
      expect(first.headers.etag).toBeDefined();
      const second = await http
        .get('/books/1')
        .set('If-None-Match', first.headers.etag!)
        .expect(304);
      expect(second.text ?? '').toBe('');
    });
  });
});
