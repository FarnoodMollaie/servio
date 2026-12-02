import { NestFactory } from '@nestjs/core';
import { getModelToken } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import type { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';

import { AppModule } from '../app.module.js';
import { Roles } from '../user/enums/roles.enum.js';
import { User } from '../user/schema/user.schema.js';

async function seedAdmin() {
  const app = await NestFactory.createApplicationContext(AppModule);

  try {
    const config = app.get(ConfigService);

    const email = config
      .getOrThrow<string>('SEED_ADMIN_EMAIL')
      .trim()
      .toLowerCase();

    const password = config.getOrThrow<string>('SEED_ADMIN_PASSWORD');

    const firstName = config.getOrThrow<string>('SEED_ADMIN_FIRST_NAME').trim();
    const lastName = config.getOrThrow<string>('SEED_ADMIN_LAST_NAME').trim();

    if (password.length < 16) {
      throw new Error(
        'Seed admin password must contain at least 16 characters.',
      );
    }

    const userModel = app.get<Model<User>>(getModelToken(User.name));

    // 1. Check if the user already exists
    const existingUser = await userModel.findOne({ email });

    if (existingUser) {
      console.log('User already exists. No changes made.');
      return;
    }

    // 2. Hash the password
    const hashedPassword = await bcrypt.hash(password, 12);

    // 3. Create the first admin
    await userModel.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: Roles.ADMIN,
    });

    console.log(`Admin created successfully: ${email}`);
  } finally {
    await app.close();
  }
}

seedAdmin().catch((error: unknown) => {
  console.error('Admin seeding failed:', error);
  process.exitCode = 1;
});
