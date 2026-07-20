import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { OAuth2Client, type TokenPayload } from 'google-auth-library';
import { type User, UsersService } from '../users/users.service';

export interface AuthResponse {
  accessToken: string;
  user: User;
}

@Injectable()
export class AuthService {
  private readonly googleClient: OAuth2Client;

  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly usersService: UsersService
  ) {
    this.googleClient = new OAuth2Client();
  }

  async loginWithGoogle(idToken: string): Promise<AuthResponse> {
    const googleClientId = this.configService.get<string>('GOOGLE_CLIENT_ID');

    if (!googleClientId) {
      throw new UnauthorizedException('Google OAuth is not configured');
    }

    const payload = await this.verifyGoogleToken(idToken, googleClientId);
    const googleId = payload.sub;
    const email = payload.email;

    if (!googleId) {
      throw new UnauthorizedException('Google ID is missing');
    }

    if (!email) {
      throw new UnauthorizedException('Google email is missing');
    }

    if (!payload.email_verified) {
      throw new UnauthorizedException('Google email is not verified');
    }

    const name = payload.name ?? email;
    const picture = payload.picture ?? '';

    const user =
      this.usersService.findByGoogleId(googleId) ??
      this.usersService.createGoogleUser({
        googleId,
        email,
        name,
        picture
      });

    const accessToken = await this.jwtService.signAsync(
      {
        sub: user.id,
        email: user.email
      },
      {
        expiresIn: '1d'
      }
    );

    return {
      accessToken,
      user
    };
  }

  findProfile(userId: string): User {
    const user = this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return user;
  }

  private async verifyGoogleToken(idToken: string, audience: string): Promise<TokenPayload> {
    try {
      const ticket = await this.googleClient.verifyIdToken({
        idToken,
        audience
      });
      const payload = ticket.getPayload();

      if (!payload) {
        throw new UnauthorizedException('Google token payload is missing');
      }

      return payload;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }

      throw new UnauthorizedException('Invalid or expired Google token');
    }
  }
}
