import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { BookRental } from '../entities/book-rental.entity';
import { SupportRequest } from '../entities/support-request.entity';
import { UsersService } from './users.service';
import { SupportService } from '../support/support.service';

@Controller('api/manager/users')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('manager')
export class ManagerUsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly supportService: SupportService,
    @InjectRepository(BookRental) private readonly rentalsRepo: Repository<BookRental>,
    @InjectRepository(SupportRequest)
    private readonly supportRepo: Repository<SupportRequest>,
  ) {}

  @Get()
  async findAll(
    @Query('limit') limit = '100',
    @Query('offset') offset = '0',
    @Query('search') search = '',
    @Query('filter') filter = '',
  ) {
    const users = await this.usersService.findAll({
      limit: Number(limit),
      offset: Number(offset),
      name: '',
      email: '',
      contactPhone: '',
      search: search.trim(),
    });

    const enriched = await Promise.all(
      users.map(async (user) => {
        const stats = await this.usersService.getUserStats(user.id);
        const requests = await this.supportRepo.find({ where: { userId: user.id } });
        let hasUnreadMessages = false;
        for (const request of requests) {
          const unread = await this.supportService.hasNewMessages(request.id, 0, 'manager');
          if (unread) {
            hasUnreadMessages = true;
            break;
          }
        }

        return {
          ...this.usersService.toPublicUser(user),
          activeRentals: stats.activeRentals,
          lastActivity: stats.lastActivity ? stats.lastActivity.toISOString() : null,
          hasUnreadMessages,
        };
      }),
    );

    return enriched.filter((user) => {
      if (filter === 'bookings') return user.activeRentals > 0;
      if (filter === 'messages') return user.hasUnreadMessages;
      return true;
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.usersService.findById(Number(id));
    const stats = await this.usersService.getUserStats(user.id);

    const rentals = await this.rentalsRepo.find({
      where: { userId: user.id },
      relations: ['book', 'library'],
      order: { createdAt: 'DESC' },
    });

    return {
      ...this.usersService.toPublicUser(user),
      activeRentals: stats.activeRentals,
      lastActivity: stats.lastActivity ? stats.lastActivity.toISOString() : null,
      rentals: rentals.map((r) => ({
        id: String(r.id),
        dateStart: r.dateStart,
        dateEnd: r.dateEnd,
        status: r.status,
        book: r.book
          ? {
              id: String(r.book.id),
              title: r.book.title,
              author: r.book.author,
              coverImage: r.book.coverImage,
            }
          : null,
        library: r.library ? { id: String(r.library.id), name: r.library.name } : null,
      })),
    };
  }
}
