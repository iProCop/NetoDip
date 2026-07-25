import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Library } from './library.entity';

@Entity('books')
export class Book {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ name: 'library_id' })
  libraryId: number;

  @ManyToOne(() => Library, (library) => library.books, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'library_id' })
  library: Library;

  @Column()
  title: string;

  @Column()
  author: string;

  @Column({ nullable: true })
  year: number;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column({ name: 'cover_image', nullable: true })
  coverImage: string;

  @Column({ name: 'is_available', default: true })
  isAvailable: boolean;

  @Column({ name: 'total_copies', default: 1 })
  totalCopies: number;

  @Column({ name: 'available_copies', default: 1 })
  availableCopies: number;
}
