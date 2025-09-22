import {
  Table,
  Column,
  Model,
  DataType,
  PrimaryKey,
  Default,
  AllowNull,
  BelongsTo,
  ForeignKey,
  CreatedAt,
} from 'sequelize-typescript';
import { UserEntity } from '../User/User.entity';

export enum ActionType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

@Table({
  tableName: 'user_history',
  timestamps: true,
  updatedAt: false, //only track creation time for history
})
export class UserHistoryEntity extends Model<UserHistoryEntity> {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @ForeignKey(() => UserEntity)
  @AllowNull(false)
  @Column(DataType.UUID)
  userId: string;

  @AllowNull(false)
  @Column({
    type: DataType.ENUM,
    values: Object.values(ActionType),
  })
  action: ActionType;

  @AllowNull(true)
  @Column(DataType.JSONB)
  changedFields: string[];

  @AllowNull(true)
  @Column(DataType.JSONB)
  previousValues: Record<string, any>;

  @AllowNull(true)
  @Column(DataType.JSONB)
  newValues: Record<string, any>;

  @AllowNull(true)
  @Column(DataType.STRING())
  description: string;

  @CreatedAt
  @Column(DataType.DATE)
  declare createdAt: Date;

  @BelongsTo(() => UserEntity)
  user: UserEntity;
}
