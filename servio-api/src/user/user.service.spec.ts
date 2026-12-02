import { ConflictException } from '@nestjs/common';
import type { Model } from 'mongoose';
import { UserService } from './user.service.js';
import type { User } from './schema/user.schema.js';

describe('UserService', () => {
  const model = { create: vi.fn(), find: vi.fn() };
  const service = new UserService(model as unknown as Model<User>);
  const input = {
    firstName: 'Sam',
    lastName: 'Green',
    email: 'sam@servio.test',
    password: 'hashed-password',
  };

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('lists newest users with an explicit projection that excludes credentials', async () => {
    const users = [{ _id: 'user-id', firstName: 'Sam' }];
    const query = {
      select: vi.fn().mockReturnThis(),
      sort: vi.fn().mockReturnThis(),
      lean: vi.fn().mockReturnThis(),
      exec: vi.fn().mockResolvedValue(users),
    };
    model.find.mockReturnValue(query);
    expect(await service.getAllUsers()).toEqual(users);
    expect(query.select).toHaveBeenCalledWith(
      '_id firstName lastName email role createdAt',
    );
    expect(query.sort).toHaveBeenCalledWith({ createdAt: -1, _id: -1 });
  });

  it('reports duplicate emails as a conflict, including concurrent creates', async () => {
    model.create.mockRejectedValue({ code: 11000 });
    await expect(service.createUser(input)).rejects.toThrow(ConflictException);
  });

  it('preserves unexpected database errors', async () => {
    const error = new Error('Database unavailable');
    model.create.mockRejectedValue(error);
    await expect(service.createUser(input)).rejects.toBe(error);
  });
});
