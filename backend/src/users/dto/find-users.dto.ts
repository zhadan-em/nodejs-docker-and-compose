import { IsOptional } from 'class-validator';

export class FindUsersDto {
  @IsOptional()
  query?: string;
}
