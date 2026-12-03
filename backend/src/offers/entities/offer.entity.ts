import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
} from 'typeorm';
import {
  IsOptional,
  IsBoolean,
  IsNotEmpty,
  IsNumber,
  IsPositive,
} from 'class-validator';
import { User } from '../../users/entities/user.entity';
import { Wish } from '../../wishes/entities/wish.entity';
import { Transform } from 'class-transformer';
import { numericTransformer } from 'src/common/helpers/database-transformers';

@Entity()
export class Offer {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({
    type: 'numeric',
    precision: 100,
    scale: 2,
    transformer: numericTransformer,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  amount!: number;

  @Column({ type: 'boolean', default: false })
  @IsOptional()
  @IsBoolean()
  hidden?: boolean;

  @ManyToOne(() => User, (user) => user.offers)
  @Transform(({ obj }: { obj: Offer }) => {
    return obj.hidden ? undefined : obj.user;
  })
  user!: User;

  @ManyToOne(() => Wish, (wish) => wish.offers)
  item!: Wish;
}
