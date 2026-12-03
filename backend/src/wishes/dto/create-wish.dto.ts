import { OmitType, PickType } from '@nestjs/swagger';
import { Wish } from '../entities/wish.entity';

export class CreateWishDto extends PickType(Wish, [
  'name',
  'link',
  'price',
  'description',
  'image',
] as const) {}

export class CreateWishResponseDto extends OmitType(Wish, ['owner'] as const) {}
