import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ExecutionsService } from './executions.service';
import { ExecutionsController } from './executions.controller';
import { WorkflowProcessor } from './workflow.processor';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [
    DatabaseModule,
    BullModule.registerQueue({
      name: 'workflow',
    }),
  ],
  providers: [ExecutionsService, WorkflowProcessor],
  controllers: [ExecutionsController],
  exports: [ExecutionsService],
})
export class ExecutionsModule {}
