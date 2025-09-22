import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { Twilio } from 'twilio';
import { UserService } from './user.service';
import {
  NotificationDto,
  NotificationType,
} from '../dto/notification/notification.dto';

@Injectable()
export class NotificationService {
  private twilioClient: Twilio;

  constructor(private userService: UserService) {
    this.twilioClient = new Twilio(
      process.env.TWILIO_ACCOUNT_SID,
      process.env.TWILIO_AUTH_TOKEN,
    );
  }

  async sendNotification(
    userId: string,
    notificationDto: NotificationDto,
  ): Promise<any> {
    const user = await this.userService.findOne(userId);

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    try {
      switch (notificationDto.type) {
        case NotificationType.SMS:
          return await this.sendSMS(
            user.dataValues.phone,
            notificationDto.message,
          );

        case NotificationType.WHATSAPP:
          return await this.sendWhatsApp(
            user.dataValues.phone,
            notificationDto.message,
            notificationDto.from,
          );

        case NotificationType.CALL:
          return await this.makeCall(
            user.dataValues.phone,
            notificationDto.message,
          );

        default:
          throw new BadRequestException('Invalid notification type');
      }
    } catch (error) {
      throw new Error(`Failed to send notification: ${error.message}`);
    }
  }

  private async sendSMS(phoneNumber: string, message: string): Promise<any> {
    try {
      const result = await this.twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER as string,
        to: phoneNumber,
      });

      return {
        success: true,
        messageSid: result.sid,
        status: result.status,
        to: result.to,
        from: result.from,
        body: result.body,
      };
    } catch (error) {
      throw new Error(`SMS sending failed: ${error.message}`);
    }
  }

  private async sendWhatsApp(
    phoneNumber: string,
    message: string,
    from?: string,
  ): Promise<any> {
    try {
      // Format phone number for WhatsApp (remove + and add whatsapp: prefix)
      const formattedPhone = phoneNumber.startsWith('+')
        ? phoneNumber.substring(1)
        : phoneNumber;

      const whatsappTo = `whatsapp:+${formattedPhone}`;
      const whatsappFrom = from
        ? `whatsapp:+${from.replace('+', '')}`
        : `whatsapp:${process.env.TWILIO_WHATSAPP_NUMBER as string}`;

      const result = await this.twilioClient.messages.create({
        body: message,
        from: whatsappFrom,
        to: whatsappTo,
      });

      return {
        success: true,
        messageSid: result.sid,
        status: result.status,
        to: result.to,
        from: result.from,
        body: result.body,
      };
    } catch (error) {
      throw new Error(`WhatsApp sending failed: ${error.message}`);
    }
  }

  private async makeCall(phoneNumber: string, message: string): Promise<any> {
    try {
      // For calls, we'll use TwiML to speak the message
      const twiml = `
        <Response>
          <Say voice="alice">${message}</Say>
        </Response>
      `;

      const result = await this.twilioClient.calls.create({
        twiml: twiml,
        to: phoneNumber,
        from: process.env.TWILIO_PHONE_NUMBER as string,
      });

      return {
        success: true,
        callSid: result.sid,
        status: result.status,
        to: result.to,
        from: result.from,
        direction: result.direction,
      };
    } catch (error) {
      throw new Error(`Call failed: ${error.message}`);
    }
  }
}
