import {
  BadRequestException,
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
  In,
  Repository,
} from 'typeorm';
import { CreateWishlistDto } from './dto/create-wishlist.dto';
import { UpdateWishlistDto } from './dto/update-wishlist.dto';
import { Wishlist } from './entities/wishlist.entity';
import { DeleteParams } from 'src/types/typeorm';
import { createException } from 'src/common/helpers/exception.factory';
import { errorMessages } from 'src/common/constants/error-messages';
import { Wish } from 'src/wishes/entities/wish.entity';
import { WishesService } from 'src/wishes/wishes.service';

@Injectable()
export class WishlistsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Wishlist)
    private wishlistRepository: Repository<Wishlist>,
    private readonly wishesService: WishesService,
  ) {}

  async create(userId: number, createWishlistDto: CreateWishlistDto) {
    const { itemsId, ...restWishlist } = createWishlistDto;

    let existingWishes: Wish[] = [];

    if (itemsId && itemsId.length > 0) {
      existingWishes = await this.wishesService.findMany({
        where: {
          id: In(itemsId),
          owner: {
            id: userId,
          },
        },
      });

      if (existingWishes.length !== itemsId.length) {
        throw createException(
          BadRequestException,
          errorMessages.wishlist[HttpStatus.BAD_REQUEST],
        );
      }
    }

    const wishlist = this.wishlistRepository.create({
      ...restWishlist,
      items: existingWishes,
      owner: {
        id: userId,
      },
    });

    return await this.wishlistRepository.save(wishlist);
  }

  async findOne(query: FindOneOptions<Wishlist>) {
    const wishlist = await this.wishlistRepository.findOne(query);

    if (!wishlist) {
      throw createException(
        NotFoundException,
        errorMessages.wishlist[HttpStatus.NOT_FOUND],
      );
    }

    return wishlist;
  }

  findMany(query?: FindManyOptions<Wishlist>) {
    return this.wishlistRepository.find(query);
  }

  updateOne(wishlist: Wishlist, updateWishlistDto: UpdateWishlistDto) {
    this.wishlistRepository.merge(wishlist, updateWishlistDto);

    return this.wishlistRepository.save(wishlist);
  }

  removeOne(query: DeleteParams<Wishlist>) {
    return this.wishlistRepository.delete(query);
  }

  async updateSafely(
    userId: number,
    id: number,
    updateWishlistDto: UpdateWishlistDto,
  ) {
    const { owner, ...restWishlist } = await this.findOne({
      where: { id },
      relations: {
        owner: true,
      },
    });

    if (owner.id !== userId) {
      throw createException(
        ForbiddenException,
        errorMessages.base[HttpStatus.FORBIDDEN],
      );
    }

    const { itemsId, ...restUpdateWishlist } = updateWishlistDto;
    let existingWishes: Wish[] | null = null;

    if (itemsId) {
      if (itemsId.length > 0) {
        existingWishes = await this.wishesService.findMany({
          where: {
            id: In(itemsId),
            owner: {
              id: userId,
            },
          },
        });

        if (existingWishes.length !== itemsId.length) {
          throw createException(
            BadRequestException,
            errorMessages.wishlist[HttpStatus.BAD_REQUEST],
          );
        }
      } else {
        existingWishes = [];
      }
    } else {
      existingWishes = await this.wishesService.findMany({
        where: {
          wishlists: {
            id,
          },
          owner: {
            id: userId,
          },
        },
      });
    }

    restUpdateWishlist.items = existingWishes;

    const wishlistEntity = this.wishlistRepository.create(restWishlist);

    return this.updateOne(wishlistEntity, restUpdateWishlist);
  }

  async removeSafely(userId: number, id: number) {
    const wishlist = await this.findOne({
      where: { id },
      relations: {
        owner: true,
        items: true,
      },
    });

    if (wishlist.owner.id !== userId) {
      throw createException(
        ForbiddenException,
        errorMessages.base[HttpStatus.FORBIDDEN],
      );
    }

    await this.removeOne(wishlist.id);

    return wishlist;
  }
}
