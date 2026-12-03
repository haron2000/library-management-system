
import {
  IsIn,
  IsOptional,
  IsDateString,
} from 'class-validator';

export class UpdateBorrowRequestDto {
  @IsIn([
    'APPROVED',
    'BORROWED',
    'RETURNED',
    'CANCELLED',
  ])
  status: string;

  @IsOptional()
  @IsDateString()
  dueDate?: string;
}
