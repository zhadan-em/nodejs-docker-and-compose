import * as Joi from 'joi';
import { DEFAULT_BACKEND_PORT } from '../common/constants/app';

const validationSchema = Joi.object({
  BACKEND_PORT: Joi.number().port().default(DEFAULT_BACKEND_PORT),

  DB_TYPE: Joi.string().valid('postgres').required(),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().port().default(5432),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_NAME: Joi.string().required(),

  JWT_SECRET: Joi.string().required(),

  ORIGIN: Joi.string()
    .uri({
      scheme: ['http', 'https'],
    })
    .required(),
});

export default validationSchema;
