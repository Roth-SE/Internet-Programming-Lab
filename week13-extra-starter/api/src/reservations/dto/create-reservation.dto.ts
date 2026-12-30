import { IsInt, Matches, Min } from 'class-validator';

export class CreateReservationDto {
  @IsInt()
  @Min(1)
  bookId: number;

  // A student ID is the letter e and 8 digits, for example e20230001
  @Matches(/^e\d{8}$/, {
    message: 'Student ID must be the letter e and 8 digits, for example e20230001',
  })
  studentId: string;
}
