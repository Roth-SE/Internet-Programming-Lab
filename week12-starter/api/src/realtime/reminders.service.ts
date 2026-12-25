import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { RealtimeGateway } from './realtime.gateway.js';
import { Cron, CronExpression } from '@nestjs/schedule';
import { env } from 'process';


const HOUR = 60 * 60 * 1000;

// A background job: nobody sends a request, the clock starts it.
// Every hour, remind the students of events that start 23 to 24 hours from now.
// Each event falls in that one-hour window exactly once, so nobody gets two reminders.
// (A real app would also send an email, and keep working when the app restarts
// at the wrong moment: store "reminderSentAt", or use a job queue.)
@Injectable()
export class RemindersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  // TODO C1: run every hour (@Cron). Find the events that start more than 23 and
  // at most 24 hours after `now`, with their bookings, and notify each student who
  // booked: "Reminder: <title> starts tomorrow". Return how many were sent.
  @Cron(CronExpression.EVERY_HOUR)
  async sendReminders(now = new Date()): Promise<number> {
    const from = new Date(now.getTime() + 23 * HOUR);
    const to = new Date(now.getTime() + 24 * HOUR);

    const events = await this.prisma.event.findMany({
      where:{ 
        startsAt: {gt: from, lte: to},
      },
      include: {
        bookings: { select: {userId: true} },
      },
    });
    let sent = 0;
    for (const event of events){
      for (const booking of event.bookings){
        this.realtime.notify(booking.userId, { 
          eventId: event.id,
          text: `Reminder: ${event.title} starts tomorrow`,
        });
        sent += 1;
      }
    }
    return sent;
  }
}
