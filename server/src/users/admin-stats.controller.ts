import { Controller, Get, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository, In } from 'typeorm';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Book } from '../entities/book.entity';
import { BookRental } from '../entities/book-rental.entity';
import { Library } from '../entities/library.entity';
import { Message } from '../entities/message.entity';
import { UsersService } from './users.service';

@Controller('api/admin/stats')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('admin')
export class AdminStatsController {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(Library) private librariesRepo: Repository<Library>,
    @InjectRepository(Book) private booksRepo: Repository<Book>,
    @InjectRepository(BookRental) private rentalsRepo: Repository<BookRental>,
    @InjectRepository(Message) private messagesRepo: Repository<Message>,
  ) {}

  @Get()
  async getStats() {
    const librariesCount = await this.librariesRepo.count();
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
      librariesCount,
      totalBooks,
      activeRentalsCount: activeRentals.length,
      usersCount,
      usersWithActiveRentals: activeUserIds.size,
      newMessagesCount: unreadMessages,
    };
  }
}
