import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { Request } from 'express';
import { AuthenticatedGuard } from './guards/authenticated.guard';

@Controller('api/auth')
export class AuthMeController {
  @Get('me')
  @UseGuards(AuthenticatedGuard)
  me(@Req() req: Request) {
    const user = req.user as {
      id: number;
      email: string;
      name: string;
      contactPhone?: string;
      role: string;
    };
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      contactPhone: user.contactPhone,
      role: user.role,
    };
  }
}
