import { ApiProperty, OmitType } from '@nestjs/swagger';
import { User } from '../entities/user.entity';

export class CreateUserDto extends OmitType(User, [
  'id',
  'createdAt',
  'updatedAt',
  'wishes',
  'wishlists',
  'offers',
] as const) {}

export class CreateUserResponseDto extends OmitType(User, [
  'password',
  'email',
  'wishes',
  'wishlists',
  'offers',
] as const) {
  @ApiProperty({
    required: true,
  })
  about!: string;

  @ApiProperty({
    required: true,
  })
  avatar!: string;
}
