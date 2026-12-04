import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Types } from 'mongoose';

@Schema()
export class OrderItem {
  @Prop({
    type: Types.ObjectId,
    ref: 'Menu',
    required: true,
  })
  menuItemId!: Types.ObjectId;

  @Prop({ required: true })
  title!: string;

  @Prop({ required: true })
  unitPrice!: number;

  @Prop({ required: true, min: 1 })
  quantity!: number;
}

export const OrderItemSchema = SchemaFactory.createForClass(OrderItem);

@Schema({ timestamps: true })
export class Orders {
  @Prop({
    type: String,
    required: true,
    unique: true,
    index: true,
  })
  orderNumber!: string;
  @Prop({ type: [OrderItemSchema], required: true })
  orderItems!: OrderItem[];
  @Prop({ default: false })
  completed!: boolean;

  @Prop({ required: true })
  totalPrice!: number;
}

export const OrderSchema = SchemaFactory.createForClass(Orders);
