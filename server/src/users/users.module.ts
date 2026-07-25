import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from '../entities/book.entity';
import { BookRental } from '../entities/book-rental.entity';
import { Library } from '../entities/library.entity';
import { Message } from '../entities/message.entity';
import { SupportRequest } from '../entities/support-request.entity';
import { User } from '../entities/user.entity';
import { SupportModule } from '../support/support.module';
import { UsersService } from './users.service';
import { AdminUsersController } from './admin-users.controller';
import { AdminProfileController } from './admin-profile.controller';
import { AdminStatsController } from './admin-stats.controller';
import { ManagerUsersController } from './manager-users.controller';
import { ManagerStatsController, ManagerProfileController } from './manager-stats.controller';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, BookRental, Library, Book, Message, SupportRequest]),
    forwardRef(() => SupportModule),
  ],
  providers: [UsersService],
  controllers: [
    AdminUsersController,
    AdminProfileController,
    AdminStatsController,
    ManagerUsersController,
    ManagerStatsController,
    ManagerProfileController,
  ],
  exports: [UsersService],
})
export class UsersModule {}
