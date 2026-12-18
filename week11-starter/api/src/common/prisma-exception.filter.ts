import { ArgumentsHost, Catch, HttpException } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { Prisma } from '../generated/prisma/client.js';

// One place that turns known database errors into the same JSON as every other error:
//   { statusCode, message, error }
// Without it, a unique email that two people register at the same moment is a 500.
@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter extends BaseExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const http = toHttpException(exception);
    // Unknown codes fall through to Nest's default: a plain 500 (and a log line)
    super.catch(http ?? exception, host);
  }
}

export function toHttpException(
  e: Prisma.PrismaClientKnownRequestError,
): HttpException | undefined {
  // TODO C1: P2002 (unique constraint) -> ConflictException,
  // P2025 (row not found) -> NotFoundException, P2003 (foreign key) -> ConflictException.
  // Any other code: return undefined (Nest answers 500).
  void e;
  return undefined;
}
