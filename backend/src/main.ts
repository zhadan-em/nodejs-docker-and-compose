import { NestFactory, Reflector } from '@nestjs/core';
import { ClassSerializerInterceptor, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { DEFAULT_APP_PORT } from './common/constants/app';
import { ValidationFilter } from './common/filters/validation.filter';
import { TypeOrmExceptionFilter } from './common/filters/typeorm-exceptions.filter';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const port = configService.get<number>('APP_PORT', DEFAULT_APP_PORT);
  const origin = configService.get<string>('ORIGIN');

  app.enableCors({
    origin,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  const config = new DocumentBuilder()
    .setTitle('КупиПодариДай')
    .setDescription('API для сервиса вишлистов')
    .setVersion('1.0.0')
    .addServer('http://localhost:3001', 'Development')
    .addBearerAuth()
    .build();
  const documentFactory = () => SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, documentFactory, {
    jsonDocumentUrl: '/api/swagger.json',
    swaggerOptions: {
      persistAuthorization: true,
      filter: true,
      tryItOutEnabled: true,
      docExpansion: 'list',
    },
  });

  app.useGlobalFilters(
    new AllExceptionsFilter(),
    new TypeOrmExceptionFilter(),
    new ValidationFilter(),
  );

  await app.listen(port);
}
bootstrap().catch((err) => {
  console.error('Ошибка при старте приложения: ', err);
});
