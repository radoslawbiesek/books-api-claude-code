import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { drizzle } from 'drizzle-orm/node-postgres';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { BookDto } from '../src/books/dto/book.dto';
import { PaginatedBooksDto } from '../src/books/dto/paginated-books.dto';
import { booksTable } from '../src/db/schema';
import { paginationBooks, searchBooks, seedBooks, validBook } from './mock';

describe('Books (e2e)', () => {
  let app: INestApplication<App>;
  let db: ReturnType<typeof drizzle>;

  beforeAll(async () => {
    db = drizzle(process.env.DATABASE_URL!);

    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = module.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({ whitelist: true, transform: true }),
    );
    await app.init();
  });

  beforeEach(async () => {
    await db.delete(booksTable);
  });

  afterAll(async () => {
    await app.close();
    await db.$client.end();
  });

  describe('POST /books', () => {
    describe('validation', () => {
      it('rejects an empty body', () =>
        request(app.getHttpServer()).post('/books').send({}).expect(400));

      it('rejects a missing title', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, title: undefined })
          .expect(400));

      it('rejects an empty title', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, title: '' })
          .expect(400));

      it('rejects a missing author', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, author: undefined })
          .expect(400));

      it('rejects an invalid ISBN', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, isbn: 'not-an-isbn' })
          .expect(400));

      it('rejects pages = 0', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, pages: 0 })
          .expect(400));

      it('rejects a rating below 1', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, rating: 0 })
          .expect(400));

      it('rejects a rating above 5', () =>
        request(app.getHttpServer())
          .post('/books')
          .send({ ...validBook, rating: 6 })
          .expect(400));
    });

    it('creates a book and returns it with an id', async () => {
      const res = await request(app.getHttpServer())
        .post('/books')
        .send(validBook)
        .expect(201);

      const body = res.body as BookDto;
      expect(body).toMatchObject(validBook);
      expect(typeof body.id).toBe('number');
    });

    it('returns 400 on a duplicate ISBN', async () => {
      await request(app.getHttpServer())
        .post('/books')
        .send(validBook)
        .expect(201);
      await request(app.getHttpServer())
        .post('/books')
        .send(validBook)
        .expect(400);
    });
  });

  describe('GET /books', () => {
    it('returns an empty list when no books exist', async () => {
      const res = await request(app.getHttpServer()).get('/books').expect(200);
      const body = res.body as PaginatedBooksDto;
      expect(body).toEqual({ data: [], nextCursor: null });
    });

    it('returns a seeded book', async () => {
      await seedBooks(db, [validBook]);

      const res = await request(app.getHttpServer()).get('/books').expect(200);
      const body = res.body as PaginatedBooksDto;
      const [first] = body.data;

      expect(body.data).toHaveLength(1);
      expect(first).toMatchObject(validBook);
      expect(body.nextCursor).toBeNull();
    });

    describe('pagination', () => {
      beforeEach(() => seedBooks(db, paginationBooks));

      it('returns first page with nextCursor when more items exist', async () => {
        const res = await request(app.getHttpServer())
          .get('/books?limit=2')
          .expect(200);

        const body = res.body as PaginatedBooksDto;
        expect(body.data).toHaveLength(2);
        expect(body.nextCursor).not.toBeNull();
      });

      it('returns the second page using the cursor', async () => {
        const first = await request(app.getHttpServer()).get('/books?limit=2');
        const { nextCursor } = first.body as PaginatedBooksDto;

        const second = await request(app.getHttpServer())
          .get(`/books?limit=2&cursor=${nextCursor}`)
          .expect(200);

        const body = second.body as PaginatedBooksDto;
        expect(body.data).toHaveLength(1);
        expect(body.nextCursor).toBeNull();
      });

      it('sets nextCursor to null on the last page', async () => {
        const res = await request(app.getHttpServer())
          .get('/books?limit=10')
          .expect(200);

        const body = res.body as PaginatedBooksDto;
        expect(body.data).toHaveLength(3);
        expect(body.nextCursor).toBeNull();
      });
    });

    describe('search', () => {
      beforeEach(() => seedBooks(db, searchBooks));

      it('finds books by partial title match', async () => {
        const res = await request(app.getHttpServer())
          .get('/books?search=clean')
          .expect(200);

        const body = res.body as PaginatedBooksDto;
        const [first] = body.data;
        expect(body.data).toHaveLength(1);
        expect(first?.title).toBe('Clean Code');
      });

      it('finds books by partial author match', async () => {
        const res = await request(app.getHttpServer())
          .get('/books?search=thomas')
          .expect(200);

        const body = res.body as PaginatedBooksDto;
        const [first] = body.data;
        expect(body.data).toHaveLength(1);
        expect(first?.author).toBe('David Thomas');
      });

      it('search is case-insensitive', async () => {
        const res = await request(app.getHttpServer())
          .get('/books?search=CLEAN')
          .expect(200);

        const body = res.body as PaginatedBooksDto;
        expect(body.data).toHaveLength(1);
      });

      it('returns an empty list when nothing matches', async () => {
        const res = await request(app.getHttpServer())
          .get('/books?search=nonexistent')
          .expect(200);

        const body = res.body as PaginatedBooksDto;
        expect(body.data).toHaveLength(0);
        expect(body.nextCursor).toBeNull();
      });
    });
  });
});
