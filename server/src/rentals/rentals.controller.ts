import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateRentalDto } from '../dto/create-rental.dto';
import { UpdateRentalDto } from '../dto/update-rental.dto';
import { UserDto } from '../types';
import { RentalsService } from './rentals.service';

@Controller('api/client/rentals')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('client')
export class RentalsController {
  constructor(private readonly rentalsService: RentalsService) {}

  @Post()
  create(@CurrentUser() user: UserDto, @Body() body: CreateRentalDto) {
    return this.rentalsService.create(user.id, body);
  }

  @Get()
  findMine(@CurrentUser() user: UserDto) {
    return this.rentalsService.findMine(user.id);
  }

  @Get(':id')
  findOne(@CurrentUser() user: UserDto, @Param('id') id: string) {
    return this.rentalsService.findOne(user.id, Number(id));
  }

  @Patch(':id')
  update(
    @CurrentUser() user: UserDto,
    @Param('id') id: string,
    @Body() body: UpdateRentalDto,
  ) {
    return this.rentalsService.update(user.id, Number(id), body);
  }

  @Delete(':id')
  remove(@CurrentUser() user: UserDto, @Param('id') id: string) {
    return this.rentalsService.remove(user.id, Number(id));
  }
}
