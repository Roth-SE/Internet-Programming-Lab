import { Test } from '@nestjs/testing';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { BookingsService } from './bookings.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { aBooking, anEvent, club, dara } from '../testing/fixtures.js';
import { Prisma } from '../generated/prisma/client.js';

// Unit tests: the real BookingsService with a fake PrismaService.
// They run in milliseconds and need no database.
describe('BookingsService', () => {
  let service: BookingsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    // The same dependency injection as the app, but PrismaService is replaced
    const moduleRef = await Test.createTestingModule({
      providers: [
        BookingsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();
    service = moduleRef.get(BookingsService);
  });

  describe('create', () => {
    // A finished example: arrange (what the fake database returns), act (call the
    // service), assert (what the service asked the database to do)
    it('adds the seats only if they still fit, then saves the booking for the logged-in user', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 27 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockResolvedValue(aBooking());

      await service.create(2, { seats: 2 }, dara);

      expect(prisma.event.updateMany).toHaveBeenCalledWith({
        where: { id: 2, booked: { lte: 28 } }, // 30 - 2
        data: { booked: { increment: 2 } },
      });
      expect(prisma.booking.create).toHaveBeenCalledWith({
        data: { seats: 2, eventId: 2, userId: dara.id },
      });
    });

    // A second example: an error, and a check that nothing was written
    it('404 when the event does not exist, without writing anything', async () => {
      prisma.event.findUnique.mockResolvedValue(null);
      await expect(service.create(99, { seats: 1 }, dara)).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.event.updateMany).not.toHaveBeenCalled();
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    // TODO A1: write these tests (replace it.todo with it)
    it('409 with the number of seats left when the update changed no row', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 29 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new ConflictException('Only 1 seat(s) left'),
      );
      expect(prisma.booking.create).not.toHaveBeenCalled();
    });

    it('never says a negative number of seats is left', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 31 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 0 });

      await expect(service.create(3, { seats: 1 }, dara)).rejects.toThrow(
        'Only 0 seat(s) left',
      );
    });

    it('turns the unique constraint error (P2002) into 409 "already booked"', async () => {
      prisma.event.findUnique.mockResolvedValue(anEvent());
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      prisma.booking.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('Unique constraint failed', {
          code: 'P2002',
          clientVersion: 'test',
        }),
      );

      await expect(service.create(2, { seats: 2 }, dara)).rejects.toThrow(
        new ConflictException('You already booked this event'),
      );
    });

    it('lets other database errors through unchanged (they become a 500)', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ capacity: 30, booked: 10 }),
      );
      prisma.event.updateMany.mockResolvedValue({ count: 1 });
      const dbError = new Error('Connection lost');
      prisma.booking.create.mockRejectedValue(dbError);

      await expect(service.create(2, { seats: 2 }, dara)).rejects.toBe(
        dbError,
      );
    });
  });

  describe('findOne and remove', () => {
    it('returns my own booking', async () => {
      const booking = aBooking({ id: 10, userId: dara.id });
      prisma.booking.findUnique.mockResolvedValue(booking);

      await expect(service.findOne(10, dara)).resolves.toEqual(booking);
    });

    it('403 for someone else’s booking, 404 for a missing one', async () => {
      prisma.booking.findUnique.mockResolvedValue(
        aBooking({ id: 10, userId: dara.id }),
      );
      await expect(service.findOne(10, club)).rejects.toThrow(
        ForbiddenException,
      );

      prisma.booking.findUnique.mockResolvedValue(null);
      await expect(service.findOne(99, dara)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('remove deletes the booking and gives the seats back, in one transaction', async () => {
      prisma.booking.findUnique.mockResolvedValue(
        aBooking({ id: 10, eventId: 2, seats: 2, userId: dara.id }),
      );

      await service.remove(10, dara);

      expect(prisma.$transaction).toHaveBeenCalledTimes(1);
      expect(prisma.booking.delete).toHaveBeenCalledWith({
        where: { id: 10 },
      });
      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 2 },
        data: { booked: { decrement: 2 } },
      });
    });
  });
});
