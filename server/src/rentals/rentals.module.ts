import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BookRental } from '../entities/book-rental.entity';
import { LibrariesModule } from '../libraries/libraries.module';
import { RentalsController } from './rentals.controller';
import { RentalsService } from './rentals.service';

@Module({
  imports: [TypeOrmModule.forFeature([BookRental]), LibrariesModule],
  controllers: [RentalsController],
  providers: [RentalsService],
})
export class RentalsModule {}
