// The imports you need for the TODOs are already here.
import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  HttpCode,
  NotFoundException,
  Param,
  ParseIntPipe,
  Post,
  Res,
  Sse,
  type MessageEvent,
} from '@nestjs/common';
import type { Response } from 'express';
import type { Observable } from 'rxjs';
import { CreateJobDto } from './dto/create-job.dto.js';
import { JobEvents } from './job-events.js';
import { JobsStore } from './jobs.store.js';
import { PrintWorker } from './print-worker.js';
import type { PrintJob } from './print-job.js';

@Controller('jobs')
export class JobsController {
  constructor(
    private readonly store: JobsStore,
    private readonly worker: PrintWorker,
    private readonly events: JobEvents,
  ) {}

  @Get()
  list(): PrintJob[] {
    return this.store.all();
  }

  // TODO C2: Server-Sent Events on GET /jobs/stream:
  //   @Sse('stream')
  //   stream(): Observable<MessageEvent> { return this.events.stream(); }
  // Put it HERE, before ':id', or "stream" would be read as an id.
  @Sse('stream')
  stream(): Observable<MessageEvent> {
    return this.events.stream();
}

  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number): PrintJob {
    const job = this.store.get(id);
    if (!job) throw new NotFoundException(`No print job ${id}`);
    return job;
  }

  // TODO A1: this answers 201 Created and nothing is ever printed. Change it so that it:
  //  - answers 202 Accepted (@HttpCode(202)): "I have your job, it is not done yet"
  //  - sets the Location header to /jobs/<id>. Add a parameter
  //      @Res({ passthrough: true }) res: Response
  //    and call res.location(...). (passthrough: Nest still sends the return value.)
  //  - wakes the worker: this.worker.wake(), NOT awaited
  //  - returns a copy of the job, { ...job }, made BEFORE the worker wakes: the worker
  //    starts at once and changes the job, but this answer must still say "queued"
  @Post()
  @HttpCode(202)
  create(
    @Body() dto: CreateJobDto,
    @Res({passthrough: true}) res: Response,
  ): PrintJob {
    const job = this.store.add(dto.fileName, dto.pages);
    const snapshot = {...job}; 
    res.location(`/jobs/${job.id}`);
    this.worker.wake();
    return snapshot;
  }

  // TODO F (stretch): DELETE /jobs/:id cancels a job that has not started printing.
  //  204 No Content if it is queued (this.store.remove(id)); 404 if there is no such job;
  //  409 Conflict (ConflictException) if it is printing, retrying, done or failed.
  //  The Cancel button in the Vue app already calls this route.
  @Delete(':id')
  @HttpCode(204)
  cancel(@Param('id', ParseIntPipe) id: number): void {
    const job = this.store.get(id);
    if (!job) throw new NotFoundException(`No print job ${id}`);
    if (job.status !== 'queued') {
      throw new ConflictException(`Print job ${id} is already ${job.status}`);
    }
    this.store.remove(id);
  }
}
