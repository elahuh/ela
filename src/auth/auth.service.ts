import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { UsersService } from '../users/users.service';

// src/types/jwtPayload.type.ts
export type JwtPayload = {
  sub: number;
  username: string;
  role: string;
};

@Injectable()
export class AuthService {
  constructor(
    private userService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(username: string, pass: string) {
    const user = await this.userService.findByUsername(username);
    if (user && bcrypt.compareSync(pass, user.password)) {
      return { id: user.id, username: user.username, role: user.role };
    }
    return null;
  }

  async login(user: { id: number; username: string; role: string }) {
    const payload: JwtPayload = { sub: user.id, username: user.username, role: user.role };

    // Create refresh token (separate secret so you can revoke access by changing refresh secret)
    const refreshToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    });

    // Store refresh token in DB (plain text for simplicity, but hash in production!)
    await this.userService.setRefreshToken(user.id, refreshToken);

    return { accessToken: this.jwtService.sign(payload), refreshToken };
  }

  async logout(userId: number) {
    await this.userService.setRefreshToken(userId, null);
  }

  async refreshTokens(refreshToken: string) {
    try {
      const decoded = this.jwtService.verify(refreshToken, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
      });

      const user = await this.userService.findById(decoded.sub);
      if (!user || user.refreshToken !== refreshToken) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const payload: JwtPayload = { sub: user.id, username: user.username, role: user.role };

      const newAccessToken = this.jwtService.sign(payload, {
        expiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN || '900s',
      });

      const newRefreshToken = this.jwtService.sign(payload, {
        secret: process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret',
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
      });

      await this.userService.setRefreshToken(user.id, newRefreshToken);

      return { accessToken: newAccessToken, refreshToken: newRefreshToken };
    } catch (e) {
      throw new UnauthorizedException('Could not refresh tokens');
    }
  }
}
