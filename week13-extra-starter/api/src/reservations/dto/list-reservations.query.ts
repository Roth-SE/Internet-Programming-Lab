import { Matches } from 'class-validator';

// GET /reservations?studentId=e20230001
export class ListReservationsQuery {
  @Matches(/^e\d{8}$/, {
    message: 'Student ID must be the letter e and 8 digits, for example e20230001',
  })
  studentId: string;
}
