import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from './entities/book.entity';
import { Library } from './entities/library.entity';
import { User } from './entities/user.entity';
import { SeedService } from './seed.service';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    UsersModule,
    TypeOrmModule.forFeature([Library, Book, User]),
  ],
  providers: [SeedService],
})
export class SeedModule {}
