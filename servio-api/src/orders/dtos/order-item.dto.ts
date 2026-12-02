import { IsInt, IsMongoId, Min } from "class-validator";

export class OrderItemDto {
  @IsMongoId()
  menuItemId!: string;

  @IsInt()
  @Min(1)
  quantity!: number;
}
