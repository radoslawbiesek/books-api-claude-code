import { BadRequestException, Injectable } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { BooksRepository } from './books.repository';
import { BookDto } from './dto/book.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { ListBooksDto } from './dto/list-books.dto';
import { PaginatedBooksDto } from './dto/paginated-books.dto';
import { DuplicateIsbnError } from './errors/duplicate-isbn.error';

@Injectable()
export class BooksService {
  constructor(private readonly booksRepository: BooksRepository) {}

  async create(dto: CreateBookDto): Promise<BookDto> {
    try {
      const book = await this.booksRepository.insert(dto);
      return plainToInstance(BookDto, book);
    } catch (err: unknown) {
      if (err instanceof DuplicateIsbnError) {
        throw new BadRequestException(err.message);
      }

      throw err;
    }
  }

  async list(dto: ListBooksDto): Promise<PaginatedBooksDto> {
    const limit = dto.limit ?? 20;
    const rows = await this.booksRepository.find(dto);

    const hasMore = rows.length > limit;
    const data = hasMore ? rows.slice(0, limit) : rows;
    const nextCursor = hasMore ? (data.at(-1)?.id ?? null) : null;

    return plainToInstance(PaginatedBooksDto, {
      data: plainToInstance(BookDto, data),
      nextCursor,
    });
  }
}
