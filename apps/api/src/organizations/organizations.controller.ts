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
import { OrganizationsService } from './organizations.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('organizations')
export class OrganizationsController {
  constructor(private organizationsService: OrganizationsService) {}

  @Post()
  @UseGuards(JwtAuthGuard)
  async createOrganization(
    @Req() req: any,
    @Body() body: { name: string; description?: string },
  ) {
    return this.organizationsService.createOrganization(
      body.name,
      req.user.userId,
      body.description,
    );
  }

  @Get('my-organizations')
  @UseGuards(JwtAuthGuard)
  async getMyOrganizations(@Req() req: any) {
    return this.organizationsService.getOrganizationsByUserId(req.user.userId);
  }

  @Get(':organizationId')
  async getOrganization(@Param('organizationId') organizationId: string) {
    return this.organizationsService.getOrganizationById(organizationId);
  }

  @Put(':organizationId')
  @UseGuards(JwtAuthGuard)
  async updateOrganization(
    @Param('organizationId') organizationId: string,
    @Body() updateData: any,
  ) {
    return this.organizationsService.updateOrganization(
      organizationId,
      updateData,
    );
  }

  @Delete(':organizationId')
  @UseGuards(JwtAuthGuard)
  async deleteOrganization(
    @Param('organizationId') organizationId: string,
  ) {
    return this.organizationsService.deleteOrganization(organizationId);
  }

  @Post(':organizationId/members/:userId')
  @UseGuards(JwtAuthGuard)
  async addMember(
    @Param('organizationId') organizationId: string,
    @Param('userId') userId: string,
  ) {
    return this.organizationsService.addMember(organizationId, userId);
  }

  @Delete(':organizationId/members/:userId')
  @UseGuards(JwtAuthGuard)
  async removeMember(
    @Param('organizationId') organizationId: string,
    @Param('userId') userId: string,
  ) {
    return this.organizationsService.removeMember(organizationId, userId);
  }
}
