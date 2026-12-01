import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Menu {
  @Prop({ required: true })
  title: string;
  @Prop({ required: true })
  price: number;
}

export const menuSchema = SchemaFactory.createForClass(Menu);
