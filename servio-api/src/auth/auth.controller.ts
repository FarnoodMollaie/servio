import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import { CreateUser } from './dtos/create-user.dto.js';
import { AuthService } from './auth.service.js';
import type { Response, Request } from 'express';
import { clearAuthCookies, setAuthCookies } from './utils/auth-Cookies.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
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
    // await this.authService.
    clearAuthCookies(response);
    return { message: 'Logged out successfully!' };
  }
}
