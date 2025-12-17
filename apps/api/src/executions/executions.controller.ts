import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ExecutionsService } from './executions.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('executions')
export class ExecutionsController {
  constructor(private executionsService: ExecutionsService) {}

  @Post('workflow/:workflowId/execute')
  @UseGuards(JwtAuthGuard)
  async executeWorkflow(
    @Param('workflowId') workflowId: string,
    @Req() req: any,
    @Body() body: { organizationId: string; variables?: Record<string, any> },
  ) {
    return this.executionsService.createExecution(
      workflowId,
      body.organizationId,
      body.variables || {},
      req.user.userId,
    );
  }

  @Get(':executionId')
  async getExecution(@Param('executionId') executionId: string) {
    return this.executionsService.getExecutionById(executionId);
  }

  @Get('workflow/:workflowId')
  async getWorkflowExecutions(@Param('workflowId') workflowId: string) {
    return this.executionsService.getExecutionsByWorkflow(workflowId);
  }

  @Get('organization/:organizationId')
  async getOrganizationExecutions(
    @Param('organizationId') organizationId: string,
  ) {
    return this.executionsService.getExecutionsByOrganization(organizationId);
  }

  @Get(':executionId/logs')
  async getExecutionLogs(@Param('executionId') executionId: string) {
    return this.executionsService.getExecutionLogs(executionId);
  }

  @Post(':executionId/logs')
  @UseGuards(JwtAuthGuard)
  async addExecutionLog(
    @Param('executionId') executionId: string,
    @Body() body: { level: string; message: string },
  ) {
    return this.executionsService.addExecutionLog(
      executionId,
      body.level,
      body.message,
    );
  }
}
