import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ICreateUser } from '../user/types/create-user.js';
import { UserService } from '../user/user.service.js';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomUUID } from 'crypto';
import { ConfigService } from '@nestjs/config';
import { Roles } from '../user/enums/roles.enum.js';
import { UserStatus } from '../user/enums/user-status.enum.js';

function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateTokens(userId: string, email: string, role: Roles) {
    const accessToken = await this.jwtService.signAsync(
      {
        sub: userId,
        email,
        role,
        type: 'access',
      },
      {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: '15m',
      },
    );
    const refreshToken = await this.jwtService.signAsync(
      {
        sub: userId,
        jti: randomUUID(),
        type: 'refresh',
      },
      {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: '30m',
      },
    );
    return { accessToken, refreshToken };
  }
  async register(body: ICreateUser) {
    const { password } = body;
    const hashedPassword = await bcrypt.hash(password, 12);
    const user = await this.userService.createUser({
      ...body,
      password: hashedPassword,
      status: UserStatus.ACTIVE,
    });
    return {
      _id: user._id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: UserStatus.ACTIVE,
    };
  }
  async login(body: { email: string; password: string }) {
    const { email, password } = body;

    const user = await this.userService.findUserByEmail(
      email.trim().toLowerCase(),
    );
    if (!user) throw new UnauthorizedException('Invalid Credentials!');

    const matched = await bcrypt.compare(password, user.password);
    if (!matched) throw new UnauthorizedException('Invalid Credentials!');
    const userId = user._id.toString();

    const tokens = await this.generateTokens(userId, email, user.role);

    await this.userService.saveRefreshToken(
      userId,
      hashToken(tokens.refreshToken),
    );
    return tokens;
  }
  async logout(refreshToken: string) {
    if (!refreshToken) return;
    let payload: { sub: string; type: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      return;
    }

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string') {
      return;
    }

    await this.userService.revokeRefreshTokenHash(
      payload.sub,
      hashToken(refreshToken),
    );
  }
  async me(id: string) {
    const user = await this.userService.findUserById(id);
    return user;
  }
  async refresh(refreshToken: string) {
    if (!refreshToken) return;
    let payload: { sub: string; type: string };

    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      return;
    }

    if (payload.type !== 'refresh' || typeof payload.sub !== 'string') {
      return;
    }

    const user = await this.userService.findUserById(payload.sub);

    if (!user) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const tokens = await this.generateTokens(
      user._id.toString(),
      user.email,
      user.role,
    );
    const updatedUser = await this.userService.rotateRefreshTokenHash(
      user._id.toString(),
      hashToken(refreshToken),
      hashToken(tokens.refreshToken),
    );

    if (!updatedUser) {
      throw new UnauthorizedException('Refresh token expired or revoked');
    }

    return tokens;
  }
}
