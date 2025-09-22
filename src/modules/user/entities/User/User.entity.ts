import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  HasMany,
  CreatedAt,
  UpdatedAt,
} from 'sequelize-typescript';
import { UserHistoryEntity } from '../UserHistory/UserHistory.entity';

@Table({
  tableName: 'users',
  timestamps: true,
})
export class UserEntity extends Model<UserEntity> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Column(DataType.STRING())
  name: string;

  @AllowNull(false)
  @Column({
    type: DataType.STRING(),
    unique: true,
  })
  email: string;

  @AllowNull(false)
  @Column(DataType.STRING())
  phone: string;

  @Default('active')
  @Column(DataType.STRING())
  status: string;

  @CreatedAt
  @Column(DataType.DATE)
  declare createdAt: Date;

  @UpdatedAt
  @Column(DataType.DATE)
  declare updatedAt: Date;

  @HasMany(() => UserHistoryEntity, 'userId')
  history: UserHistoryEntity[];
}
