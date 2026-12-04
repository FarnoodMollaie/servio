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
import { randomBytes } from 'node:crypto';
import { GetOrdersQueryDto } from './dtos/get-orders-query.dto.js';

@Injectable()
export class OrdersService {
  constructor(
    @InjectModel(Orders.name)
    private readonly ordersModel: Model<Orders>,
    private readonly menuService: MenuService,
  ) {}

  async getAllOrders(query: GetOrdersQueryDto) {
    const {
      orderNumber,
      completed,
      minPrice,
      maxPrice,
      startDate,
      endDate,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
    } = query;

    // Validate relationships between filters
    if (
      minPrice !== undefined &&
      maxPrice !== undefined &&
      minPrice > maxPrice
    ) {
      throw new BadRequestException('minPrice cannot be greater than maxPrice');
    }

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      throw new BadRequestException('startDate cannot be after endDate');
    }

    // Build MongoDB filters
    const filter: Record<string, unknown> = {};

    if (orderNumber?.trim()) {
      filter.orderNumber = orderNumber.trim().toUpperCase();
    }

    if (completed !== undefined) {
      filter.completed = completed;
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      filter.totalPrice = {
        ...(minPrice !== undefined && { $gte: minPrice }),
        ...(maxPrice !== undefined && { $lte: maxPrice }),
      };
    }

    if (startDate || endDate) {
      filter.createdAt = {
        ...(startDate && { $gte: new Date(startDate) }),
        ...(endDate && { $lte: new Date(endDate) }),
      };
    }

    const allowedSortFields = ['createdAt', 'totalPrice', 'orderNumber'];

    const safeSortBy = allowedSortFields.includes(sortBy)
      ? sortBy
      : 'createdAt';

    const sortDirection = sortOrder === 'asc' ? 1 : -1;
    const skip = (page - 1) * limit;

    const [orders, total] = await Promise.all([
      this.ordersModel
        .find(filter)
        .sort({ [safeSortBy]: sortDirection, _id: 1 })
        .skip(skip)
        .limit(limit)
        .exec(),

      this.ordersModel.countDocuments(filter),
    ]);

    return {
      data: orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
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

    const orderNumber = randomBytes(6).toString('hex').toUpperCase();
    // 6. Save the actual order structure
    return this.ordersModel.create({
      orderNumber,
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
