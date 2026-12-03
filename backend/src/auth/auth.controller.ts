import {
  Controller,
  Post,
  Body,
  UseGuards,
  Req,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiTags,
  ApiConflictResponse,
  ApiOperation,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { UsersService } from 'src/users/users.service';
import {
  CreateUserDto,
  CreateUserResponseDto,
} from 'src/users/dto/create-user.dto';
import { LocalAuthGuard } from './guards/local-auth.guard';
import { ErrorResponseDto } from 'src/common/dto/error-response.dto';
import { errorMessages } from 'src/common/constants/error-messages';
import { type AuthenticatedRequest } from 'src/types/auth';

@ApiTags('auth')
@Controller()
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly usersService: UsersService,
  ) {}

  @ApiOperation({
    summary: 'Зарегистрировать пользователя',
    description: 'Создает нового пользователя',
  })
  @ApiOkResponse({
    description: 'Пользователь успешно зарегистрирован',
    type: CreateUserResponseDto,
  })
  @ApiBadRequestResponse({
    description: errorMessages.base[HttpStatus.BAD_REQUEST],
    type: ErrorResponseDto,
  })
  @ApiConflictResponse({
    description: errorMessages.user[HttpStatus.CONFLICT],
    type: ErrorResponseDto,
  })
  @Post('signup')
  signup(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @UseGuards(LocalAuthGuard)
  @Post('signin')
  signin(@Req() req: AuthenticatedRequest) {
    return this.authService.login(req.user);
  }
}
