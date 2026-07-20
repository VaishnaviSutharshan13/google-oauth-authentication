import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import type { Request } from 'express';
import { AuthService, type AuthResponse } from './auth.service';
import { GoogleLoginDto } from './dto/google-login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import type { AuthenticatedRequestUser } from './strategies/jwt.strategy';
import type { User } from '../users/users.service';

interface AuthenticatedRequest extends Request {
  user: AuthenticatedRequestUser;
}

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('google')
  loginWithGoogle(@Body() googleLoginDto: GoogleLoginDto): Promise<AuthResponse> {
    return this.authService.loginWithGoogle(googleLoginDto.idToken);
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  getProfile(@Req() request: AuthenticatedRequest): User {
    return this.authService.findProfile(request.user.userId);
  }
}
