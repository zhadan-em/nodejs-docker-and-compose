import { OmitType, PickType } from '@nestjs/swagger';
import { IsInt, IsPositive } from 'class-validator';
import { Offer } from '../entities/offer.entity';

export class CreateOfferDto extends PickType(Offer, [
  'amount',
  'hidden',
] as const) {
  @IsInt()
  @IsPositive()
  itemId!: number;
}

export class CreateOfferResponseDto extends OmitType(Offer, [
  'user',
  'item',
] as const) {}
