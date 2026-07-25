import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { BookRental } from '../entities/book-rental.entity';
import { UserDto } from '../types';
import { UsersService } from './users.service';

@Controller('api/admin/users')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('admin')
export class AdminUsersController {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(BookRental) private readonly rentalsRepo: Repository<BookRental>,
  ) {}

  @Post()
  async create(
    @Body()
    body: {
      email: string;
      password?: string;
      name: string;
      contactPhone?: string;
      role: string;
    },
  ) {
    const existing = await this.usersService.findByEmail(body.email);
    if (existing) throw new ConflictException('Email already exists');

    const user = await this.usersService.create({
      email: body.email,
      password: body.password || 'password123',
      name: body.name,
      contactPhone: body.contactPhone,
      role: body.role as 'client' | 'admin' | 'manager',
    });

    return this.usersService.toPublicUser(user);
  }

  @Get()
  async findAll(
    @Query('limit') limit = '100',
    @Query('offset') offset = '0',
    @Query('search') search = '',
    @Query('role') role = '',
  ) {
    const users = await this.usersService.findAll({
      limit: Number(limit),
      offset: Number(offset),
      name: '',
      email: '',
      contactPhone: '',
      search: search.trim(),
      role: role || undefined,
    });

    return Promise.all(
      users.map(async (user) => {
        const stats = await this.usersService.getUserStats(user.id);
        return {
          ...this.usersService.toPublicUser(user),
          activeRentals: stats.activeRentals,
          lastActivity: stats.lastActivity ? stats.lastActivity.toISOString() : null,
        };
      }),
    );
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

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body()
    body: {
      email?: string;
      password?: string;
      name?: string;
      contactPhone?: string;
      role?: string;
    },
  ) {
    const user = await this.usersService.update(Number(id), {
      email: body.email,
      password: body.password,
      name: body.name,
      contactPhone: body.contactPhone,
      role: body.role as 'client' | 'admin' | 'manager' | undefined,
    });

    return this.usersService.toPublicUser(user);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    await this.usersService.delete(Number(id));
    return { success: true };
  }
}
