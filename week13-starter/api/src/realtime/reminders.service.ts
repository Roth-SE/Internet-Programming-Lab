import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service.js';
import { RealtimeGateway } from './realtime.gateway.js';

const HOUR = 60 * 60 * 1000;

// A background job: nobody sends a request, the clock starts it.
// Every hour, remind the students of events that start 23 to 24 hours from now.
// Each event falls in that one-hour window exactly once, so nobody gets two reminders.
// (A real app would also send an email, and keep working when the app restarts
// at the wrong moment: store "reminderSentAt", or use a job queue.)
@Injectable()
export class RemindersService {
  private readonly logger = new Logger(RemindersService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly realtime: RealtimeGateway,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async sendReminders(now = new Date()): Promise<number> {
    const events = await this.prisma.event.findMany({
      where: {
        startsAt: {
          gt: new Date(now.getTime() + 23 * HOUR),
          lte: new Date(now.getTime() + 24 * HOUR),
        },
      },
      include: { bookings: { select: { userId: true } } },
    });
    let sent = 0;
    for (const event of events) {
      for (const { userId } of event.bookings) {
        this.realtime.notify(userId, {
          eventId: event.id,
          text: `Reminder: ${event.title} starts tomorrow`,
        });
        sent++;
      }
    }
    this.logger.log(`Sent ${sent} reminder(s) for ${events.length} event(s)`);
    return sent;
  }
}
