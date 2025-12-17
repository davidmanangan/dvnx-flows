import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DynamoDBService } from '../database/dynamodb.service';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class ExecutionsService {
  private logger = new Logger('ExecutionsService');

  constructor(
    private dynamoDBService: DynamoDBService,
    @InjectQueue('workflow') private workflowQueue: Queue,
  ) {}

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async createExecution(
    workflowId: string,
    organizationId: string,
    variables: Record<string, any>,
    triggeredBy: string,
  ) {
    try {
      const executionId = this.generateId();

      const execution = {
        executionId,
        workflowId,
        organizationId,
        status: 'queued',
        variables,
        triggeredBy,
        startedAt: new Date().toISOString(),
        completedAt: null,
        result: null,
        error: null,
        createdAt: new Date().toISOString(),
      };

      await this.dynamoDBService.put('Executions', execution);

      // Queue the job
      await this.workflowQueue.add('execute-workflow', {
        executionId,
        workflowId,
        organizationId,
        variables,
      });

      return execution;
    } catch (error) {
      this.logger.error('Create execution error:', error);
      throw error;
    }
  }

  async getExecutionById(executionId: string) {
    try {
      const execution = await this.dynamoDBService.get('Executions', {
        executionId,
      });
      if (!execution) {
        throw new NotFoundException('Execution not found');
      }
      return execution;
    } catch (error) {
      this.logger.error('Get execution error:', error);
      throw error;
    }
  }

  async updateExecution(executionId: string, updateData: any) {
    try {
      const execution = await this.dynamoDBService.update(
        'Executions',
        { executionId },
        updateData,
      );
      return execution;
    } catch (error) {
      this.logger.error('Update execution error:', error);
      throw error;
    }
  }

  async completeExecution(executionId: string, result: any) {
    try {
      const execution = await this.updateExecution(executionId, {
        status: 'completed',
        completedAt: new Date().toISOString(),
        result,
      });
      return execution;
    } catch (error) {
      this.logger.error('Complete execution error:', error);
      throw error;
    }
  }

  async failExecution(executionId: string, error: string) {
    try {
      const execution = await this.updateExecution(executionId, {
        status: 'failed',
        completedAt: new Date().toISOString(),
        error,
      });
      return execution;
    } catch (error) {
      this.logger.error('Fail execution error:', error);
      throw error;
    }
  }

  async getExecutionsByWorkflow(workflowId: string) {
    try {
      const executions = await this.dynamoDBService.query(
        'Executions',
        'workflowId = :workflowId',
        { ':workflowId': workflowId },
      );
      return executions;
    } catch (error) {
      this.logger.error('Get executions by workflow error:', error);
      throw error;
    }
  }

  async getExecutionsByOrganization(organizationId: string) {
    try {
      const executions = await this.dynamoDBService.query(
        'Executions',
        'organizationId = :orgId',
        { ':orgId': organizationId },
      );
      return executions;
    } catch (error) {
      this.logger.error('Get executions by organization error:', error);
      throw error;
    }
  }

  async addExecutionLog(
    executionId: string,
    level: string,
    message: string,
    timestamp?: string,
  ) {
    try {
      const log = {
        logId: this.generateId(),
        executionId,
        level,
        message,
        timestamp: timestamp || new Date().toISOString(),
      };

      await this.dynamoDBService.put('ExecutionLogs', log);
      return log;
    } catch (error) {
      this.logger.error('Add execution log error:', error);
      throw error;
    }
  }

  async getExecutionLogs(executionId: string) {
    try {
      const logs = await this.dynamoDBService.query(
        'ExecutionLogs',
        'executionId = :executionId',
        { ':executionId': executionId },
      );
      return logs;
    } catch (error) {
      this.logger.error('Get execution logs error:', error);
      throw error;
    }
  }
}
