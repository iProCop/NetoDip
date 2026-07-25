import { Body, Controller, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserDto } from '../types';
import { UsersService } from './users.service';

@Controller('api/admin/profile')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('admin')
export class AdminProfileController {
  constructor(private readonly usersService: UsersService) {}

  @Patch()
  async updateProfile(
    @CurrentUser() currentUser: UserDto,
    @Body()
    body: {
      email?: string;
      password?: string;
      name?: string;
      contactPhone?: string;
    },
  ) {
    const user = await this.usersService.update(currentUser.id, body);
    return this.usersService.toPublicUser(user);
  }
}
