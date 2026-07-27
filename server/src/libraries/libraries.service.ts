import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from '../entities/book.entity';
import { Library } from '../entities/library.entity';

@Injectable()
export class LibrariesService {
  constructor(
    @InjectRepository(Library) private librariesRepo: Repository<Library>,
    @InjectRepository(Book) private booksRepo: Repository<Book>,
  ) {}

  async findBooks(filters: {
    library?: number;
    author?: string;
    title?: string;
    availableOnly?: boolean;
    yearFrom?: number;
    yearTo?: number;
  }) {
    const qb = this.booksRepo
      .createQueryBuilder('book')
      .leftJoinAndSelect('book.library', 'library');

    if (filters.library) qb.andWhere('book.libraryId = :library', { library: filters.library });
    if (filters.author) qb.andWhere('book.author ILIKE :author', { author: `%${filters.author}%` });
    if (filters.title) qb.andWhere('book.title ILIKE :title', { title: `%${filters.title}%` });
    if (filters.availableOnly) qb.andWhere('book.isAvailable = true');
    if (filters.yearFrom) qb.andWhere('book.year >= :yearFrom', { yearFrom: filters.yearFrom });
    if (filters.yearTo) qb.andWhere('book.year <= :yearTo', { yearTo: filters.yearTo });

    const books = await qb.orderBy('book.id', 'ASC').getMany();
    return books.map((b) => this.bookToResponse(b));
  }

  async findBookById(id: number) {
    const book = await this.booksRepo.findOne({
      where: { id },
      relations: ['library'],
    });
    if (!book) throw new NotFoundException('Book not found');
    return this.bookToResponse(book);
  }

  async createLibrary(data: { name: string; address: string; description?: string }) {
    const library = this.librariesRepo.create(data);
    return this.librariesRepo.save(library);
  }

  async findAllLibraries(search = '') {
    const qb = this.librariesRepo.createQueryBuilder('library').orderBy('library.id', 'ASC');

    if (search.trim()) {
      qb.andWhere(
        '(library.name ILIKE :search OR library.address ILIKE :search OR CAST(library.id AS TEXT) ILIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }

    const libraries = await qb.getMany();

    return Promise.all(
      libraries.map(async (library) => {
        const stats = await this.getLibraryStats(library.id);
        return {
          id: library.id,
          name: library.name,
          address: library.address,
          description: library.description,
          totalBooks: stats.totalBooks,
          availableBooks: stats.availableBooks,
        };
      }),
    );
  }

  async findLibraryById(id: number) {
    const library = await this.librariesRepo.findOne({ where: { id } });
    if (!library) throw new NotFoundException('Library not found');

    const stats = await this.getLibraryStats(id);

    return {
      id: library.id,
      name: library.name,
      address: library.address,
      description: library.description,
      totalBooks: stats.totalBooks,
      availableBooks: stats.availableBooks,
    };
  }

  async getLibraryStats(libraryId: number) {
    const books = await this.booksRepo.find({ where: { libraryId } });
    return {
      totalBooks: books.reduce((sum, book) => sum + book.totalCopies, 0),
      availableBooks: books.reduce((sum, book) => sum + book.availableCopies, 0),
    };
  }

  async updateLibrary(
    id: number,
    data: { name?: string; address?: string; description?: string },
  ) {
    const library = await this.librariesRepo.findOne({ where: { id } });
    if (!library) throw new NotFoundException('Library not found');

    if (data.name !== undefined) library.name = data.name;
    if (data.address !== undefined) library.address = data.address;
    if (data.description !== undefined) library.description = data.description;

    return this.librariesRepo.save(library);
  }

  async deleteLibrary(id: number) {
    const library = await this.librariesRepo.findOne({ where: { id } });
    if (!library) throw new NotFoundException('Library not found');
    await this.librariesRepo.remove(library);
  }

  async createBook(data: {
    title: string;
    author: string;
    year?: number;
    description?: string;
    libraryId: number;
    totalCopies: number;
    coverImage?: string;
  }) {
    const book = this.booksRepo.create({
      ...data,
      availableCopies: data.totalCopies,
      isAvailable: data.totalCopies > 0,
    });
    return this.booksRepo.save(book);
  }

  async updateBook(
    id: number,
    data: {
      title?: string;
      author?: string;
      year?: number;
      description?: string;
      totalCopies?: number;
      coverImage?: string;
    },
  ) {
    const book = await this.booksRepo.findOne({ where: { id } });
    if (!book) throw new NotFoundException('Book not found');

    if (data.title !== undefined) book.title = data.title;
    if (data.author !== undefined) book.author = data.author;
    if (data.year !== undefined) book.year = data.year;
    if (data.description !== undefined) book.description = data.description;
    if (data.coverImage !== undefined) book.coverImage = data.coverImage;

    if (data.totalCopies !== undefined) {
      const rentedCopies = book.totalCopies - book.availableCopies;
      book.totalCopies = data.totalCopies;
      book.availableCopies = Math.max(0, data.totalCopies - rentedCopies);
      book.isAvailable = book.availableCopies > 0;
    }

    return this.booksRepo.save(book);
  }

  async deleteBook(id: number) {
    const book = await this.booksRepo.findOne({ where: { id } });
    if (!book) throw new NotFoundException('Book not found');
    await this.booksRepo.remove(book);
  }

  async decreaseAvailableCopies(bookId: number) {
    const book = await this.booksRepo.findOne({ where: { id: bookId } });
    if (!book) throw new NotFoundException('Book not found');
    if (book.availableCopies <= 0) throw new Error('No copies available');

    book.availableCopies -= 1;
    book.isAvailable = book.availableCopies > 0;
    return this.booksRepo.save(book);
  }

  async increaseAvailableCopies(bookId: number) {
    const book = await this.booksRepo.findOne({ where: { id: bookId } });
    if (!book) throw new NotFoundException('Book not found');

    book.availableCopies += 1;
    if (book.totalCopies && book.availableCopies > book.totalCopies) {
      book.availableCopies = book.totalCopies;
    }
    book.isAvailable = book.availableCopies > 0;
    return this.booksRepo.save(book);
  }

  private bookToResponse(book: Book) {
    return {
      id: String(book.id),
      libraryId: String(book.libraryId),
      title: book.title,
      author: book.author,
      year: book.year,
      description: book.description,
      coverImage: book.coverImage,
      isAvailable: book.isAvailable,
      totalCopies: book.totalCopies,
      availableCopies: book.availableCopies,
      library: book.library
        ? { id: String(book.library.id), name: book.library.name, address: book.library.address }
        : undefined,
    };
  }
}
