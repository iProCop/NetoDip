import { IsDateString, IsInt, Min } from 'class-validator';

export class CreateRentalDto {
  @IsInt()
  @Min(1)
  bookId: number;

  @IsInt()
  @Min(1)
  libraryId: number;

  @IsDateString()
  dateStart: string;

  @IsDateString()
  dateEnd: string;
}
