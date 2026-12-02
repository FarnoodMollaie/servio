import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User } from './schema/user.schema.js';
import { Model } from 'mongoose';
import { ICreateUser } from './types/create-user.js';

@Injectable()
export class UserService {
  constructor(
    @InjectModel(User.name)
    private readonly userModel: Model<User>,
  ) {}

  async createUser(body: ICreateUser) {
    try {
      return await this.userModel.create(body);
    } catch (error) {
      if (
        typeof error === 'object' &&
        error !== null &&
        'code' in error &&
        error.code === 11000
      ) {
        throw new ConflictException(
          'A user with this email address already exists.',
        );
      }
      throw error;
    }
  }
  async getAllUsers() {
    return this.userModel
      .find()
      .select('_id firstName lastName email role createdAt')
      .sort({ createdAt: -1, _id: -1 })
      .lean()
      .exec();
  }
  async findUserById(id: string) {
    const user = await this.userModel
      .findById(id)
      .select('_id firstName lastName email role')
      .exec();
    if (!user) throw new NotFoundException('User not Found!');
    return user;
  }
  async findUserByEmail(email: string) {
    const user = await this.userModel.findOne({ email }).exec();
    return user;
  }
  async saveRefreshToken(userId: string, refreshToken: string) {
    return await this.userModel.findOneAndUpdate(
      { _id: userId },
      { refreshToken },
    );
  }
  async revokeRefreshTokenHash(userId: string, refreshToken: string) {
    return await this.userModel.findOneAndUpdate(
      { _id: userId, refreshToken },
      { $set: { refreshToken: null } },
    );
  }
  async rotateRefreshTokenHash(
    userId: string,
    oldRefreshToken: string,
    refreshToken: string,
  ) {
    return this.userModel.findOneAndUpdate(
      {
        _id: userId,
        refreshTokenHash: oldRefreshToken,
      },
      {
        $set: { refreshTokenHash: refreshToken },
      },
      { new: true },
    );
  }
}
