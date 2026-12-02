import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { UserModule } from './user.module.js';
import { UserController } from './user.controller.js';

@Module({
  imports: [AuthModule, UserModule],
  controllers: [UserController],
})
export class UserManagementModule {}
