import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
  UseGuards,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { BookRental } from '../entities/book-rental.entity';
import { LibrariesService } from '../libraries/libraries.service';
import { UserDto } from '../types';

@Controller('api/client/rentals')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('client')
export class RentalsController {
  constructor(
    @InjectRepository(BookRental) private rentalsRepo: Repository<BookRental>,
    private librariesService: LibrariesService,
  ) {}

  @Post()
  async create(
    @CurrentUser() user: UserDto,
    @Body()
    body: {
      bookId: number;
      libraryId: number;
      dateStart: string;
      dateEnd: string;
    },
  ) {
    if (new Date(body.dateEnd) < new Date(body.dateStart)) {
      throw new BadRequestException('dateEnd must be after dateStart');
    }

    await this.librariesService.decreaseAvailableCopies(Number(body.bookId));

    const rental = this.rentalsRepo.create({
      userId: user.id,
      libraryId: Number(body.libraryId),
      bookId: Number(body.bookId),
      dateStart: new Date(body.dateStart),
      dateEnd: new Date(body.dateEnd),
      status: 'reserved',
    });

    const saved = await this.rentalsRepo.save(rental);
    return {
      id: String(saved.id),
      bookId: String(saved.bookId),
      libraryId: String(saved.libraryId),
      dateStart: saved.dateStart,
      dateEnd: saved.dateEnd,
      status: saved.status,
    };
  }

  @Get()
  async findMine(@CurrentUser() user: UserDto) {
    const rentals = await this.rentalsRepo.find({
      where: { userId: user.id },
      relations: ['book', 'library'],
      order: { createdAt: 'DESC' },
    });

    return rentals.map((r) => ({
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
    }));
  }
}
