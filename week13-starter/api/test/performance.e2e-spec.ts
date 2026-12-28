import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { rm } from 'node:fs/promises';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/setup.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { resetDatabase } from '../prisma/seed-data.js';

// A real 1x1 pixel PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);

// Week 13: compression, HTTP caching and indexes
describe('Performance (e2e)', () => {
  let app: NestExpressApplication;
  let http: ReturnType<typeof request>;
  let prisma: PrismaService;

  beforeEach(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app);
    await app.listen(0);
    http = request(app.getHttpServer());
    prisma = app.get(PrismaService);
    await resetDatabase(prisma);
  });
  afterEach(() => app.close());
  afterAll(() => rm(process.env.UPLOAD_DIR!, { recursive: true, force: true }));

  async function bearer(email: string, password: string): Promise<string> {
    const res = await http
      .post('/auth/login')
      .send({ email, password })
      .expect(200);
    return `Bearer ${res.body.accessToken}`;
  }

  describe('compression', () => {
    it('gzips the event list when the client accepts gzip', async () => {
      const res = await http
        .get('/events')
        .set('Accept-Encoding', 'gzip')
        .expect(200);
      expect(res.headers['content-encoding']).toBe('gzip');
      // supertest unzips it again: the data is unchanged
      expect(res.body.items).toHaveLength(6);
    });

    it('sends plain JSON to a client that does not accept gzip', async () => {
      const res = await http
        .get('/events')
        .set('Accept-Encoding', 'identity')
        .expect(200);
      expect(res.headers['content-encoding']).toBeUndefined();
    });

    it('does not bother with small responses (under 1 kB)', async () => {
      const res = await http
        .get('/events/1')
        .set('Accept-Encoding', 'gzip')
        .expect(200);
      expect(res.headers['content-encoding']).toBeUndefined();
    });
  });

  describe('HTTP caching', () => {
    it('public event data must be revalidated, and has an ETag', async () => {
      const res = await http.get('/events/1').expect(200);
      expect(res.headers['cache-control']).toBe('no-cache');
      expect(res.headers.etag).toMatch(/^W\/".+"$/);
      const list = await http.get('/events').expect(200);
      expect(list.headers['cache-control']).toBe('no-cache');
    });

    it('answers 304 with no body when the ETag still matches', async () => {
      const first = await http.get('/events/1').expect(200);
      const again = await http
        .get('/events/1')
        .set('If-None-Match', first.headers.etag!)
        .expect(304);
      expect(again.text).toBeFalsy();
    });

    it('a booking changes the event, so the old ETag gets a full 200 again', async () => {
      const first = await http.get('/events/1').expect(200);
      const auth = await bearer('dara@example.edu', 'student-pass');
      await http
        .post('/events/1/bookings')
        .set('Authorization', auth)
        .send({ seats: 1 })
        .expect(201);
      const again = await http
        .get('/events/1')
        .set('If-None-Match', first.headers.etag!)
        .expect(200);
      expect(again.body.booked).toBe(first.body.booked + 1);
    });

    it('personal data is never stored: my bookings and /auth/me', async () => {
      const auth = await bearer('dara@example.edu', 'student-pass');
      const bookings = await http
        .get('/bookings')
        .set('Authorization', auth)
        .expect(200);
      expect(bookings.headers['cache-control']).toBe('private, no-store');
      const me = await http.get('/auth/me').set('Authorization', auth).expect(200);
      expect(me.headers['cache-control']).toBe('private, no-store');
    });

    it('uploaded pictures can be kept for a year: their name never changes', async () => {
      const auth = await bearer('organiser@example.edu', 'organiser-pass');
      const res = await http
        .post('/events/1/image')
        .set('Authorization', auth)
        .attach('image', PNG, 'photo.png')
        .expect(201);
      const img = await http.get(res.body.imageUrl).expect(200);
      expect(img.headers['cache-control']).toBe(
        'public, max-age=31536000, immutable',
      );
    });
  });

  describe('indexes', () => {
    it('the migration created the indexes the list queries need', async () => {
      const rows = await prisma.$queryRaw<{ indexname: string }[]>`
        SELECT indexname FROM pg_indexes WHERE tablename = 'Event'`;
      expect(rows.map((r) => r.indexname)).toEqual(
        expect.arrayContaining([
          'Event_startsAt_idx',
          'Event_category_startsAt_idx',
          'Event_title_idx',
          'Event_organiserId_idx',
        ]),
      );
    });
  });
});
