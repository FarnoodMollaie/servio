import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { CreateUser } from './dtos/create-user.dto.js';
import { AuthService } from './auth.service.js';
import type { Response, Request } from 'express';
import { clearAuthCookies, setAuthCookies } from './utils/auth-Cookies.js';
import { currentUser } from './decorators/current-user.decorator.js';
import { AuthGuard } from './guards/auth.guard.js';
import { RolesGuard } from './guards/roles.guard.js';
import { Roles } from './decorators/roles.decorator.js';
import { Roles as UserRole } from '../user/enums/roles.enum.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
  @UseGuards(AuthGuard)
  @Get('me')
  me(@currentUser('sub') userId: string) {
    return this.authService.me(userId);
  }
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('register')
  register(@Body() body: CreateUser) {
    return this.authService.register(body);
  }
  @Post('login')
  @HttpCode(200)
  async login(
    @Body() body: { email: string; password: string },
    @Res({ passthrough: true }) response: Response,
  ) {
    const tokens = await this.authService.login(body);

    setAuthCookies(tokens, response);
    return { message: 'Logged in successfully!' };
  }
  @Post('logout')
  @HttpCode(200)
  async logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refresh_token = request.cookies?.refresh_token;
    await this.authService.logout(refresh_token);
    clearAuthCookies(response);
    return { message: 'Logged out successfully!' };
  }
  @Post('refresh')
  @HttpCode(200)
  async refresh(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refreshToken = request.cookies?.refresh_token;
    if (!refreshToken) {
      throw new UnauthorizedException('Invalid Request!');
    }
    const tokens = await this.authService.refresh(refreshToken);
    setAuthCookies(tokens!, response);
    return { message: 'Tokens refreshed successfully' };
  }
}
