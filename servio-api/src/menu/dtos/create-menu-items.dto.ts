import { IsNotEmpty, IsNumber, IsString } from 'class-validator';

export class createMenuItem {
  @IsNotEmpty()
  @IsString()
  title: string;
  @IsNotEmpty()
  @IsNumber()
  price: number;
}
