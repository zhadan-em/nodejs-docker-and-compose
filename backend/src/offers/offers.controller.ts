import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { OffersService } from './offers.service';
import { CreateOfferDto } from './dto/create-offer.dto';
import { type AuthenticatedRequest } from 'src/types/auth';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';

@ApiTags('offers')
@UseGuards(JwtAuthGuard)
@Controller('offers')
export class OffersController {
  constructor(private readonly offersService: OffersService) {}

  @Post()
  create(
    @Req() req: AuthenticatedRequest,
    @Body() createOfferDto: CreateOfferDto,
  ) {
    return this.offersService.create(req.user.id, createOfferDto);
  }

  @Get()
  findAll() {
    return this.offersService.findMany({
      relations: {
        user: true,
      },
    });
  }

  @Get(':id')
  findOne(@Param('id') id: number) {
    return this.offersService.findOne({
      where: {
        id,
      },
      relations: {
        user: true,
        item: true,
      },
    });
  }
}
