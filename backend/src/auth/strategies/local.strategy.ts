import { HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { AuthService } from '../auth.service';
import { errorMessages } from 'src/common/constants/error-messages';
import { createException } from 'src/common/helpers/exception.factory';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly authService: AuthService) {
    super();
  }

  async validate(username: string, password: string) {
    const user = await this.authService.validatePassword(username, password);

    if (!user) {
      throw createException(
        UnauthorizedException,
        errorMessages.user[HttpStatus.UNAUTHORIZED],
      );
    }

    return { id: user.id };
  }
}
