import { Test } from '@nestjs/testing';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { EventsService } from './events.service.js';
import { createPrismaMock, type PrismaMock } from '../testing/prisma-mock.js';
import { anEvent, club, organiser } from '../testing/fixtures.js';

describe('EventsService', () => {
  let service: EventsService;
  let prisma: PrismaMock;

  beforeEach(async () => {
    prisma = createPrismaMock();
    const moduleRef = await Test.createTestingModule({
      providers: [EventsService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(EventsService);
  });

  describe('findAll', () => {
    it('without filters: all events, soonest first', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll();
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });

    it('search looks in the title and the location, ignoring case and spaces around it', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll({ search: '  git  ' });
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: {
          category: undefined,
          OR: [
            { title: { contains: 'git', mode: 'insensitive' } },
            { location: { contains: 'git', mode: 'insensitive' } },
          ],
        },
        orderBy: { startsAt: 'asc' },
      });
    });

    it('an empty search is no search', async () => {
      prisma.event.findMany.mockResolvedValue([]);
      await service.findAll({ search: '   ' });
      expect(prisma.event.findMany).toHaveBeenCalledWith({
        where: { category: undefined },
        orderBy: { startsAt: 'asc' },
      });
    });
  });

  it('create sets the organiser from the logged-in user', async () => {
    const dto = {
      title: 'Pitch Night',
      category: 'social' as const,
      startsAt: new Date('2026-12-01T18:00:00.000Z'),
      location: 'Hall',
      capacity: 50,
    };
    prisma.event.create.mockResolvedValue(anEvent({ organiserId: organiser.id }));

    await service.create(dto, organiser);

    expect(prisma.event.create).toHaveBeenCalledWith({
      data: { ...dto, organiserId: organiser.id },
    });
  });

  describe('update and remove: only the event’s own organiser', () => {
    it('the owner may update', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ id: 2, organiserId: organiser.id }),
      );
      prisma.event.update.mockResolvedValue(anEvent({ id: 2, capacity: 40 }));

      await service.update(2, { capacity: 40 }, organiser);

      expect(prisma.event.update).toHaveBeenCalledWith({
        where: { id: 2 },
        data: { capacity: 40 },
      });
    });

    it('another organiser gets 403 and nothing is written', async () => {
      prisma.event.findUnique.mockResolvedValue(
        anEvent({ id: 2, organiserId: organiser.id }),
      );

      await expect(
        service.update(2, { capacity: 40 }, club),
      ).rejects.toThrow(ForbiddenException);
      await expect(service.remove(2, club)).rejects.toThrow(ForbiddenException);
      expect(prisma.event.update).not.toHaveBeenCalled();
      expect(prisma.event.delete).not.toHaveBeenCalled();
    });

    it('a missing event is 404 before any ownership check', async () => {
      prisma.event.findUnique.mockResolvedValue(null);

      await expect(
        service.update(99, { capacity: 40 }, club),
      ).rejects.toThrow(NotFoundException);
      expect(prisma.event.update).not.toHaveBeenCalled();
    });
  });
});
