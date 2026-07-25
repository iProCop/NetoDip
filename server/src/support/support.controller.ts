import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  NotFoundException,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthenticatedGuard } from '../auth/guards/authenticated.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UserDto } from '../types';
import { SupportService } from './support.service';

@Controller('api/client/support-requests')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('client')
export class ClientSupportController {
  constructor(private readonly supportService: SupportService) {}

  @Post()
  async create(@CurrentUser() user: UserDto, @Body() body: { text: string }) {
    await this.supportService.createSupportRequest({
      user: user.id,
      text: body.text,
    });
    return this.list(user, '20', '0');
  }

  @Get()
  async list(
    @CurrentUser() user: UserDto,
    @Query('limit') limit = '20',
    @Query('offset') offset = '0',
    @Query('isActive') isActive?: string,
  ) {
    const requests = await this.supportService.findSupportRequests({
      user: user.id,
      isActive: isActive === undefined ? null : isActive === 'true',
      limit: Number(limit),
      offset: Number(offset),
    });

    return Promise.all(
      requests.map(async (r) => ({
        id: String(r.id),
        createdAt: r.createdAt.toISOString(),
        isActive: r.isActive,
        hasNewMessages: await this.supportService.hasNewMessages(r.id, user.id, 'client'),
      })),
    );
  }
}

@Controller('api/manager/support-requests')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('manager')
export class ManagerSupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get()
  async list(
    @Query('limit') limit = '20',
    @Query('offset') offset = '0',
    @Query('isActive') isActive?: string,
    @Query('userId') userId?: string,
  ) {
    const requests = await this.supportService.findSupportRequests({
      user: userId ? Number(userId) : null,
      isActive: isActive === undefined ? null : isActive === 'true',
      limit: Number(limit),
      offset: Number(offset),
    });

    return Promise.all(
      requests.map(async (r) => {
        const full = await this.supportService.getRequestById(r.id);
        return {
          id: String(r.id),
          createdAt: r.createdAt.toISOString(),
          isActive: r.isActive,
          hasNewMessages: await this.supportService.hasNewMessages(r.id, 0, 'manager'),
          client: full?.user
            ? {
                id: String(full.user.id),
                name: full.user.name,
                email: full.user.email,
                contactPhone: full.user.contactPhone,
              }
            : null,
        };
      }),
    );
  }

  @Post(':id/close')
  async close(@Param('id') id: string) {
    await this.supportService.closeRequest(Number(id));
    return { success: true };
  }
}

@Controller('api/admin/support-requests')
@UseGuards(AuthenticatedGuard, RolesGuard)
@Roles('admin')
export class AdminSupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get()
  async list(@Query('userId') userId?: string) {
    const requests = await this.supportService.findSupportRequests({
      user: userId ? Number(userId) : null,
      isActive: null,
      limit: 50,
      offset: 0,
    });

    return Promise.all(
      requests.map(async (r) => {
        const full = await this.supportService.getRequestById(r.id);
        return {
          id: String(r.id),
          createdAt: r.createdAt.toISOString(),
          isActive: r.isActive,
          hasNewMessages: await this.supportService.hasNewMessages(r.id, 0, 'manager'),
          client: full?.user
            ? {
                id: String(full.user.id),
                name: full.user.name,
              }
            : null,
        };
      }),
    );
  }
}

@Controller('api/common/support-requests')
@UseGuards(AuthenticatedGuard)
export class CommonSupportController {
  constructor(private readonly supportService: SupportService) {}

  private async ensureAccess(user: UserDto, requestId: number) {
    const request = await this.supportService.getRequestById(requestId);
    if (!request) throw new NotFoundException();

    if (user.role === 'manager' || user.role === 'admin') return request;
    if (user.role === 'client' && request.userId === user.id) return request;
    throw new ForbiddenException();
  }

  @Get(':id/messages')
  async getMessages(@CurrentUser() user: UserDto, @Param('id') id: string) {
    await this.ensureAccess(user, Number(id));
    return this.supportService.getMessagesForApi(Number(id));
  }

  @Post(':id/messages')
  async sendMessage(
    @CurrentUser() user: UserDto,
    @Param('id') id: string,
    @Body() body: { text: string },
  ) {
    await this.ensureAccess(user, Number(id));
    const message = await this.supportService.sendMessage({
      author: user.id,
      supportRequest: Number(id),
      text: body.text,
    });

    return [
      {
        id: String(message.id),
        createdAt: message.sentAt.toISOString(),
        text: message.text,
        readAt: message.readAt ? message.readAt.toISOString() : null,
        author: { id: String(user.id), name: user.name },
      },
    ];
  }

  @Post(':id/messages/read')
  async markRead(
    @CurrentUser() user: UserDto,
    @Param('id') id: string,
    @Body() body: { createdBefore: string },
  ) {
    await this.ensureAccess(user, Number(id));

    const params = {
      user: user.id,
      supportRequest: Number(id),
      createdBefore: new Date(body.createdBefore),
    };

    if (user.role === 'client') {
      await this.supportService.markMessagesAsReadForClient(params);
    } else {
      await this.supportService.markMessagesAsReadForEmployee(params);
    }

    return { success: true };
  }
}
