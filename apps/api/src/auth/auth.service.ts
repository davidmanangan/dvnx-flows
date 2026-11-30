import { Injectable, BadRequestException, Logger, UnauthorizedException } from '@nestjs/common';
import { requiredSecret } from './required-secret';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import * as CryptoJS from 'crypto-js';
import { DynamoDBService } from '../database/dynamodb.service';

@Injectable()
export class AuthService {
  private logger = new Logger('AuthService');

  constructor(
    private dynamoDBService: DynamoDBService,
    private jwtService: JwtService,
  ) {}

  async register(email: string, password: string, fullName: string) {
    try {
      // Check if user already exists
      const existingUser = await this.getUserByEmail(email);
      if (existingUser) {
        throw new BadRequestException('User with this email already exists');
      }

      // Hash password
      const passwordHash = await bcrypt.hash(password, 10);

      // Create new user
      const user = {
        userId: this.generateId(),
        email,
        fullName,
        passwordHash,
        authProvider: 'local',
        googleId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      await this.dynamoDBService.put('Users', user);

      const token = this.jwtService.sign({ userId: user.userId, email });

      return {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        token,
      };
    } catch (error) {
      this.logger.error('Registration error:', error);
      throw error;
    }
  }

  async login(email: string, password: string) {
    try {
      const user = await this.getUserByEmail(email);

      if (!user || user.authProvider !== 'local') {
        throw new UnauthorizedException('Invalid credentials');
      }

      const passwordValid = await bcrypt.compare(password, user.passwordHash);

      if (!passwordValid) {
        throw new UnauthorizedException('Invalid credentials');
      }

      const token = this.jwtService.sign({ userId: user.userId, email });

      return {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        token,
      };
    } catch (error) {
      this.logger.error('Login error:', error);
      throw error;
    }
  }

  async validateGoogleToken(googleToken: string) {
    try {
      const decoded = this.jwtService.decode(googleToken);
      return decoded;
    } catch (error) {
      this.logger.error('Google token validation error:', error);
      throw new UnauthorizedException('Invalid Google token');
    }
  }

  async handleGoogleLogin(profile: any) {
    try {
      const email = profile.emails[0].value;
      const googleId = profile.id;

      let user = await this.getUserByGoogleId(googleId);

      if (!user) {
        // Create new user
        user = {
          userId: this.generateId(),
          email,
          fullName: profile.displayName,
          googleId,
          authProvider: 'google',
          avatar: profile.photos[0]?.value,
          emailVerified: true,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        await this.dynamoDBService.put('Users', user);
      }

      const token = this.jwtService.sign({ userId: user.userId, email });

      return {
        userId: user.userId,
        email: user.email,
        fullName: user.fullName,
        token,
      };
    } catch (error) {
      this.logger.error('Google login error:', error);
      throw error;
    }
  }

  async storeOAuthToken(userId: string, provider: string, accessToken: string, refreshToken?: string) {
    try {
      const encryptedAccessToken = CryptoJS.AES.encrypt(
        accessToken,
        requiredSecret('ENCRYPTION_KEY'),
      ).toString();

      const encryptedRefreshToken = refreshToken
        ? CryptoJS.AES.encrypt(
            refreshToken,
            requiredSecret('ENCRYPTION_KEY'),
          ).toString()
        : null;

      const tokenRecord = {
        tokenId: this.generateId(),
        userId,
        provider,
        accessToken: encryptedAccessToken,
        refreshToken: encryptedRefreshToken,
        expiresAt: new Date(Date.now() + 3600000).toISOString(), // 1 hour
        createdAt: new Date().toISOString(),
      };

      await this.dynamoDBService.put('OAuthTokens', tokenRecord);
      return tokenRecord;
    } catch (error) {
      this.logger.error('OAuth token storage error:', error);
      throw error;
    }
  }

  async getOAuthToken(userId: string, provider: string) {
    try {
      const tokens = await this.dynamoDBService.query(
        'OAuthTokens',
        'userId = :userId AND #provider = :provider',
        {
          ':userId': userId,
          ':provider': provider,
          '#provider': 'provider',
        },
      );

      if (tokens.length === 0) {
        return null;
      }

      return tokens[0];
    } catch (error) {
      this.logger.error('OAuth token retrieval error:', error);
      throw error;
    }
  }

  async decryptOAuthToken(encryptedToken: string) {
    try {
      const decrypted = CryptoJS.AES.decrypt(
        encryptedToken,
        requiredSecret('ENCRYPTION_KEY'),
      );
      return decrypted.toString(CryptoJS.enc.Utf8);
    } catch (error) {
      this.logger.error('OAuth token decryption error:', error);
      throw error;
    }
  }

  private async getUserByEmail(email: string) {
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

  private async getUserByGoogleId(googleId: string) {
    try {
      const users = await this.dynamoDBService.scan(
        'Users',
        'googleId = :googleId',
        { ':googleId': googleId },
      );
      return users.length > 0 ? users[0] : null;
    } catch (error) {
      this.logger.error('Get user by Google ID error:', error);
      return null;
    }
  }

  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }
}
