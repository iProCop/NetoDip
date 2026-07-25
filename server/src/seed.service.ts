import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity';
import { Library } from './entities/library.entity';
import { User } from './entities/user.entity';
import { UsersService } from './users/users.service';

const DEMO_BOOKS = [
  {
    title: 'Мастер и Маргарита',
    author: 'М.А. Булгаков',
    year: 1967,
    description:
      'Роман о добре и зле, любви и свободе. Один из главных шедевров русской литературы.',
    coverImage: '/assets/book-covers/master-and-margarita.jpg',
    totalCopies: 3,
    libraryKey: 'nekrasov',
  },
  {
    title: 'Братья Карамазовы',
    author: 'Ф.М. Достоевский',
    year: 1880,
    description:
      'Философский роман о вере, семье и нравственном выборе — вершина творчества Достоевского.',
    coverImage: '/assets/book-covers/brothers-karamazov.jpg',
    totalCopies: 2,
    libraryKey: 'nekrasov',
  },
  {
    title: 'Путь жизни',
    author: 'Л.Н. Толстой',
    year: 1910,
    description:
      'Сборник мыслей и нравственных правил о смысле жизни и духовном пути человека.',
    coverImage: '/assets/book-covers/path-of-life.jpg',
    totalCopies: 2,
    libraryKey: 'turgenev',
  },
  {
    title: 'Мертвые души',
    author: 'Н.В. Гоголь',
    year: 1842,
    description:
      'Сатирический роман о России первой половины XIX века — ключевое произведение классики.',
    coverImage: '/assets/book-covers/dead-souls.jpg',
    totalCopies: 2,
    libraryKey: 'turgenev',
  },
  {
    title: 'Евгений Онегин',
    author: 'А.С. Пушкин',
    year: 1833,
    description: 'Роман в стихах — одно из главных произведений русской классики.',
    coverImage: '/assets/book-covers/onegin.jpg',
    totalCopies: 2,
    libraryKey: 'nekrasov',
  },
  {
    title: 'Преступление и наказание',
    author: 'Ф.М. Достоевский',
    year: 1866,
    description: 'Психологический роман о нравственных исканиях, вине и искуплении.',
    coverImage: '/assets/book-covers/brothers-karamazov.jpg',
    totalCopies: 2,
    libraryKey: 'nekrasov',
  },
  {
    title: 'Анна Каренина',
    author: 'Л.Н. Толстой',
    year: 1877,
    description:
      'Роман о любви, семье и обществе — одно из самых значимых произведений мировой литературы.',
    coverImage: '/assets/book-covers/path-of-life.jpg',
    totalCopies: 3,
    libraryKey: 'turgenev',
  },
  {
    title: 'Ревизор',
    author: 'Н.В. Гоголь',
    year: 1836,
    description: 'Комедия о чиновничьем мирке и человеческих слабостях.',
    coverImage: '/assets/book-covers/dead-souls.jpg',
    totalCopies: 2,
    libraryKey: 'turgenev',
  },
];

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(
    private usersService: UsersService,
    @InjectRepository(Library) private librariesRepo: Repository<Library>,
    @InjectRepository(Book) private booksRepo: Repository<Book>,
    @InjectRepository(User) private usersRepo: Repository<User>,
  ) {}

  async onModuleInit() {
    const admin = await this.usersService.findByEmail('admin@library.ru');
    if (!admin) {
      await this.usersService.create({
        email: 'admin@library.ru',
        password: 'admin123',
        name: 'Администратор',
        role: 'admin',
      });
    }

    const manager = await this.usersService.findByEmail('manager@library.ru');
    if (!manager) {
      await this.usersService.create({
        email: 'manager@library.ru',
        password: 'manager123',
        name: 'Менеджер поддержки',
        role: 'manager',
      });
    }

    const client = await this.usersService.findByEmail('client@library.ru');
    if (!client) {
      await this.usersService.create({
        email: 'client@library.ru',
        password: 'client123',
        name: 'Иван Клиентов',
        contactPhone: '+7 900 000-00-01',
        role: 'client',
      });
    }

    await this.seedLibrariesAndBooks();
  }

  private async seedLibrariesAndBooks() {
    const libCount = await this.librariesRepo.count();
    if (libCount > 0) return;

    const nekrasov = await this.librariesRepo.save(
      this.librariesRepo.create({
        name: 'Центральная городская библиотека им. Н.А. Некрасова',
        address: 'г. Москва, ул. Большая Никитская, 36',
        description: 'Главная городская библиотека с большим фондом',
      }),
    );

    const turgenev = await this.librariesRepo.save(
      this.librariesRepo.create({
        name: 'Библиотека-читальня им. И.С. Тургенева',
        address: 'г. Москва, ул. Большая Никитская, 58',
        description: 'Историческая библиотека-читальня',
      }),
    );

    const libraries = {
      nekrasov,
      turgenev,
    };

    await this.booksRepo.save(
      DEMO_BOOKS.map((book) =>
        this.booksRepo.create({
          libraryId: libraries[book.libraryKey].id,
          title: book.title,
          author: book.author,
          year: book.year,
          description: book.description,
          coverImage: book.coverImage,
          totalCopies: book.totalCopies,
          availableCopies: book.totalCopies,
          isAvailable: book.totalCopies > 0,
        }),
      ),
    );
  }
}
