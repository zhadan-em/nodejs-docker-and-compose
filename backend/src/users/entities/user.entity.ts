import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import {
  Length,
  IsOptional,
  IsString,
  IsUrl,
  IsNotEmpty,
  IsEmail,
  MinLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Exclude } from 'class-transformer';
import { Offer } from '../../offers/entities/offer.entity';
import { Wish } from '../../wishes/entities/wish.entity';
import { Wishlist } from '../../wishlists/entities/wishlist.entity';

@Entity()
export class User {
  @ApiProperty({
    description: 'Уникальный идентификатор пользователя',
    example: 1,
    readOnly: true,
  })
  @PrimaryGeneratedColumn()
  id!: number;

  @ApiProperty({
    description: 'Дата создания пользователя',
    example: '2024-01-15T10:30:00.000Z',
    type: 'string',
    format: 'date-time',
    readOnly: true,
  })
  @CreateDateColumn()
  createdAt!: Date;

  @ApiProperty({
    description: 'Дата последнего обновления данных пользователя',
    example: '2024-01-20T15:45:00.000Z',
    type: 'string',
    format: 'date-time',
    readOnly: true,
  })
  @UpdateDateColumn()
  updatedAt!: Date;

  @ApiProperty({
    description: 'Уникальное имя пользователя',
    example: 'exampleuser',
  })
  @Column({ type: 'varchar', length: 30, unique: true })
  @IsString()
  @IsNotEmpty()
  @Length(2, 30)
  username!: string;

  @ApiPropertyOptional({
    description: 'Описание профиля пользователя',
    example: 'Люблю дарить и получать подарки!',
    default: 'Пока ничего не рассказал о себе',
  })
  @Column({
    type: 'varchar',
    length: 200,
    default: 'Пока ничего не рассказал о себе',
  })
  @ValidateIf((object, value) => value !== '')
  @IsOptional()
  @IsString()
  @Length(2, 200)
  about?: string;

  @ApiPropertyOptional({
    description: 'URL аватара пользователя',
    example: 'https://i.pravatar.cc/300',
    format: 'url',
    default: 'https://i.pravatar.cc/300',
  })
  @Column({ default: 'https://i.pravatar.cc/300' })
  @IsOptional()
  @IsUrl({
    protocols: ['http', 'https'],
    require_protocol: true,
  })
  avatar?: string;

  @ApiProperty({
    description: 'Адрес электронной почты пользователя',
    example: 'exampleuser@example.com',
    format: 'email',
  })
  @Column({ unique: true, select: false })
  @Exclude({ toPlainOnly: true })
  @IsNotEmpty()
  @IsEmail()
  email!: string;

  @ApiProperty({
    description: 'Пароль пользователя (хранится в зашифрованном виде)',
    example: 'somestrongpassword',
    minLength: 10,
  })
  @Column({ select: false })
  @Exclude({ toPlainOnly: true })
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  password!: string;

  @OneToMany(() => Wish, (wish) => wish.owner)
  wishes!: Wish[];

  @OneToMany(() => Offer, (offer) => offer.user)
  offers!: Offer[];

  @OneToMany(() => Wishlist, (wishlist) => wishlist.owner)
  wishlists!: Wishlist[];
}
