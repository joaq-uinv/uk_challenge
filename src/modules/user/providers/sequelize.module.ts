import { Module } from '@nestjs/common';
import { sequelizeProviders } from './sequelize.providers';
import { userEntitiesProviders } from './user.providers';

@Module({
  providers: [...sequelizeProviders, ...userEntitiesProviders],
  exports: [...sequelizeProviders, ...userEntitiesProviders],
})
export class DatabaseModule {}
