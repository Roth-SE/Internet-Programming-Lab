import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { IsIn, IsInt, IsString, Max, Min, validateSync } from 'class-validator';

// Every setting, with a default, checked at start-up
export class Env {
  @IsIn(['development', 'production', 'test'])
  NODE_ENV: 'development' | 'production' | 'test' = 'development';

  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  @IsString()
  WEB_ORIGIN: string = 'http://localhost:5173';

  // How many books are created at start-up. Many books make slow queries easy to see.
  @IsInt()
  @Min(1)
  @Max(500000)
  SEED_BOOKS: number = 50000;

  // "true" prints every SQL query in the terminal
  @IsIn(['true', 'false'])
  LOG_QUERIES: 'true' | 'false' = 'false';
}

export function validateEnv(raw: Record<string, unknown>): Env {
  const env = plainToInstance(Env, raw, { enableImplicitConversion: true });
  const errors = validateSync(env);
  if (errors.length > 0) {
    const lines = errors.flatMap((e) => Object.values(e.constraints ?? {}));
    throw new Error(`Invalid environment:\n  ${lines.join('\n  ')}`);
  }
  return env;
}
