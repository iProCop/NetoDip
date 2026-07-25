import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { BookRental } from '../entities/book-rental.entity';
import { User } from '../entities/user.entity';
import { SearchUserParams, UserDto } from '../types';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepo: Repository<User>,
    @InjectRepository(BookRental)
    private readonly rentalsRepo: Repository<BookRental>,
  ) {}

  private toDto(user: User): UserDto {
    return {
      id: user.id,
      email: user.email,
      passwordHash: user.passwordHash,
      name: user.name,
      contactPhone: user.contactPhone,
      role: user.role,
      createdAt: user.createdAt,
    };
  }

  toPublicUser(user: UserDto | User) {
    return {
      id: String(user.id),
      email: user.email,
      name: user.name,
      contactPhone: user.contactPhone || '',
      role: user.role,
      createdAt: user.createdAt ? new Date(user.createdAt).toISOString() : null,
    };
  }

  async create(data: Partial<UserDto> & { password?: string }): Promise<UserDto> {
    const passwordHash = data.passwordHash
      ? data.passwordHash
      : await bcrypt.hash(data.password || 'password123', 10);

    const user = this.usersRepo.create({
      email: data.email!,
      passwordHash,
      name: data.name!,
      contactPhone: data.contactPhone,
      role: data.role || 'client',
    });

    const saved = await this.usersRepo.save(user);
    return this.toDto(saved);
  }

  async findById(id: number): Promise<UserDto> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    return this.toDto(user);
  }

  async findByName(name: string): Promise<UserDto | null> {
    const user = await this.usersRepo.findOne({ where: { name: name.trim() } });
    return user ? this.toDto(user) : null;
  }

  async findByEmail(email: string): Promise<UserDto | null> {
    const user = await this.usersRepo.findOne({ where: { email } });
    return user ? this.toDto(user) : null;
  }

  async findAll(params: SearchUserParams): Promise<UserDto[]> {
    const qb = this.usersRepo.createQueryBuilder('user');

    if (params.role) qb.andWhere('user.role = :role', { role: params.role });
    if (params.search) {
      const search = `%${params.search}%`;
      qb.andWhere(
        '(user.name ILIKE :search OR user.email ILIKE :search OR user.contactPhone ILIKE :search OR CAST(user.id AS TEXT) ILIKE :search)',
        { search },
      );
    } else {
      if (params.email) qb.andWhere('user.email ILIKE :email', { email: `%${params.email}%` });
      if (params.name) qb.andWhere('user.name ILIKE :name', { name: `%${params.name}%` });
      if (params.contactPhone) {
        qb.andWhere('user.contactPhone ILIKE :phone', { phone: `%${params.contactPhone}%` });
      }
    }

    const users = await qb
      .orderBy('user.id', 'ASC')
      .take(params.limit || 20)
      .skip(params.offset || 0)
      .getMany();

    return users.map((u) => this.toDto(u));
  }

  async countAll(): Promise<number> {
    return this.usersRepo.count();
  }

  async getUserStats(userId: number) {
    const rentals = await this.rentalsRepo.find({
      where: { userId },
      order: { updatedAt: 'DESC' },
    });

    const activeRentals = rentals.filter(
      (r) => r.status === 'reserved' || r.status === 'active',
    ).length;

    const lastActivity = rentals[0]?.updatedAt || null;

    return { activeRentals, lastActivity };
  }

  async update(
    id: number,
    data: Partial<Pick<UserDto, 'email' | 'name' | 'contactPhone' | 'role'>> & {
      password?: string;
    },
  ): Promise<UserDto> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');

    if (data.email !== undefined) user.email = data.email;
    if (data.name !== undefined) user.name = data.name;
    if (data.contactPhone !== undefined) user.contactPhone = data.contactPhone;
    if (data.role !== undefined) user.role = data.role as User['role'];
    if (data.password) user.passwordHash = await bcrypt.hash(data.password, 10);

    const saved = await this.usersRepo.save(user);
    return this.toDto(saved);
  }

  async delete(id: number): Promise<void> {
    const user = await this.usersRepo.findOne({ where: { id } });
    if (!user) throw new NotFoundException('User not found');
    await this.usersRepo.remove(user);
  }

  async validatePassword(user: UserDto, password: string): Promise<boolean> {
    return bcrypt.compare(password, user.passwordHash || '');
  }
}
