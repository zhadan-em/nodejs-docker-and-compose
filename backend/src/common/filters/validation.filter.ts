import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  BadRequestException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { errorMessages } from 'src/common/constants/error-messages';

@Catch(BadRequestException)
export class ValidationFilter implements ExceptionFilter {
  catch(exception: BadRequestException, host: ArgumentsHost) {
    const status: HttpStatus = exception.getStatus();

    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();

    response.status(status).send({ message: errorMessages.base[status] });
  }
}
