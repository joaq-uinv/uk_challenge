import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  ValidationPipe,
  UsePipes,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';

import { UserService } from '../services/user.service';
import { NotificationService } from '../services/notification.service';
import { CreateUserDto } from '../dto/user/createUser.dto';
import { UpdateUserDto } from '../dto/user/updateUser.dto';
import { NotificationDto } from '../dto/notification/notification.dto';

import { ApiResponse } from '../dto/types/common.types';

@Controller('users')
@UsePipes(
  new ValidationPipe({
    transform: true,
    whitelist: true,
  }),
)
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly notificationService: NotificationService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createUser(
    @Body() createUserDto: CreateUserDto,
  ): Promise<ApiResponse<any>> {
    try {
      const result = await this.userService.create(createUserDto);

      return {
        success: true,
        message: 'User created successfully',
        data: {
          postgres: result.postgres,
          mongodb: result.mongodb,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get()
  async getUsers(): Promise<ApiResponse<any>> {
    try {
      const users = await this.userService.findAll();
      return {
        success: true,
        message: 'Users retrieved successfully',
        data: users,
        count: users.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get(':id')
  async getUserById(@Param('id') id: string): Promise<ApiResponse<any>> {
    try {
      const user = await this.userService.findOne(id);
      return {
        success: true,
        message: 'User retrieved successfully',
        data: user,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Put(':id')
  async updateUser(
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<ApiResponse<any>> {
    try {
      const result = await this.userService.update(id, updateUserDto);
      return {
        success: true,
        message: 'User updated successfully',
        data: {
          postgres: result.postgres,
          mongodb: result.mongodb,
        },
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteUser(@Param('id') id: string): Promise<ApiResponse<any>> {
    try {
      await this.userService.remove(id);
      return {
        success: true,
        message: 'User deleted successfully',
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Get(':id/history')
  async getUserHistory(@Param('id') id: string): Promise<ApiResponse<any>> {
    try {
      const history = await this.userService.getUserHistory(id);
      return {
        success: true,
        message: 'User history retrieved successfully',
        data: history,
        count: history.length,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }

  @Post(':id/notify')
  @HttpCode(HttpStatus.OK)
  async notifyUser(
    @Param('id') id: string,
    @Body() notificationDto: NotificationDto,
  ) {
    try {
      const result = await this.notificationService.sendNotification(
        id,
        notificationDto,
      );
      return {
        success: true,
        message: 'Notification sent successfully',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: error.message,
        error: error.name,
      };
    }
  }
}
