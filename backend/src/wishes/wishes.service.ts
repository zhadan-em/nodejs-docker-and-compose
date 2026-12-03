import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpStatus,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  FindManyOptions,
  FindOneOptions,
  Repository,
} from 'typeorm';
import { CreateWishDto } from './dto/create-wish.dto';
import { UpdateWishDto } from './dto/update-wish.dto';
import { Wish } from './entities/wish.entity';
import { createException } from 'src/common/helpers/exception.factory';
import { errorMessages } from 'src/common/constants/error-messages';
import { DeleteParams } from 'src/types/typeorm';

@Injectable()
export class WishesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Wish)
    private wishRepository: Repository<Wish>,
  ) {}

  create(id: number, createWishDto: CreateWishDto) {
    const wishEntity = this.wishRepository.create({
      ...createWishDto,
      owner: { id },
    });

    return this.wishRepository.save(wishEntity);
  }

  async findOne(query: FindOneOptions<Wish>) {
    const wish = await this.wishRepository.findOne(query);

    if (!wish) {
      throw createException(
        NotFoundException,
        errorMessages.wish[HttpStatus.NOT_FOUND],
      );
    }

    return wish;
  }

  findMany(query?: FindManyOptions<Wish>) {
    return this.wishRepository.find(query);
  }

  async updateOne(wish: Wish, updateWishDto: UpdateWishDto) {
    this.wishRepository.merge(wish, updateWishDto);

    return this.wishRepository.save(wish);
  }

  removeOne(query: DeleteParams<Wish>) {
    return this.wishRepository.delete(query);
  }

  async updateSafely(userId: number, id: number, updateWishDto: UpdateWishDto) {
    const { owner, offers, ...restWish } = await this.findOne({
      where: {
        id,
      },
      relations: {
        owner: true,
        offers: true,
      },
    });

    if (owner.id !== userId) {
      throw createException(
        ForbiddenException,
        errorMessages.base[HttpStatus.FORBIDDEN],
      );
    }

    if (
      offers.length > 0 &&
      updateWishDto.price &&
      restWish.price !== updateWishDto.price
    ) {
      throw createException(
        BadRequestException,
        errorMessages.base[HttpStatus.BAD_REQUEST],
      );
    }

    const wishEntity = this.wishRepository.create(restWish);
    return this.updateOne(wishEntity, updateWishDto);
  }

  async removeSafely(userId: number, id: number) {
    const wish = await this.findOne({
      where: { id },
      relations: {
        owner: true,
        offers: true,
      },
    });

    if (wish.owner.id !== userId) {
      throw createException(
        ForbiddenException,
        errorMessages.base[HttpStatus.FORBIDDEN],
      );
    }

    if (wish.offers.length > 0) {
      throw createException(
        BadRequestException,
        errorMessages.base[HttpStatus.BAD_REQUEST],
      );
    }

    await this.removeOne(wish.id);

    return wish;
  }

  async copy(userId: number, id: number) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const wish = await queryRunner.manager.findOne(Wish, {
        where: { id },
        relations: {
          owner: true,
        },
        select: {
          id: true,
          link: true,
          name: true,
          description: true,
          image: true,
          price: true,
          owner: {
            id: true,
          },
        },
      });

      if (!wish) {
        throw createException(
          NotFoundException,
          errorMessages.wish[HttpStatus.NOT_FOUND],
        );
      }

      const { owner, name, link, description, image, price } = wish;

      if (owner.id === userId) {
        throw createException(
          ConflictException,
          errorMessages.wish[HttpStatus.CONFLICT],
        );
      }

      const wishEntity = queryRunner.manager.create(Wish, {
        name,
        link,
        description,
        image,
        price,
        owner: { id: userId },
      });
      const savedWish = await queryRunner.manager.save(wishEntity);
      await queryRunner.manager.increment(Wish, { id }, 'copied', 1);

      await queryRunner.commitTransaction();
      return savedWish;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }
}
