import { Module } from '@nestjs/common';
import { MenuController } from './menu.controller.js';
import { MenuService } from './menu.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { MongooseModule } from '@nestjs/mongoose';
import { Menu, menuSchema } from './schema/menu.schema.js';

@Module({
  imports: [
    AuthModule,
    MongooseModule.forFeature([{ name: Menu.name, schema: menuSchema }]),
  ],
  controllers: [MenuController],
  providers: [MenuService],
  exports: [MenuService],
})
export class MenuModule {}
