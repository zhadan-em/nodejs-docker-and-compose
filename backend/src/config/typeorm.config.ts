import { ConfigService, ConfigModule } from '@nestjs/config';
import { TypeOrmModuleAsyncOptions } from '@nestjs/typeorm';

const typeOrmConfigAsync: TypeOrmModuleAsyncOptions = {
  imports: [ConfigModule],
  useFactory: (configService: ConfigService) => {
    return {
      type: configService.get<'postgres'>('DB_TYPE'),
      host: configService.get<string>('DB_HOST'),
      port: configService.get<number>('DB_PORT'),
      username: configService.get<string>('DB_USERNAME'),
      password: configService.get<string>('DB_PASSWORD'),
      database: configService.get<string>('DB_NAME'),
      schema: configService.get<string>('DB_SCHEMA'),
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      synchronize: true,
      //migrations: [__dirname + '/../database/migrations/*{.ts,.js}'],
      //synchronize: false,
    };
  },
  inject: [ConfigService],
};

export default typeOrmConfigAsync;
