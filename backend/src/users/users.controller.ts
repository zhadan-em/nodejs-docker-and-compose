import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { type AuthenticatedRequest } from 'src/types/auth';
import { FindUsersDto } from './dto/find-users.dto';
import { ILike } from 'typeorm';
import { WishesService } from 'src/wishes/wishes.service';

@ApiTags('users')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly wishesService: WishesService,
  ) {}

  @Get('me')
  async findMe(@Req() req: AuthenticatedRequest) {
    const user = await this.usersService.findOne({
      where: {
        id: req.user.id,
      },
      select: {
        id: true,
        email: true,
        username: true,
        avatar: true,
        about: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return { ...user };
  }

  @Patch('me')
  update(
    @Req() req: AuthenticatedRequest,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return this.usersService.update(req.user.id, updateUserDto);
  }

  @Get(':username')
  async findOne(@Param('username') username: string) {
    const user = await this.usersService.findOne({
      where: {
        username,
      },
    });

    return user;
  }

  @Post('find')
  @HttpCode(HttpStatus.OK)
  async findMany(@Body() findUsersDto: FindUsersDto) {
    const { query } = findUsersDto;

    if (query) {
      const searchPattern = `%${query}%`;
      const users = await this.usersService.findMany({
        where: [
          { email: ILike(searchPattern) },
          { username: ILike(searchPattern) },
        ],
      });

      return users;
    }

    return [];
  }

  @Get('me/wishes')
  findMyWishes(@Req() req: AuthenticatedRequest) {
    return this.wishesService.findMany({
      where: { owner: { id: req.user.id } },
      relations: {
        owner: true,
        offers: {
          user: true,
        },
      },
    });
  }

  @Get(':username/wishes')
  findAnotherWishes(@Param('username') username: string) {
    return this.wishesService.findMany({
      where: { owner: { username } },
      relations: {
        offers: {
          user: true,
        },
        owner: true,
      },
    });
  }
}
