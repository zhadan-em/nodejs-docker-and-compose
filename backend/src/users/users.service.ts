import {
  HttpStatus,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { FindManyOptions, FindOneOptions, Repository } from 'typeorm';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from './entities/user.entity';
import { hashValue } from 'src/common/helpers/hash';
import { createException } from 'src/common/helpers/exception.factory';
import { UpdateUserDto } from './dto/update-user.dto';
import { errorMessages } from 'src/common/constants/error-messages';

const EXCEPTIONS = {
  [HttpStatus.UNAUTHORIZED]: UnauthorizedException,
  [HttpStatus.NOT_FOUND]: NotFoundException,
};

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    const { email, password, username, about, avatar } = createUserDto;
    const hash = await hashValue(password);

    const user = this.userRepository.create({
      email,
      password: hash,
      username,
      about,
      avatar,
    });

    return this.userRepository.save(user);
  }

  async findOne(
    query: FindOneOptions<User>,
    errorStatusCode: Extract<
      HttpStatus,
      HttpStatus.UNAUTHORIZED | HttpStatus.NOT_FOUND
    > = HttpStatus.NOT_FOUND,
    errorMessage: string = errorMessages.user[HttpStatus.NOT_FOUND] ?? '',
  ) {
    const user = await this.userRepository.findOne(query);

    if (!user) {
      throw createException(EXCEPTIONS[errorStatusCode], errorMessage);
    }

    return user;
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const { password } = updateUserDto;
    const user = await this.findOne({
      where: {
        id,
      },
    });

    if (password) {
      updateUserDto.password = await hashValue(password);
    }

    this.userRepository.merge(user, updateUserDto);

    return this.userRepository.save(user);
  }

  findMany(query: FindManyOptions<User>) {
    return this.userRepository.find(query);
  }
}
