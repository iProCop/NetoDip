import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { BookRental } from './book-rental.entity';
import { SupportRequest } from './support-request.entity';

export type UserRole = 'client' | 'admin' | 'manager';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  email: string;

  @Column({ name: 'password_hash' })
  passwordHash: string;

  @Column()
  name: string;

  @Column({ name: 'contact_phone', nullable: true })
  contactPhone: string;

  @Column({ default: 'client' })
  role: UserRole;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @OneToMany(() => BookRental, (rental) => rental.user)
  rentals: BookRental[];

  @OneToMany(() => SupportRequest, (request) => request.user)
  supportRequests: SupportRequest[];
}
