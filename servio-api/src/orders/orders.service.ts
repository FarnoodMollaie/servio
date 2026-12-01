import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Orders } from './schema/orders.schema.js';
import { Model } from 'mongoose';
import { createOrder } from './dtos/create-order.dtos.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Orders.name)
    private readonly ordersModel: Model<Orders>,
  ) {}
  async getAllOrders() {
    return await this.ordersModel.find().exec();
  }
  async createOrder(body: createOrder) {
    const order = await this.ordersModel.create(body);
    return order;
  }
  async updateOrder(body: Partial<createOrder>, id: string) {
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
