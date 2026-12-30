import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min } from 'class-validator';
import { GENRES } from '../../db/seed.js';

// GET /books?genre=Fiction&q=moon&page=2&pageSize=20
export class ListBooksQuery {
  @IsOptional()
  @IsIn(GENRES)
  genre?: string;

  // Part of the title
  @IsOptional()
  @IsString()
  @MaxLength(50)
  q?: string;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize: number = 12;
}
