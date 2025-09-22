import {
  IsString,
  IsEmail,
  IsOptional,
  IsNotEmpty,
  Length,
  Matches,
  IsEnum,
  IsPhoneNumber,
} from 'class-validator';
import { Transform } from 'class-transformer';

import { UserStatus } from '../types/user.types';
import { NAME_REGEX, EMAIL_REGEX, PHONE_REGEX } from '../types/user.types';

export class CreateUserDto {
  @IsString({
    message: 'Name must be a string',
  })
  @IsNotEmpty({
    message: 'Name is required',
  })
  @Length(2, 255, { message: 'Name must be between 2 and 255 characters' })
  @Matches(NAME_REGEX, {
    message: 'Name can only contain letters, spaces, hyphens, and apostrophes',
  })
  @Transform(({ value }) => value?.trim())
  name: string;

  @IsEmail(
    {},
    {
      message: 'Please provide a valid email address',
    },
  )
  @IsNotEmpty({
    message: 'Email is required',
  })
  @Matches(EMAIL_REGEX, { message: 'Please provide a valid email format' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email: string;

  @IsString({
    message: 'Phone must be a string',
  })
  @IsNotEmpty({
    message: 'Phone is required',
  })
  @Length(10, 20, {
    message: 'Phone must be between 10 and 20 characters',
  })
  @Matches(PHONE_REGEX, {
    message:
      'Please provide a valid phone number (10-15 digits, optionally starting with +)',
  })
  @Transform(({ value }) => value?.trim())
  phone: string;

  @IsOptional()
  @IsEnum([UserStatus.ACTIVE, UserStatus.INACTIVE], {
    message: 'Status must be one of: active, inactive',
  })
  @Transform(({ value }) => value || 'active')
  status?: UserStatus = UserStatus.ACTIVE;
}
