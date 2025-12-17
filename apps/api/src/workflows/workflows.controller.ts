import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
} from '@nestjs/common';
import { WorkflowsService } from './workflows.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('workflows')
export class WorkflowsController {
  constructor(private workflowsService: WorkflowsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createWorkflow(
    @Req() req: any,
    @Body()
    body: {
      name: string;
      description: string;
      organizationId: string;
      arazoSpec: any;
    },
  ) {
    return this.workflowsService.createWorkflow(
      body.name,
      body.description,
      body.organizationId,
      body.arazoSpec,
      req.user.userId,
    );
  }

  @Get()
  @UseGuards(JwtAuthGuard)
  async getWorkflows(@Req() req: any) {
    return this.workflowsService.getWorkflowsByUser(req.user.userId);
  }

  @Get('user/my-workflows')
  @UseGuards(JwtAuthGuard)
  async getMyWorkflows(@Req() req: any) {
    return this.workflowsService.getWorkflowsByUser(req.user.userId);
  }

  @Get(':workflowId')
  async getWorkflow(@Param('workflowId') workflowId: string) {
    return this.workflowsService.getWorkflowById(workflowId);
  }

  @Put(':workflowId')
  @UseGuards(JwtAuthGuard)
  async updateWorkflow(
    @Param('workflowId') workflowId: string,
    @Body() updateData: any,
  ) {
    return this.workflowsService.updateWorkflow(workflowId, updateData);
  }

  @Post(':workflowId/publish')
  @UseGuards(JwtAuthGuard)
  async publishWorkflow(@Param('workflowId') workflowId: string) {
    return this.workflowsService.publishWorkflow(workflowId);
  }

  @Delete(':workflowId')
  @UseGuards(JwtAuthGuard)
  async deleteWorkflow(@Param('workflowId') workflowId: string) {
    return this.workflowsService.deleteWorkflow(workflowId);
  }

  @Get('organization/:organizationId')
  async getWorkflowsByOrganization(
    @Param('organizationId') organizationId: string,
  ) {
    return this.workflowsService.getWorkflowsByOrganization(organizationId);
  }

  @Post(':workflowId/duplicate')
  @UseGuards(JwtAuthGuard)
  async duplicateWorkflow(
    @Param('workflowId') workflowId: string,
    @Req() req: any,
  ) {
    return this.workflowsService.duplicateWorkflow(workflowId, req.user.userId);
  }
}
