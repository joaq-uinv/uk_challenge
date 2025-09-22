import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserHistoryDocument = UserHistory & Document;

export enum ActionType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

@Schema({ timestamps: true })
export class UserHistory {
  @Prop({ required: true, type: String, ref: 'User' })
  userId: string; //use UUID as _id to match postgres id

  @Prop({ required: true, enum: ActionType, type: String })
  action: ActionType;

  @Prop({ type: [String] })
  changedFields: string[];

  @Prop({ type: Object })
  previousValues: Record<string, any>;

  @Prop({ type: Object })
  newValues: Record<string, any>;

  @Prop({ type: String })
  description: string;

  @Prop({ type: Date })
  createdAt: Date;
}

export const UserHistorySchema = SchemaFactory.createForClass(UserHistory);
