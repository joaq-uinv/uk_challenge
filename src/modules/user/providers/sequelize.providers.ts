import { Sequelize } from 'sequelize-typescript';
import { UserEntity } from '../entities/User/User.entity';
import { UserHistoryEntity } from '../entities/UserHistory/UserHistory.entity';

export const sequelizeProviders = [
  {
    provide: 'SEQUELIZE',
    useFactory: async () => {
      const sequelize = new Sequelize({
        dialect: 'postgres',
        host: process.env.POSTGRES_HOST ?? 'localhost',
        port: parseInt(process.env.POSTGRES_PORT ?? '5432', 10),
        username: process.env.POSTGRES_USER ?? 'postgres',
        password: process.env.POSTGRES_PASSWORD ?? 'password',
        database: process.env.POSTGRES_DB_NAME ?? 'postgres',
        sync: { force: false }, //don't force sync in production
      });

      sequelize.addModels([UserEntity, UserHistoryEntity]);
      await sequelize.sync();
      return sequelize;
    },
  },
];
