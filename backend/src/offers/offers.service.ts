import {
  HttpStatus,
  Injectable,
  NotFoundException,
  PreconditionFailedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  DataSource,
  FindManyOptions,
  FindOneOptions,
  Repository,
} from 'typeorm';
import { CreateOfferDto } from './dto/create-offer.dto';
import { Offer } from './entities/offer.entity';
import { createException } from 'src/common/helpers/exception.factory';
import { errorMessages } from 'src/common/constants/error-messages';
import { Wish } from 'src/wishes/entities/wish.entity';

@Injectable()
export class OffersService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Offer)
    private offerRepository: Repository<Offer>,
  ) {}

  async create(userId: number, createOfferDto: CreateOfferDto) {
    const queryRunner = this.dataSource.createQueryRunner();

    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const { itemId, ...restOffer } = createOfferDto;
      const wish = await queryRunner.manager.findOne(Wish, {
        where: {
          id: itemId,
        },
        relations: {
          owner: true,
        },
      });

      if (!wish) {
        throw createException(
          NotFoundException,
          errorMessages.wish[HttpStatus.NOT_FOUND],
        );
      }

      if (
        wish.owner.id === userId ||
        createOfferDto.amount > wish.price - wish.raised
      ) {
        throw createException(
          PreconditionFailedException,
          errorMessages.base[HttpStatus.PRECONDITION_FAILED],
        );
      }

      await queryRunner.manager.increment(
        Wish,
        { id: createOfferDto.itemId },
        'raised',
        createOfferDto.amount,
      );

      const offerEntity = queryRunner.manager.create(Offer, {
        ...restOffer,
        user: { id: userId },
        item: { id: itemId },
      });

      const savedOffer = await queryRunner.manager.save(offerEntity);

      await queryRunner.commitTransaction();
      return savedOffer;
    } catch (err) {
      await queryRunner.rollbackTransaction();
      throw err;
    } finally {
      await queryRunner.release();
    }
  }

  findMany(query?: FindManyOptions<Offer>) {
    return this.offerRepository.find(query);
  }

  async findOne(query: FindOneOptions<Offer>) {
    const offer = await this.offerRepository.findOne(query);

    if (!offer) {
      throw createException(
        NotFoundException,
        errorMessages.offer[HttpStatus.NOT_FOUND],
      );
    }

    return offer;
  }
}
