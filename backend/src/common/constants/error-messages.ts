import { HttpStatus } from '@nestjs/common';

export const errorMessages: Record<
  string,
  Partial<{ [key in HttpStatus]: string }>
> = {
  base: {
    [HttpStatus.BAD_REQUEST]: 'Ошибка валидации переданных значений',
    [HttpStatus.INTERNAL_SERVER_ERROR]: 'На сервере произошла ошибка',
    [HttpStatus.CONFLICT]: 'Указанные данные уже существуют в системе',
    [HttpStatus.UNAUTHORIZED]: 'Необходима авторизация',
    [HttpStatus.FORBIDDEN]: 'Ошибка доступа',
    [HttpStatus.NOT_FOUND]: 'Объект не найден',
    [HttpStatus.PRECONDITION_FAILED]:
      'Переданы некорректные данные или нарушены бизнес-правила сервера',
  },
  user: {
    [HttpStatus.NOT_FOUND]: 'Пользователь не найден',
    [HttpStatus.CONFLICT]:
      'Пользователь с таким email или username уже зарегистрирован',
    [HttpStatus.UNAUTHORIZED]: 'Некорректная пара логин и пароль',
  },
  wish: {
    [HttpStatus.NOT_FOUND]: 'Подарок не найден',
    [HttpStatus.CONFLICT]: 'Подарок уже есть в вашем списке желаний',
  },
  offer: {
    [HttpStatus.NOT_FOUND]: 'Заявка не найдена',
  },
  wishlist: {
    [HttpStatus.NOT_FOUND]: 'Список желаний не найден',
  },
};
