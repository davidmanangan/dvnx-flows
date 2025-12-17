import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { DynamoDBService } from '../database/dynamodb.service';

@Injectable()
export class UsersService {
  private logger = new Logger('UsersService');

  constructor(private dynamoDBService: DynamoDBService) {}

  async getUserById(userId: string) {
    try {
      const user = await this.dynamoDBService.get('Users', { userId });
      if (!user) {
        throw new NotFoundException('User not found');
      }
      return user;
    } catch (error) {
      this.logger.error('Get user error:', error);
      throw error;
    }
  }

  async getUserByEmail(email: string) {
    try {
      const users = await this.dynamoDBService.scan(
        'Users',
        'email = :email',
        { ':email': email },
      );
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      this.logger.error('Get user by email error:', error);
      return null;
    }
  }

  async updateUser(userId: string, updateData: any) {
    try {
      const user = await this.dynamoDBService.update(
        'Users',
        { userId },
        { ...updateData, updatedAt: new Date().toISOString() },
      );
      return user;
    } catch (error) {
      this.logger.error('Update user error:', error);
      throw error;
    }
  }

  async deleteUser(userId: string) {
    try {
      await this.dynamoDBService.delete('Users', { userId });
    } catch (error) {
      this.logger.error('Delete user error:', error);
      throw error;
    }
  }

  async getAllUsers() {
    try {
      const users = await this.dynamoDBService.scan('Users');
      return users;
    } catch (error) {
      this.logger.error('Get all users error:', error);
      throw error;
    }
  }
}
