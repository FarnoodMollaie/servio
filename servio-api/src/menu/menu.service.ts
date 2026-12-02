import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Menu } from './schema/menu.schema.js';
import { Model } from 'mongoose';
import { createMenuItem } from './dtos/create-menu-items.dto.js';

@Injectable()
export class MenuService {
  constructor(
    @InjectModel(Menu.name)
    private readonly menuModel: Model<Menu>,
  ) {}

  async getMenuItems() {
    return await this.menuModel.find().exec();
  }
  async findByIds(ids: string[]) {
    return this.menuModel
      .find({
        _id: { $in: ids },
      })
      .exec();
  }
  async createMenuItem(body: createMenuItem) {
    const menuItem = await this.menuModel.create(body);
    return menuItem;
  }
  async updateMenuItem(body: Partial<createMenuItem>, menuItemId: string) {
    const menuItem = await this.menuModel.findOneAndUpdate(
      { _id: menuItemId },
      body,
      { new: true },
    );
    if (!menuItem) throw new NotFoundException('Menu item not found!');
    return menuItem;
  }

  async deleteMenuItem(menuItemId: string) {
    const menuItem = await this.menuModel.findOneAndDelete({ _id: menuItemId });
    if (!menuItem) throw new NotFoundException('Menu item not found!');
    return { message: 'Menu item deleted successfully' };
  }
}
