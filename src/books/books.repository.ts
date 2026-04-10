import { Inject, Injectable } from '@nestjs/common';

import { and, desc, lt, sql, SQL } from 'drizzle-orm';
import { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DRIZZLE } from '../db/database.module';
import * as schema from '../db/schema';
import { booksTable, NewBook } from '../db/schema';
import { DuplicateIsbnError } from './errors/duplicate-isbn.error';
import { ListBooksDto } from './dto/list-books.dto';

const PG_UNIQUE_VIOLATION = '23505';

@Injectable()
export class BooksRepository {
  constructor(
    @Inject(DRIZZLE) private readonly db: NodePgDatabase<typeof schema>,
  ) {}

  async insert(data: NewBook) {
    try {
      const [book] = await this.db.insert(booksTable).values(data).returning();

      return book;
    } catch (err: unknown) {
      const code = err as { code?: string; cause?: { code?: string } };
      if (
        code.code === PG_UNIQUE_VIOLATION ||
        code.cause?.code === PG_UNIQUE_VIOLATION
      ) {
        throw new DuplicateIsbnError();
      }
      throw err;
    }
  }

  async find(dto: ListBooksDto) {
    const limit = dto.limit ?? 20;
    const conditions: (SQL | undefined)[] = [];

    if (dto.cursor) {
      conditions.push(lt(booksTable.id, dto.cursor));
    }

    if (dto.search) {
      conditions.push(
        sql`lower(${booksTable.author} || ' ' || ${booksTable.title}) LIKE ${`%${dto.search.toLowerCase()}%`}`,
      );
    }

    return this.db
      .select()
      .from(booksTable)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(booksTable.id))
      .limit(limit + 1);
  }
}
