import {
  IsString,
  IsOptional,
  IsEnum,
  IsArray,
  IsObject,
  IsUUID,
  Length,
} from 'class-validator';
import { Transform } from 'class-transformer';

import { ActionType } from '../../entities/UserHistory/UserHistory.entity';

export class UpdateUserHistoryDto {
  @IsOptional()
  @IsUUID(4, {
    message: 'userId must be a valid UUID',
  })
  @Transform(({ value }) => value?.trim())
  userId?: string;

  @IsOptional()
  @IsEnum(ActionType, {
    message: 'action must be one of: CREATE, UPDATE, DELETE',
  })
  action?: ActionType;

  @IsOptional()
  @IsArray({
    message: 'changedFields must be an array',
  })
  @IsString({
    each: true,
    message: 'Each changed field must be a string',
  })
  changedFields?: string[];

  @IsOptional()
  @IsObject({
    message: 'previousValues must be an object',
  })
  previousValues?: Record<string, any>;

  @IsOptional()
  @IsObject({
    message: 'newValues must be an object',
  })
  newValues?: Record<string, any>;

  @IsOptional()
  @IsString({
    message: 'description must be a string',
  })
  @Length(0, 500, {
    message: 'description must not exceed 500 characters',
  })
  @Transform(({ value }) => value?.trim())
  description?: string;
}
