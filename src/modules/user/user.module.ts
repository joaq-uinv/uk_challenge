import { Module } from '@nestjs/common';
import { UserController } from './controllers/user.controller';
import { UserService } from './services/user.service';
import { NotificationService } from './services/notification.service';
import { DatabaseModule } from './providers/sequelize.module';
import { MongoDbModule } from './providers/mongodb.module';

@Module({
  imports: [DatabaseModule, MongoDbModule],
  controllers: [UserController],
  providers: [UserService, NotificationService],
  exports: [UserService],
})
export class UserModule {}
