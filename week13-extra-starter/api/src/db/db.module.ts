import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Database } from './database.js';
import { INDEXES } from './indexes.js';

// One database for the whole app, built when the app starts
@Global()
@Module({
  providers: [
    {
      provide: Database,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        new Database({
          books: config.getOrThrow<number>('SEED_BOOKS'),
          indexes: INDEXES,
          logQueries: config.get('LOG_QUERIES') === 'true',
        }),
    },
  ],
  exports: [Database],
})
export class DbModule {}
