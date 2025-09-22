import { UserEntity } from '../entities/User/User.entity';
import { UserHistoryEntity } from '../entities/UserHistory/UserHistory.entity';

export const userEntitiesProviders = [
  {
    provide: 'USER_REPOSITORY',
    useValue: UserEntity,
  },
  {
    provide: 'USER_HISTORY_REPOSITORY',
    useValue: UserHistoryEntity,
  },
];
