import { Roles } from '../enums/roles.enum.js';
import { UserStatus } from '../enums/user-status.enum.js';
export interface ICreateUser {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role?: Roles;
  status?: UserStatus;
}
