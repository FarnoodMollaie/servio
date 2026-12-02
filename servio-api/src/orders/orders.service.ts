import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Orders } from './schema/orders.schema.js';
import { Model, Types } from 'mongoose';
import { createOrder } from './dtos/create-order.dtos.js';
import { UpdateOrder } from './dtos/update-order.dtos.js';
import { MenuService } from '../menu/menu.service.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Orders.name)
    private readonly ordersModel: Model<Orders>,
    private readonly menuService: MenuService,
  ) {}
  async getAllOrders() {
    return await this.ordersModel.find().exec();
  }
  async createOrder(body: createOrder) {
    // 1. Extract requested menu item IDs
    const ids = body.orderItems.map((item) => item.menuItemId);

    // 2. Get actual menu items from MongoDB
    const menuItems = await this.menuService.findByIds(ids);

    // 3. Build a lookup map
    const menuMap = new Map(
      menuItems.map((item) => [item._id.toString(), item]),
    );

    // 4. Build order snapshots
    const orderItems = body.orderItems.map((item) => {
      const menuItem = menuMap.get(item.menuItemId);

      if (!menuItem) {
        throw new BadRequestException(`Menu item ${item.menuItemId} not found`);
      }

      return {
        menuItemId: new Types.ObjectId(item.menuItemId),
        title: menuItem.title,
        unitPrice: menuItem.price,
        quantity: item.quantity,
      };
    });

    // 5. Calculate total on the server
    const totalPrice = orderItems.reduce(
      (total, item) => total + item.unitPrice * item.quantity,
      0,
    );

    // 6. Save the actual order structure
    return this.ordersModel.create({
      orderItems,
      totalPrice,
      completed: false,
    });
  }
  async updateOrder(body: UpdateOrder, id: string) {
    const order = await this.ordersModel.findOneAndUpdate({ _id: id }, body);
    if (!order) throw new NotFoundException('Order not found!');
    return order;
  }

  async deleteOrder(id: string) {
    const order = await this.ordersModel.findOneAndDelete({ _id: id });
    if (!order) throw new NotFoundException('Order not found!');
    return order;
  }
}
