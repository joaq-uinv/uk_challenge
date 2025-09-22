import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { User, UserSchema } from '../schemas/UserSchema/User.schema';
import {
  UserHistory,
  UserHistorySchema,
} from '../schemas/UserHistorySchema/UserHistory.schema';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      useFactory: (configService: ConfigService) => {
        const mongoUri = configService.get<string>('MONGODB_URI');

        return {
          uri: mongoUri,
        };
      },
      inject: [ConfigService],
    }),

    MongooseModule.forFeature([
      {
        name: User.name,
        schema: UserSchema,
      },
      {
        name: UserHistory.name,
        schema: UserHistorySchema,
      },
    ]),
  ],
  exports: [MongooseModule],
})
export class MongoDbModule {}
