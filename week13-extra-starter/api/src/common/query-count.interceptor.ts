import {
  Injectable,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { tap } from 'rxjs';
import { Database } from '../db/database.js';

// Counts the SQL queries of each request and sends the number in the
// X-Query-Count header (look at it in DevTools, Network, Headers).
// With LOG_QUERIES=true it also prints one line per request.
@Injectable()
export class QueryCountInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Queries');

  constructor(
    private readonly db: Database,
    private readonly log: boolean,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler) {
    const http = context.switchToHttp();
    const req = http.getRequest<Request>();
    const res = http.getResponse<Response>();
    const before = this.db.queryCount;
    return next.handle().pipe(
      tap(() => {
        const count = this.db.queryCount - before;
        res.setHeader('X-Query-Count', String(count));
        if (this.log) this.logger.log(`${req.method} ${req.originalUrl}: ${count} queries`);
      }),
    );
  }
}
