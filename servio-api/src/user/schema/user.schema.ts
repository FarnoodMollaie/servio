import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Roles } from '../enums/roles.enum.js';
import { UserStatus } from '../enums/user-status.enum.js';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true, trim: true, lowercase: true })
  email: string;
  @Prop({ required: true })
  firstName: string;
  @Prop({ required: true })
  lastName: string;
  @Prop({ required: true })
  password: string;
  @Prop({ type: String, enum: Object.values(Roles), default: Roles.STAFF })
  role: Roles;
  @Prop({
    type: String,
    enum: Object.values(UserStatus),
    default: UserStatus.INACTIVE,
  })
  status: UserStatus;
}

export const userSchema = SchemaFactory.createForClass(User);
