import { ConflictException, Injectable } from '@nestjs/common';
import { Database } from '../db/database.js';
import { BooksService } from '../books/books.service.js';

export interface Reservation {
  id: number;
  bookId: number;
  title: string;
  studentId: string;
  createdAt: string;
}

@Injectable()
export class ReservationsService {
  constructor(
    private readonly db: Database,
    private readonly books: BooksService,
  ) {}

  create(bookId: number, studentId: string): Reservation {
    const book = this.books.findOne(bookId); // 404 if there is no such book
    if (book.available < 1) {
      throw new ConflictException('All copies of this book are reserved');
    }
    const createdAt = new Date().toISOString();
    const { lastInsertRowid } = this.db.run(
      'INSERT INTO reservations (bookId, studentId, createdAt) VALUES (?, ?, ?)',
      bookId,
      studentId,
      createdAt,
    );
    return { id: lastInsertRowid, bookId, title: book.title, studentId, createdAt };
  }

  forStudent(studentId: string): Reservation[] {
    return this.db.all<Reservation>(
      `SELECT r.id, r.bookId, b.title, r.studentId, r.createdAt
       FROM reservations r
       JOIN books b ON b.id = r.bookId
       WHERE r.studentId = ?
       ORDER BY r.id DESC`,
      studentId,
    );
  }
}
