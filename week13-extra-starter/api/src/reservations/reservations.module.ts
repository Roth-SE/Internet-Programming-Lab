import { Module } from '@nestjs/common';
import { BooksService } from '../books/books.service.js';
import { ReservationsController } from './reservations.controller.js';
import { ReservationsService } from './reservations.service.js';

@Module({
  controllers: [ReservationsController],
  providers: [ReservationsService, BooksService],
})
export class ReservationsModule {}
