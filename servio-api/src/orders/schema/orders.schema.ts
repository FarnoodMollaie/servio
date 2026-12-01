import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { IMenuItems } from '../../menu/types/menu-types.js';

@Schema({ timestamps: true })
export class Orders {
  @Prop({ required: true })
  orderItems: IMenuItems[];
}

export const ordersSchema = SchemaFactory.createForClass(Orders);
