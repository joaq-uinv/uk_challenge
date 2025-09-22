import {
  IsString,
  IsEmail,
  IsOptional,
  Length,
  Matches,
  IsEnum,
  IsPhoneNumber,
} from 'class-validator';
import { Transform } from 'class-transformer';
import type { UserStatus } from '../types/user.types';
import { NAME_REGEX, EMAIL_REGEX, PHONE_REGEX } from '../types/user.types';

export class UpdateUserDto {
  @IsOptional()
  @IsString({ message: 'Name must be a string' })
  @Length(2, 255, { message: 'Name must be between 2 and 255 characters' })
  @Matches(NAME_REGEX, {
    message: 'Name can only contain letters, spaces, hyphens, and apostrophes',
  })
  @Transform(({ value }) => value?.trim())
  name?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Please provide a valid email address' })
  @Matches(EMAIL_REGEX, { message: 'Please provide a valid email format' })
  @Transform(({ value }) => value?.toLowerCase().trim())
  email?: string;

  @IsOptional()
  @IsString({ message: 'Phone must be a string' })
  @Matches(PHONE_REGEX, {
    message:
      'Please provide a valid phone number (10-15 digits, optionally starting with +)',
  })
  @Transform(({ value }) => value?.trim())
  phone?: string;

  @IsOptional()
  @IsEnum(['active', 'inactive', 'suspended', 'deleted'], {
    message: 'Status must be one of: active, inactive, suspended, deleted',
  })
  @Transform(({ value }) => value?.trim())
  status?: UserStatus;
}
