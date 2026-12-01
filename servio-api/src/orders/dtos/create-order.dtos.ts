import { IsArray, IsNotEmpty } from 'class-validator';
import { IMenuItems } from '../../menu/types/menu-types.js';

export class createOrder {
  @IsNotEmpty()
  @IsArray()
  orderItems: IMenuItems[];
}
