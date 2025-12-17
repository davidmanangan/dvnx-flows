import { Injectable, Logger, NotFoundException, BadRequestException } from '@nestjs/common';
import { DynamoDBService } from '../database/dynamodb.service';

@Injectable()
export class WorkflowsService {
  private logger = new Logger('WorkflowsService');

  constructor(private dynamoDBService: DynamoDBService) {}

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async createWorkflow(
    name: string,
    description: string,
    organizationId: string,
    arazoSpec: any,
    createdBy: string,
  ) {
    try {
      const workflow = {
        workflowId: this.generateId(),
        name,
        description,
        organizationId,
        arazoSpec,
        createdBy,
        status: 'draft',
        version: 1,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await this.dynamoDBService.put('Workflows', workflow);
      return workflow;
    } catch (error) {
      this.logger.error('Create workflow error:', error);
      throw error;
    }
  }

  async getWorkflowById(workflowId: string) {
    try {
      const workflow = await this.dynamoDBService.get('Workflows', {
        workflowId,
      });
      if (!workflow) {
        throw new NotFoundException('Workflow not found');
      }
      return workflow;
    } catch (error) {
      this.logger.error('Get workflow error:', error);
      throw error;
    }
  }

  async updateWorkflow(workflowId: string, updateData: any) {
    try {
      const workflow = await this.dynamoDBService.update(
        'Workflows',
        { workflowId },
        { ...updateData, updatedAt: new Date().toISOString() },
      );
      return workflow;
    } catch (error) {
      this.logger.error('Update workflow error:', error);
      throw error;
    }
  }

  async publishWorkflow(workflowId: string) {
    try {
      const workflow = await this.getWorkflowById(workflowId);

      if (!workflow.arazoSpec) {
        throw new BadRequestException('Workflow spec is required to publish');
      }

      return this.updateWorkflow(workflowId, {
        status: 'published',
        publishedAt: new Date().toISOString(),
      });
    } catch (error) {
      this.logger.error('Publish workflow error:', error);
      throw error;
    }
  }

  async deleteWorkflow(workflowId: string) {
    try {
      await this.dynamoDBService.delete('Workflows', { workflowId });
    } catch (error) {
      this.logger.error('Delete workflow error:', error);
      throw error;
    }
  }

  async getWorkflowsByOrganization(organizationId: string) {
    try {
      const workflows = await this.dynamoDBService.query(
        'Workflows',
        'organizationId = :orgId',
        { ':orgId': organizationId },
      );
      return workflows;
    } catch (error) {
      this.logger.error('Get workflows by organization error:', error);
      throw error;
    }
  }

  async getWorkflowsByUser(userId: string) {
    try {
      const workflows = await this.dynamoDBService.scan(
        'Workflows',
        'createdBy = :userId',
        { ':userId': userId },
      );
      return workflows;
    } catch (error) {
      this.logger.error('Get workflows by user error:', error);
      throw error;
    }
  }

  async duplicateWorkflow(workflowId: string, userId: string) {
    try {
      const workflow = await this.getWorkflowById(workflowId);

      const newWorkflow = {
        ...workflow,
        workflowId: this.generateId(),
        name: `${workflow.name} (Copy)`,
        createdBy: userId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        status: 'draft',
      };

      await this.dynamoDBService.put('Workflows', newWorkflow);
      return newWorkflow;
    } catch (error) {
      this.logger.error('Duplicate workflow error:', error);
      throw error;
    }
  }
}
