import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Book } from '../entities/book.entity';
import { Library } from '../entities/library.entity';
import {
  AdminBooksController,
  AdminLibrariesController,
  CommonBooksController,
  ManagerBooksController,
  ManagerLibrariesController,
} from './libraries.controller';
import { CommonLibrariesController } from './common-libraries.controller';
import { LibrariesService } from './libraries.service';

@Module({
  imports: [TypeOrmModule.forFeature([Library, Book])],
  providers: [LibrariesService],
  controllers: [
    CommonBooksController,
    CommonLibrariesController,
    AdminLibrariesController,
    AdminBooksController,
    ManagerLibrariesController,
    ManagerBooksController,
  ],
  exports: [LibrariesService],
})
export class LibrariesModule {}
