import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';
import { UserService } from '../user/user.service.js';
import { Roles } from '../user/enums/roles.enum.js';
import { UserStatus } from '../user/enums/user-status.enum.js';

describe('AuthService', () => {
  it('hashes new passwords, preserves the selected role, and only returns public fields', async () => {
    const input = {
      firstName: 'Sam',
      lastName: 'Green',
      email: 'sam@servio.test',
      password: 'a-new-password',
      role: Roles.ADMIN,
    };
    const users = {
      createUser: vi.fn().mockImplementation((body) => ({
        _id: 'new-user',
        ...body,
        refreshToken: 'secret-refresh-token',
      })),
    };
    const service = new AuthService(
      users as unknown as UserService,
      new JwtService(),
      new ConfigService(),
    );

    const result = await service.register(input);
    const saved = users.createUser.mock.calls[0][0];
    expect(saved.password).not.toBe(input.password);
    expect(await bcrypt.compare(input.password, saved.password)).toBe(true);
    expect(saved.role).toBe(Roles.ADMIN);
    expect(saved.status).toBe(UserStatus.ACTIVE);
    expect(result).toEqual({
      _id: 'new-user',
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      role: Roles.ADMIN,
      status: UserStatus.ACTIVE,
    });
    expect(result).not.toHaveProperty('password');
    expect(result).not.toHaveProperty('refreshToken');
  });
});
