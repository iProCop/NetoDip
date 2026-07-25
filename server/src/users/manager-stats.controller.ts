import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, IsNull, Repository } from 'typeorm';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Book } from '../entities/book.entity';
import { BookRental } from '../entities/book-rental.entity';
import { Message } from '../entities/message.entity';
import { UserDto } from '../types';
import { UsersService } from './users.service';

@Controller('api/manager/stats')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('manager')
export class ManagerStatsController {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(Book) private booksRepo: Repository<Book>,
    @InjectRepository(BookRental) private rentalsRepo: Repository<BookRental>,
    @InjectRepository(Message) private messagesRepo: Repository<Message>,
  ) {}

  @Get()
  async getStats() {
    const books = await this.booksRepo.find();
    const totalBooks = books.reduce((sum, book) => sum + book.totalCopies, 0);
    const usersCount = await this.usersService.countAll();

    const activeRentals = await this.rentalsRepo.find({
      where: { status: In(['reserved', 'active']) },
    });
    const activeUserIds = new Set(activeRentals.map((rental) => rental.userId));

    const unreadMessages = await this.messagesRepo.count({
      where: { readAt: IsNull() },
    });

    return {
      totalBooks,
      usersCount,
      usersWithActiveRentals: activeUserIds.size,
      newMessagesCount: unreadMessages,
    };
  }
}

@Controller('api/manager/profile')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('manager')
export class ManagerProfileController {
  constructor(private readonly usersService: UsersService) {}

  @Patch()
  async updateProfile(
    @CurrentUser() currentUser: UserDto,
    @Body()
    body: {
      email?: string;
      password?: string;
      name?: string;
      contactPhone?: string;
    },
  ) {
    const user = await this.usersService.update(currentUser.id, body);
    return this.usersService.toPublicUser(user);
  }
}
