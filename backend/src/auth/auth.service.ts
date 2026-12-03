import { HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { errorMessages } from 'src/common/constants/error-messages';
import { verifyHash } from 'src/common/helpers/hash';
import { type UserPayload } from 'src/types/auth';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  login(user: UserPayload) {
    const payload = { sub: user.id };

    return { access_token: this.jwtService.sign(payload) };
  }

  async validatePassword(username: string, password: string) {
    const user = await this.usersService.findOne(
      {
        where: {
          username,
        },
        select: {
          id: true,
          password: true,
        },
      },
      HttpStatus.UNAUTHORIZED,
      errorMessages.user[HttpStatus.UNAUTHORIZED],
    );

    if (user && (await verifyHash(password, user.password))) {
      return user;
    }

    return null;
  }
}
