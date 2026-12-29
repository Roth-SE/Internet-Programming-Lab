// The imports you need for the TODOs are already here.
import { Inject, Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { JobsStore } from './jobs.store.js';
import { PRINT_OPTIONS, type PrintOptions } from './print-options.js';
import { FINISHED } from './print-job.js';

const MINUTE = 60 * 1000;

// A scheduled job: the clock starts it, not a request.
// Every minute, remove the jobs that finished more than KEEP_FINISHED_MINUTES ago.
@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  constructor(
    private readonly store: JobsStore,
    @Inject(PRINT_OPTIONS) private readonly options: PrintOptions,
  ) {}

  // TODO E: a scheduled job.
  //  - decorate it with @Cron(CronExpression.EVERY_MINUTE)
  //  - cutoff = now minus this.options.keepFinishedMinutes minutes (in milliseconds: MINUTE)
  //  - remove (this.store.remove) every job whose status is in FINISHED and whose
  //    finishedAt is at or before the cutoff; store.remove() announces "removed"
  //  - log how many were removed (only when there were some) and return that number
  // "now" is a parameter so a test can choose the time. @Cron calls it with none.
  @Cron(CronExpression.EVERY_MINUTE)
  removeFinished(now = new Date()): number {
    const cutoff = now.getTime() - this.options.keepFinishedMinutes * MINUTE;
    let removed = 0;
    for (const job of this.store.all()) {
      if (
        FINISHED.includes(job.status) &&
        job.finishedAt &&
        job.finishedAt.getTime() <= cutoff
      ) {
        if (this.store.remove(job.id)) removed++;
      }
    }
    if (removed > 0) {
      this.logger.log(`Removed ${removed} finished job(s)`);
    }
    return removed;
  }
}
