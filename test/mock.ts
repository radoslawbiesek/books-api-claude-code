import { drizzle } from 'drizzle-orm/node-postgres';
import { booksTable, NewBook } from '../src/db/schema';

type Db = ReturnType<typeof drizzle>;

export const validBook: NewBook = {
  title: 'The Pragmatic Programmer',
  author: 'David Thomas',
  isbn: '9780135957059',
  pages: 352,
  rating: 5,
};

export const paginationBooks: NewBook[] = [
  { ...validBook, isbn: '9780135957059', title: 'Book A' },
  { ...validBook, isbn: '9780201633610', title: 'Book B' },
  { ...validBook, isbn: '9780132350884', title: 'Book C' },
];

export const searchBooks: NewBook[] = [
  {
    ...validBook,
    isbn: '9780135957059',
    title: 'Clean Code',
    author: 'Robert Martin',
  },
  {
    ...validBook,
    isbn: '9780201633610',
    title: 'The Pragmatic Programmer',
    author: 'David Thomas',
  },
];

export async function seedBooks(db: Db, data: NewBook[]) {
  await db.insert(booksTable).values(data);
}
