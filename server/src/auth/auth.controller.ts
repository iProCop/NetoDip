import {
  Body,
  ConflictException,
  Controller,
  Post,
  Req,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { Request } from 'express';
import { UsersService } from '../users/users.service';
import { AuthenticatedGuard } from './guards/authenticated.guard';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly usersService: UsersService) {}

  @Post('login')
  async login(
    @Body() body: { name: string; password: string },
    @Req() req: Request,
  ) {
    if (req.isAuthenticated?.()) {
      throw new UnauthorizedException('Already authenticated');
    }

    const user = await this.usersService.findByName(body.name);
    if (!user) throw new UnauthorizedException();

    const valid = await this.usersService.validatePassword(user, body.password);
    if (!valid) throw new UnauthorizedException();

    const { passwordHash, ...safeUser } = user;

    await new Promise<void>((resolve, reject) => {
      req.login(safeUser, (err) => (err ? reject(err) : resolve()));
    });

    return {
      email: safeUser.email,
      name: safeUser.name,
      contactPhone: safeUser.contactPhone,
      role: safeUser.role,
      id: safeUser.id,
    };
  }

  @Post('logout')
  @UseGuards(AuthenticatedGuard)
  async logout(@Req() req: Request) {
    await new Promise<void>((resolve, reject) => {
      req.logout((err) => (err ? reject(err) : resolve()));
    });
    req.session.destroy(() => undefined);
    return {};
  }
}

@Controller('api/client')
export class RegisterController {
  constructor(private readonly usersService: UsersService) {}

  @Post('register')
  async register(
    @Body()
    body: {
      email: string;
      password: string;
      name: string;
      contactPhone?: string;
    },
    @Req() req: Request,
  ) {
    if (req.isAuthenticated?.()) {
      throw new UnauthorizedException('Already authenticated');
    }

    const existing = await this.usersService.findByEmail(body.email);
    if (existing) throw new ConflictException('Email already exists');

    const user = await this.usersService.create({
      email: body.email,
      password: body.password,
      name: body.name,
      contactPhone: body.contactPhone,
      role: 'client',
    });

    return {
      id: String(user.id),
      email: user.email,
      name: user.name,
    };
  }
}
