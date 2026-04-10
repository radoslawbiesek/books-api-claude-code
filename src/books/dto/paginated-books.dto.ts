import { ApiProperty } from '@nestjs/swagger';
import { BookDto } from './book.dto';

export class PaginatedBooksDto {
  @ApiProperty({ type: [BookDto], isArray: true })
  declare data: BookDto[];

  @ApiProperty({ nullable: true, type: Number })
  declare nextCursor: number | null;
}
