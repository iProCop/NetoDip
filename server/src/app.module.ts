import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { ServeStaticModule } from '@nestjs/serve-static';
import { TypeOrmModule } from '@nestjs/typeorm';
import { join } from 'path';
import { AuthModule } from './auth/auth.module';
import { BookRental } from './entities/book-rental.entity';
import { Book } from './entities/book.entity';
import { Library } from './entities/library.entity';
import { Message } from './entities/message.entity';
import { SupportRequest } from './entities/support-request.entity';
import { User } from './entities/user.entity';
import { LibrariesModule } from './libraries/libraries.module';
import { RentalsModule } from './rentals/rentals.module';
import { SeedModule } from './seed.module';
import { SupportModule } from './support/support.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    EventEmitterModule.forRoot(),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.POSTGRES_HOST || 'localhost',
      port: Number(process.env.POSTGRES_PORT || 5432),
      username: process.env.POSTGRES_USER || 'library',
      password: process.env.POSTGRES_PASSWORD || 'library123',
      database: process.env.POSTGRES_DB || 'library_db',
      entities: [User, Library, Book, BookRental, SupportRequest, Message],
      synchronize: true,
    }),
    ServeStaticModule.forRoot(
      {
        rootPath: join(__dirname, '..', 'public'),
        exclude: ['/api*', '/socket.io*', '/uploads*'],
      },
      {
        rootPath: join(process.cwd(), 'uploads'),
        serveRoot: '/uploads',
      },
    ),
    UsersModule,
    AuthModule,
    LibrariesModule,
    RentalsModule,
    SupportModule,
    SeedModule,
  ],
})
export class AppModule {}
