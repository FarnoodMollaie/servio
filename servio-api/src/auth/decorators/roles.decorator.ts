import { SetMetadata } from '@nestjs/common';
import { Roles as RulesEnum } from '../../user/enums/roles.enum.js';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: RulesEnum[]) => SetMetadata(ROLES_KEY, roles);
