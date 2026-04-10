import { ApiProperty } from '@nestjs/swagger';

export class BookDto {
  @ApiProperty()
  declare id: number;

  @ApiProperty()
  declare title: string;

  @ApiProperty()
  declare author: string;

  @ApiProperty()
  declare isbn: string;

  @ApiProperty()
  declare pages: number;

  @ApiProperty({ minimum: 1, maximum: 5 })
  declare rating: number;
}
