import { sql } from 'drizzle-orm';
import { index, integer, pgTable, serial, text } from 'drizzle-orm/pg-core';

export const booksTable = pgTable(
  'books',
  {
    id: serial('id').primaryKey(),
    title: text('title').notNull(),
    author: text('author').notNull(),
    isbn: text('isbn').notNull().unique(),
    pages: integer('pages').notNull(),
    rating: integer('rating').notNull(),
  },
  () => [
    index('books_search_trgm_idx').using(
      'gin',
      sql`lower("author" || ' ' || "title") gin_trgm_ops`,
    ),
  ],
);

export type Book = typeof booksTable.$inferSelect;
export type NewBook = typeof booksTable.$inferInsert;
