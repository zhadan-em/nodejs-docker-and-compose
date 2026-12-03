import { Request } from 'express';
import { User } from 'src/users/entities/user.entity';

export type UserPayload = Pick<User, 'id'>;

export interface AuthenticatedRequest extends Request {
  user: UserPayload;
}
