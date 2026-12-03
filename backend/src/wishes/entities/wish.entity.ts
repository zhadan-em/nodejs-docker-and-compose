import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  ManyToMany,
} from 'typeorm';
import {
  Length,
  IsString,
  IsUrl,
  IsNotEmpty,
  IsNumber,
  IsPositive,
  IsOptional,
} from 'class-validator';
import { Offer } from '../../offers/entities/offer.entity';
import { Wishlist } from '../../wishlists/entities/wishlist.entity';
import { User } from 'src/users/entities/user.entity';
import { numericTransformer } from 'src/common/helpers/database-transformers';

@Entity()
export class Wish {
  @PrimaryGeneratedColumn()
  id!: number;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  @Column({ type: 'varchar', length: 250 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 250)
  name!: string;

  @Column()
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  link!: string;

  @Column()
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  image!: string;

  @Column({
    type: 'numeric',
    precision: 100,
    scale: 2,
    transformer: numericTransformer,
  })
  @IsNotEmpty()
  @IsNumber()
  @IsPositive()
  price!: number;

  @Column({
    type: 'numeric',
    precision: 100,
    scale: 2,
    transformer: numericTransformer,
    default: '0.00',
  })
  @IsOptional()
  @IsNumber()
  @IsPositive()
  raised!: number;

  @Column({ type: 'varchar', length: 1024 })
  @IsString()
  @IsNotEmpty()
  @Length(1, 1024)
  description!: string;

  @Column({ type: 'int', default: 0 })
  copied?: number;

  @ManyToOne(() => User, (user) => user.wishes)
  owner!: User;

  @OneToMany(() => Offer, (offer) => offer.item, { onDelete: 'CASCADE' })
  offers!: Offer[];

  @ManyToMany(() => Wishlist, (wishlist) => wishlist.items)
  wishlists!: Wishlist[];
}
