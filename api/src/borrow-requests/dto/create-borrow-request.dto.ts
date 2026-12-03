import {
  IsArray,
  ArrayNotEmpty,
  IsInt,
  Min,
  ArrayUnique,
} from 'class-validator';

import { Type } from 'class-transformer';

export class CreateBorrowRequestDto {
  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsInt({ each: true })
  @Min(1, { each: true })
  @Type(() => Number)
  bookIds: number[];
}