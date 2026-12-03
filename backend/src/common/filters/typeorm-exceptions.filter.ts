import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpStatus,
} from '@nestjs/common';
import { QueryFailedError } from 'typeorm';
import { Response, Request } from 'express';
import { postgresErrorCode } from 'src/common/constants/postgrsql-error-codes';
import { errorMessages } from 'src/common/constants/error-messages';

@Catch(QueryFailedError)
export class TypeOrmExceptionFilter implements ExceptionFilter {
  catch(
    exception: QueryFailedError & {
      code?: string;
      table?: Exclude<keyof typeof errorMessages, 'base'>;
    },
    host: ArgumentsHost,
  ) {
    const ctx = host.switchToHttp();

    const response = ctx.getResponse<Response>();

    let statusCode: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = errorMessages.base[statusCode];

    if (exception.code === postgresErrorCode.UNIQUE_VIOLATION) {
      statusCode = HttpStatus.CONFLICT;
      message =
        (exception.table && errorMessages[exception.table]?.[statusCode]) ??
        errorMessages.base[statusCode];
    }

    response.status(statusCode).send({ message });
  }
}
