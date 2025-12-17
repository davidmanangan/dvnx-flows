import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DynamoDBService } from '../database/dynamodb.service';

@Injectable()
export class OrganizationsService {
  private logger = new Logger('OrganizationsService');

  constructor(private dynamoDBService: DynamoDBService) {}

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  async createOrganization(name: string, ownerId: string, description?: string) {
    try {
      const organization = {
        organizationId: this.generateId(),
        name,
        ownerId,
        description,
        members: [ownerId],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await this.dynamoDBService.put('Organizations', organization);
      return organization;
    } catch (error) {
      this.logger.error('Create organization error:', error);
      throw error;
    }
  }

  async getOrganizationById(organizationId: string) {
    try {
      const org = await this.dynamoDBService.get('Organizations', {
        organizationId,
      });
      if (!org) {
        throw new NotFoundException('Organization not found');
      }
      return org;
    } catch (error) {
      this.logger.error('Get organization error:', error);
      throw error;
    }
  }

  async updateOrganization(organizationId: string, updateData: any) {
    try {
      const org = await this.dynamoDBService.update(
        'Organizations',
        { organizationId },
        { ...updateData, updatedAt: new Date().toISOString() },
      );
      return org;
    } catch (error) {
      this.logger.error('Update organization error:', error);
      throw error;
    }
  }

  async deleteOrganization(organizationId: string) {
    try {
      await this.dynamoDBService.delete('Organizations', { organizationId });
    } catch (error) {
      this.logger.error('Delete organization error:', error);
      throw error;
    }
  }

  async addMember(organizationId: string, userId: string) {
    try {
      const org = await this.getOrganizationById(organizationId);
      const members = org.members || [];
      if (!members.includes(userId)) {
        members.push(userId);
      }
      return this.updateOrganization(organizationId, { members });
    } catch (error) {
      this.logger.error('Add member error:', error);
      throw error;
    }
  }

  async removeMember(organizationId: string, userId: string) {
    try {
      const org = await this.getOrganizationById(organizationId);
      const members = org.members || [];
      const filteredMembers = members.filter((m: string) => m !== userId);
      return this.updateOrganization(organizationId, { members: filteredMembers });
    } catch (error) {
      this.logger.error('Remove member error:', error);
      throw error;
    }
  }

  async getOrganizationsByUserId(userId: string) {
    try {
      const orgs = await this.dynamoDBService.scan(
        'Organizations',
        'contains(members, :userId)',
        { ':userId': userId },
      );
      return orgs;
    } catch (error) {
      this.logger.error('Get organizations by user error:', error);
      throw error;
    }
  }
}
