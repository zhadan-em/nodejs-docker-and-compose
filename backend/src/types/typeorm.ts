import { FindOptionsWhere } from 'typeorm';

export type DeleteParams<Entity> = string | number | FindOptionsWhere<Entity>;
