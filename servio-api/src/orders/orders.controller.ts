import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { OrdersService } from './orders.service.js';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { Roles as RolesEnum } from '../user/enums/roles.enum.js';
import { createOrder } from './dtos/create-order.dtos.js';
import { UpdateOrder } from './dtos/update-order.dtos.js';
import { GetOrdersQueryDto } from './dtos/get-orders-query.dto.js';

@Controller('orders')
export class OrdersController {
  constructor(private readonly orderService: OrdersService) {}
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(RolesEnum.ADMIN, RolesEnum.STAFF)
  @Get()
  getAllOrders(@Query() query: GetOrdersQueryDto) {
    return this.orderService.getAllOrders(query);
  }
  @Post()
  createOrder(@Body() body: createOrder) {
    return this.orderService.createOrder(body);
  }

  @Roles(RolesEnum.ADMIN, RolesEnum.STAFF)
  @Patch(':id')
  updateOrder(@Body() body: UpdateOrder, @Param('id') id: string) {
    return this.orderService.updateOrder(body, id);
  }

  @Roles(RolesEnum.ADMIN, RolesEnum.STAFF)
  @Delete(':id')
  deleteOrder(@Param('id') id: string) {
    return this.orderService.deleteOrder(id);
  }
}
