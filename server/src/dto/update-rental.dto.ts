import { IsDateString, IsIn, IsOptional } from 'class-validator';
import { RentalStatus } from '../entities/book-rental.entity';

export class UpdateRentalDto {
  @IsOptional()
  @IsDateString()
  dateStart?: string;

  @IsOptional()
  @IsDateString()
  dateEnd?: string;

  @IsOptional()
  @IsIn(['reserved', 'active', 'completed', 'cancelled'])
  status?: RentalStatus;
}
