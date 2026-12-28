import { Injectable, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';

// One PrismaClient for the whole app. Services inject this class
// and call this.prisma.event.findMany() and so on.
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  constructor(config: ConfigService) {
    super({
      adapter: new PrismaPg({
        connectionString: config.getOrThrow<string>('DATABASE_URL'),
      }),
      // Week 13: LOG_QUERIES=true npm run start:dev prints every SQL query,
      // to count them (N+1) or to copy one into EXPLAIN ANALYZE
      log: config.get('LOG_QUERIES') === 'true' ? ['query'] : [],
    });
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
