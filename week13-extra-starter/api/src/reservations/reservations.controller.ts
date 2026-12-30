import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { NoStore } from '../common/cache-control.js';
import { CreateReservationDto } from './dto/create-reservation.dto.js';
import { ListReservationsQuery } from './dto/list-reservations.query.js';
import { ReservationsService } from './reservations.service.js';

@Controller('reservations')
export class ReservationsController {
  constructor(private readonly reservations: ReservationsService) {}

  @Post()
  create(@Body() dto: CreateReservationDto) {
    return this.reservations.create(dto.bookId, dto.studentId);
  }

  // One student's reservations: personal data (TODO B4)
  @Get()
  @NoStore()
  forStudent(@Query() query: ListReservationsQuery) {
    return this.reservations.forStudent(query.studentId);
  }
}
