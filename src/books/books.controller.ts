import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { BooksService } from './books.service';
import { BookDto } from './dto/book.dto';
import { CreateBookDto } from './dto/create-book.dto';
import { ListBooksDto } from './dto/list-books.dto';
import { PaginatedBooksDto } from './dto/paginated-books.dto';

@ApiTags('books')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Add a book' })
  @ApiCreatedResponse({ type: BookDto })
  @ApiBadRequestResponse({
    description: 'Validation failed or ISBN already exists',
  })
  create(@Body() dto: CreateBookDto): Promise<BookDto> {
    return this.booksService.create(dto);
  }

  @Get()
  @ApiOperation({
    summary: 'List books with optional search and cursor pagination',
  })
  @ApiOkResponse({ type: PaginatedBooksDto })
  list(@Query() dto: ListBooksDto): Promise<PaginatedBooksDto> {
    return this.booksService.list(dto);
  }
}
