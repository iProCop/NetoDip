import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateRentalDto } from '../dto/create-rental.dto';
import { UpdateRentalDto } from '../dto/update-rental.dto';
import { BookRental, RentalStatus } from '../entities/book-rental.entity';
import { LibrariesService } from '../libraries/libraries.service';

@Injectable()
export class RentalsService {
  constructor(
    @InjectRepository(BookRental)
    private readonly rentalsRepo: Repository<BookRental>,
    private readonly librariesService: LibrariesService,
  ) {}

  private toResponse(r: BookRental) {
    return {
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
    };
  }

  async findMine(userId: number) {
    const rentals = await this.rentalsRepo.find({
      where: { userId },
      relations: ['book', 'library'],
      order: { createdAt: 'DESC' },
    });
    return rentals.map((r) => this.toResponse(r));
  }

  async findOne(userId: number, id: number) {
    const rental = await this.rentalsRepo.findOne({
      where: { id, userId },
      relations: ['book', 'library'],
    });
    if (!rental) throw new NotFoundException('Rental not found');
    return this.toResponse(rental);
  }

  async create(userId: number, body: CreateRentalDto) {
    if (new Date(body.dateEnd) < new Date(body.dateStart)) {
      throw new BadRequestException('dateEnd must be after dateStart');
    }

    await this.librariesService.decreaseAvailableCopies(body.bookId);

    const rental = this.rentalsRepo.create({
      userId,
      libraryId: body.libraryId,
      bookId: body.bookId,
      dateStart: new Date(body.dateStart),
      dateEnd: new Date(body.dateEnd),
      status: 'reserved',
    });

    const saved = await this.rentalsRepo.save(rental);
    return this.findOne(userId, saved.id);
  }

  async update(userId: number, id: number, body: UpdateRentalDto) {
    const rental = await this.rentalsRepo.findOne({ where: { id, userId } });
    if (!rental) throw new NotFoundException('Rental not found');

    if (rental.status === 'completed' || rental.status === 'cancelled') {
      throw new BadRequestException('Cannot update finished rental');
    }

    const nextStart = body.dateStart ? new Date(body.dateStart) : rental.dateStart;
    const nextEnd = body.dateEnd ? new Date(body.dateEnd) : rental.dateEnd;
    if (nextEnd < nextStart) {
      throw new BadRequestException('dateEnd must be after dateStart');
    }

    if (body.dateStart) rental.dateStart = nextStart;
    if (body.dateEnd) rental.dateEnd = nextEnd;
    if (body.status) rental.status = body.status;

    if (body.status === 'cancelled') {
      await this.librariesService.increaseAvailableCopies(rental.bookId);
    }

    await this.rentalsRepo.save(rental);
    return this.findOne(userId, id);
  }

  async remove(userId: number, id: number) {
    const rental = await this.rentalsRepo.findOne({ where: { id, userId } });
    if (!rental) throw new NotFoundException('Rental not found');

    if (rental.userId !== userId) {
      throw new ForbiddenException();
    }

    if (rental.status !== 'cancelled' && rental.status !== 'completed') {
      await this.librariesService.increaseAvailableCopies(rental.bookId);
      rental.status = 'cancelled';
      await this.rentalsRepo.save(rental);
    }

    return { success: true };
  }
}
