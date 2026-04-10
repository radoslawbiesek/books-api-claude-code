import { ApiProperty } from '@nestjs/swagger';
import { IsISBN, IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class CreateBookDto {
  @ApiProperty({ example: 'The Pragmatic Programmer' })
  @IsString()
  @MinLength(1)
  declare title: string;

  @ApiProperty({ example: 'David Thomas' })
  @IsString()
  @MinLength(1)
  declare author: string;

  @ApiProperty({ example: '9780135957059' })
  @IsISBN()
  declare isbn: string;

  @ApiProperty({ example: 352, minimum: 1 })
  @IsInt()
  @Min(1)
  declare pages: number;

  @ApiProperty({ example: 4, minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  declare rating: number;
}
