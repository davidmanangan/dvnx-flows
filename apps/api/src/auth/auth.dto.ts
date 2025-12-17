export class LoginDto {
  email: string;
  password: string;
}

export class RegisterDto {
  email: string;
  password: string;
  fullName: string;
}

export class AuthResponseDto {
  userId: string;
  email: string;
  fullName: string;
  token: string;
}

export class GoogleOAuthResponseDto {
  provider!: string;
  accessToken!: string;
  refreshToken?: string;
  expiresIn!: number;
}
