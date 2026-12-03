import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { errorMessages } from 'src/common/constants/error-messages';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();

    if (exception instanceof HttpException) {
      let statusCode: HttpStatus = exception.getStatus();
      const errorInfo = exception.getResponse();

      let message: unknown = errorMessages.base[statusCode];

      if (
        typeof errorInfo === 'object' &&
        'isCustom' in errorInfo &&
        'message' in errorInfo
      ) {
        message = errorInfo.message;
      }

      if (!message) {
        statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
        message = errorMessages.base[statusCode];
      }

      response.status(statusCode).send({ message });

      return;
    }

    const statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    response
      .status(statusCode)
      .send({ message: errorMessages.base[statusCode] });
  }
}
