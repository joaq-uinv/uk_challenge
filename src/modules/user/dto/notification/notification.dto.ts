import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  Length,
} from 'class-validator';
import { Transform } from 'class-transformer';

export enum NotificationType {
  SMS = 'SMS',
  WHATSAPP = 'WHATSAPP',
  CALL = 'CALL',
  EMAIL = 'EMAIL',
  PUSH = 'PUSH',
}

export class NotificationDto {
  @IsEnum(NotificationType, {
    message: 'type must be one of: SMS, WHATSAPP, CALL, EMAIL, PUSH',
  })
  @IsNotEmpty({ message: 'type is required' })
  type: NotificationType;

  @IsString({
    message: 'message must be a string',
  })
  @IsNotEmpty({
    message: 'message is required',
  })
  @Length(1, 1000, {
    message: 'message must be between 1 and 1000 characters',
  })
  @Transform(({ value }) => value?.trim())
  message: string;

  @IsOptional()
  @IsString({
    message: 'from must be a string',
  })
  @Length(1, 50, {
    message: 'from must be between 1 and 50 characters',
  })
  @Transform(({ value }) => value?.trim())
  from?: string; // For WhatsApp, this can be the sender number

  @IsOptional()
  @IsString({
    message: 'to must be a string',
  })
  @Length(1, 50, {
    message: 'to must be between 1 and 50 characters',
  })
  @Transform(({ value }) => value?.trim())
  to?: string; // Recipient identifier (phone, email, etc.)

  @IsOptional()
  @IsString({
    message: 'subject must be a string',
  })
  @Length(1, 200, {
    message: 'subject must not exceed 200 characters',
  })
  @Transform(({ value }) => value?.trim())
  subject?: string; // For email notifications
}
