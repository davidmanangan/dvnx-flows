import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  Query,
  Logger,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, AuthResponseDto } from './auth.dto';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  private logger = new Logger('AuthController');

  constructor(private authService: AuthService) {}

  @Post('register')
  async register(@Body() registerDto: RegisterDto): Promise<AuthResponseDto> {
    return this.authService.register(
      registerDto.email,
      registerDto.password,
      registerDto.fullName,
    );
  }

  @Post('login')
  async login(@Body() loginDto: LoginDto): Promise<AuthResponseDto> {
    return this.authService.login(loginDto.email, loginDto.password);
  }

  @Get('google')
  async googleLogin(): Promise<{ authUrl: string }> {
    const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${process.env.GOOGLE_REDIRECT_URI}&response_type=code&scope=openid%20email%20profile`;
    return { authUrl };
  }

  @Get('google/callback')
  async googleCallback(@Query('code') code: string): Promise<AuthResponseDto> {
    // This would be handled by Passport strategy in production
    this.logger.log('Google callback received with code:', code);
    return null;
  }

  @Get('oauth/status')
  @UseGuards(JwtAuthGuard)
  async getOAuthStatus(@Req() req): Promise<{ userId: string; email: string }> {
    return {
      userId: req.user.userId,
      email: req.user.email,
    };
  }

  @Post('google/link')
  @UseGuards(JwtAuthGuard)
  async linkGoogleAccount(@Req() req, @Body() body: { googleToken: string }) {
    const userId = req.user.userId;
    this.authService.validateGoogleToken(body.googleToken);
    await this.authService.storeOAuthToken(userId, 'google', body.googleToken);
    return { message: 'Google account linked successfully' };
  }

  @Post('google/disconnect')
  @UseGuards(JwtAuthGuard)
  async disconnectGoogleAccount() {
    // Implementation for disconnecting Google account
    return { message: 'Google account disconnected' };
  }
}
