import { HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { DEFAULT_JWT_SECRET } from 'src/common/constants/auth';
import { errorMessages } from 'src/common/constants/error-messages';
import { createException } from 'src/common/helpers/exception.factory';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('JWT_SECRET', DEFAULT_JWT_SECRET),
    });
  }

  async validate(jwtPayload: { sub: number }) {
    const user = await this.usersService.findOne(
      {
        where: {
          id: jwtPayload.sub,
        },
      },
      HttpStatus.UNAUTHORIZED,
      errorMessages.base[HttpStatus.UNAUTHORIZED],
    );

    if (!user) {
      throw createException(
        UnauthorizedException,
        errorMessages.base[HttpStatus.UNAUTHORIZED],
      );
    }

    return { id: jwtPayload.sub };
  }
}
