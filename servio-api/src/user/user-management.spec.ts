import 'reflect-metadata';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import type { ExecutionContext } from '@nestjs/common';
import { GUARDS_METADATA } from '@nestjs/common/constants';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { AuthController } from '../auth/auth.controller.js';
import { CreateUser } from '../auth/dtos/create-user.dto.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { UserController } from './user.controller.js';
import { Roles } from './enums/roles.enum.js';

describe('User management access', () => {
  const reflector = new Reflector();
  const rolesGuard = new RolesGuard(reflector);
  const jwt = { verifyAsync: vi.fn() };
  const authGuard = new AuthGuard(jwt as unknown as JwtService);

  const targets = [
    {
      controller: UserController,
      handler: UserController.prototype.getAllUsers,
    },
    { controller: AuthController, handler: AuthController.prototype.register },
  ];

  for (const { controller, handler } of targets) {
    it(`${controller.name}.${handler.name} requires authentication and an admin role`, async () => {
      const request: { cookies: { access_token?: string }; user?: unknown } = {
        cookies: {},
      };
      const context = {
        getHandler: () => handler,
        getClass: () => controller,
        switchToHttp: () => ({ getRequest: () => request }),
      } as ExecutionContext;
      expect(
        reflector.getAllAndOverride(GUARDS_METADATA, [handler, controller]),
      ).toEqual([AuthGuard, RolesGuard]);
      await expect(authGuard.canActivate(context)).rejects.toThrow(
        UnauthorizedException,
      );
      request.cookies.access_token = 'test-token';
      jwt.verifyAsync.mockRejectedValueOnce(new Error('Invalid token'));
      await expect(authGuard.canActivate(context)).rejects.toThrow(
        UnauthorizedException,
      );
      jwt.verifyAsync.mockResolvedValueOnce({ role: Roles.STAFF });
      await authGuard.canActivate(context);
      expect(() => rolesGuard.canActivate(context)).toThrow(ForbiddenException);
      jwt.verifyAsync.mockResolvedValueOnce({ role: Roles.ADMIN });
      await authGuard.canActivate(context);
      expect(rolesGuard.canActivate(context)).toBe(true);
    });
  }
});

describe('CreateUser validation', () => {
  const input = {
    firstName: ' Sam ',
    lastName: ' Green ',
    email: ' SAM@SERVIO.TEST ',
    password: 'a-new-password',
    role: Roles.STAFF,
  };

  it('normalizes names and email before validation and accepts either role', async () => {
    for (const role of [Roles.ADMIN, Roles.STAFF]) {
      const dto = plainToInstance(CreateUser, { ...input, role });
      expect(await validate(dto)).toEqual([]);
      expect(dto.firstName).toBe('Sam');
      expect(dto.lastName).toBe('Green');
      expect(dto.email).toBe('sam@servio.test');
    }
  });

  it('rejects blank names, invalid emails, short passwords, and unknown roles', async () => {
    const dto = plainToInstance(CreateUser, {
      firstName: ' ',
      lastName: ' ',
      email: 'invalid',
      password: 'short',
      role: 'owner',
    });
    expect((await validate(dto)).map((error) => error.property).sort()).toEqual(
      ['email', 'firstName', 'lastName', 'password', 'role'],
    );
  });

  it('rejects unexpected request fields', async () => {
    const dto = plainToInstance(CreateUser, {
      ...input,
      refreshToken: 'injected',
    });
    expect(
      await validate(dto, { whitelist: true, forbidNonWhitelisted: true }),
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ property: 'refreshToken' }),
      ]),
    );
  });
});
