import {
  Injectable,
  Inject,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreationOptional } from 'sequelize';

import { UserEntity } from '../entities/User/User.entity';
import {
  UserHistoryEntity,
  ActionType,
} from '../entities/UserHistory/UserHistory.entity';
import { User, UserDocument } from '../schemas/UserSchema/User.schema';
import {
  UserHistory,
  UserHistoryDocument,
} from '../schemas/UserHistorySchema/UserHistory.schema';

import { CreateUserDto } from '../dto/user/createUser.dto';
import { UpdateUserDto } from '../dto/user/updateUser.dto';
import { UserStatus } from '../dto/types/user.types';
import {
  getUserChangedFields,
  getUserValues,
} from 'src/modules/user/utils/model.utils';

@Injectable()
export class UserService {
  constructor(
    @Inject('USER_REPOSITORY')
    private userRepository: typeof UserEntity,
    @Inject('USER_HISTORY_REPOSITORY')
    private userHistoryRepository: typeof UserHistoryEntity,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    @InjectModel(UserHistory.name)
    private userHistoryModel: Model<UserHistoryDocument>,
  ) {}

  // Create user in both databases
  async create(
    createUserDto: CreateUserDto,
  ): Promise<{ postgres: UserEntity; mongodb: UserDocument }> {
    try {
      // Check if user already exists
      const existingUser = await this.userRepository.findOne({
        where: {
          email: createUserDto.email,
          status: UserStatus.ACTIVE,
        },
      });

      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      // Create in PostgreSQL
      const savedPostgresUser = await this.userRepository.create(
        createUserDto as CreationOptional<UserEntity>,
      );

      // Create in MongoDB with the same ID as PostgreSQL
      const mongodbUser = new this.userModel({
        _id: savedPostgresUser.id, // Use the same UUID as PostgreSQL
        ...createUserDto,
      });

      // Create history records
      await this.createHistoryRecord(
        savedPostgresUser.id,
        ActionType.CREATE,
        null,
        createUserDto,
        {},
        'User created',
      );

      await this.createMongoHistoryRecord(
        savedPostgresUser.id,
        ActionType.CREATE,
        null,
        createUserDto,
        {},
        'User created',
      );

      return { postgres: savedPostgresUser, mongodb: mongodbUser };
    } catch (error) {
      if (error instanceof ConflictException) {
        throw error;
      }
      throw new Error(`Failed to create user: ${error.message}`);
    }
  }

  // Get all users from PostgreSQL
  async findAll(): Promise<UserEntity[]> {
    return this.userRepository.findAll({
      where: {
        status: UserStatus.ACTIVE,
      },
      include: [
        {
          model: UserHistoryEntity,
          as: 'history',
        },
      ],
      order: [['createdAt', 'DESC']],
    });
  }

  // Get user by ID from PostgreSQL
  async findOne(id: string): Promise<UserEntity> {
    const user = await this.userRepository.findOne({
      where: {
        id,
        status: UserStatus.ACTIVE,
      },
      include: [
        {
          model: UserHistoryEntity,
          as: 'history',
        },
      ],
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return user;
  }

  // Update user in both databases
  async update(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<{ postgres: UserEntity; mongodb: UserDocument }> {
    const existingUser = await this.findOne(id);

    const previousValues = {
      ...existingUser.toJSON(),
    };

    // Check if email is being updated and if it already exists
    if (updateUserDto.email && updateUserDto.email !== existingUser?.email) {
      const emailExists = await this.userRepository.findOne({
        where: {
          email: updateUserDto.email,
          status: UserStatus.ACTIVE,
        },
      });

      if (emailExists) {
        throw new ConflictException('User with this email already exists');
      }
    }

    // Update PostgreSQL
    await this.userRepository.update(updateUserDto, {
      where: {
        id,
        status: UserStatus.ACTIVE,
      },
    });
    const updatedPostgresUser = await this.findOne(id);

    // Update MongoDB using the same ID
    const updatedMongodbUser = await this.userModel.findByIdAndUpdate(
      id,
      updateUserDto,
      {
        new: true,
      },
    );

    if (!updatedMongodbUser) {
      throw new NotFoundException(`User with ID ${id} not found in MongoDB`);
    }

    // Create history records
    const changedFields = getUserChangedFields(updateUserDto, previousValues);

    if (changedFields.length > 0) {
      const newValues = getUserValues(updateUserDto, changedFields);

      const prevValues = getUserValues(previousValues, changedFields);

      await this.createHistoryRecord(
        id,
        ActionType.UPDATE,
        changedFields,
        prevValues,
        newValues,
        'User updated',
      );

      await this.createMongoHistoryRecord(
        id,
        ActionType.UPDATE,
        changedFields,
        prevValues,
        newValues,
        'User updated',
      );
    }

    return {
      postgres: updatedPostgresUser,
      mongodb: updatedMongodbUser,
    };
  }

  // Delete user (logical delete)
  async remove(id: string): Promise<void> {
    const user = await this.findOne(id);

    // Logical delete in PostgreSQL
    await this.userRepository.update(
      {
        status: UserStatus.DELETED,
      },
      {
        where: {
          id,
        },
      },
    );

    // Logical delete in MongoDB
    await this.userModel.findByIdAndUpdate(id, {
      status: UserStatus.DELETED,
    });

    // Create history records
    await this.createHistoryRecord(
      id,
      ActionType.DELETE,
      ['status'],
      { status: user.status },
      { status: UserStatus.DELETED },
      'User deleted',
    );

    await this.createMongoHistoryRecord(
      id,
      ActionType.DELETE,
      ['status'],
      {
        status: user.status,
      },
      {
        status: UserStatus.DELETED,
      },
      'User deleted',
    );
  }

  // Get user history from PostgreSQL
  async getUserHistory(id: string): Promise<UserHistoryEntity[]> {
    const user = await this.findOne(id);

    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    return this.userHistoryRepository.findAll({
      where: {
        userId: id,
      },
      order: [['createdAt', 'DESC']],
    });
  }

  // Create history record in PostgreSQL
  private async createHistoryRecord(
    userId: string,
    action: ActionType,
    changedFields: string[] | null,
    previousValues: Record<string, any> | null,
    newValues: Record<string, any> | null,
    description: string,
  ): Promise<UserHistoryEntity> {
    const historyRecord = await this.userHistoryRepository.create({
      userId,
      action,
      changedFields: changedFields || [],
      previousValues: previousValues || {},
      newValues: newValues || {},
      description: description || '',
    } as CreationOptional<UserHistoryEntity>);

    return historyRecord;
  }

  // Create history record in MongoDB
  private async createMongoHistoryRecord(
    userId: string,
    action: ActionType,
    changedFields: string[] | null,
    previousValues: Record<string, any> | null,
    newValues: Record<string, any> | null,
    description: string,
  ): Promise<UserHistoryDocument> {
    const historyRecord = await this.userHistoryModel.create({
      userId, // Use the same UUID as PostgreSQL
      action,
      changedFields,
      previousValues,
      newValues,
      description,
    });

    return historyRecord.save();
  }
}
