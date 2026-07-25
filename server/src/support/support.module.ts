import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Message } from '../entities/message.entity';
import { SupportRequest } from '../entities/support-request.entity';
import { User } from '../entities/user.entity';
import {
  AdminSupportController,
  ClientSupportController,
  CommonSupportController,
  ManagerSupportController,
} from './support.controller';
import { SupportGateway } from './support.gateway';
import { SupportService } from './support.service';

@Module({
  imports: [TypeOrmModule.forFeature([SupportRequest, Message, User])],
  providers: [SupportService, SupportGateway],
  controllers: [
    ClientSupportController,
    ManagerSupportController,
    AdminSupportController,
    CommonSupportController,
  ],
  exports: [SupportService],
})
export class SupportModule {}
