import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  ManyToMany,
  JoinTable,
} from 'typeorm';
import {
  IsOptional,
  Length,
  MaxLength,
  IsString,
  IsUrl,
  IsNotEmpty,
} from 'class-validator';
import { User } from '../../users/entities/user.entity';
import { Wish } from '../../wishes/entities/wish.entity';

@Entity()
export class Wishlist {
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

  @Column({ type: 'varchar', length: 1500, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(1500)
  description?: string;

  @Column()
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  image!: string;

  @ManyToOne(() => User, (user) => user.wishlists)
  owner!: User;

  @ManyToMany(() => Wish, (wish) => wish.wishlists, {
    onDelete: 'CASCADE',
  })
  @JoinTable()
  items!: Wish[];
}
