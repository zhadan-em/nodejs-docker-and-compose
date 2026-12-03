import { HttpException, Type } from '@nestjs/common';

export const createException = <T extends HttpException>(
  ExceptionClass: Type<T>,
  message?: string,
) => {
  return new ExceptionClass({
    message,
    isCustom: true,
  });
};
