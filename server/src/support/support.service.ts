import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, LessThan, Not, Repository } from 'typeorm';
import { Message } from '../entities/message.entity';
import { SupportRequest } from '../entities/support-request.entity';
import { User } from '../entities/user.entity';
import {
  CreateSupportRequestDto,
  GetChatListParams,
  MarkMessagesAsReadDto,
  MessageDto,
  SendMessageDto,
  SupportRequestDto,
} from '../types';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(SupportRequest)
    private requestsRepo: Repository<SupportRequest>,
    @InjectRepository(Message) private messagesRepo: Repository<Message>,
    @InjectRepository(User) private usersRepo: Repository<User>,
    private eventEmitter: EventEmitter2,
  ) {}

  private requestToDto(request: SupportRequest): SupportRequestDto {
    return {
      id: request.id,
      userId: request.userId,
      createdAt: request.createdAt,
      isActive: request.isActive,
    };
  }

  private messageToDto(message: Message): MessageDto {
    return {
      id: message.id,
      authorId: message.authorId,
      supportRequestId: message.supportRequestId,
      sentAt: message.sentAt,
      text: message.text,
      readAt: message.readAt,
    };
  }

  async findSupportRequests(params: GetChatListParams): Promise<SupportRequestDto[]> {
    const where: Record<string, unknown> = {};
    if (params.user !== null) where.userId = params.user;
    if (params.isActive !== null) where.isActive = params.isActive;

    const requests = await this.requestsRepo.find({
      where,
      take: params.limit || 20,
      skip: params.offset || 0,
      order: { createdAt: 'DESC' },
    });

    return requests.map((r) => this.requestToDto(r));
  }

  async createSupportRequest(data: CreateSupportRequestDto): Promise<SupportRequestDto> {
    const request = this.requestsRepo.create({
      userId: data.user,
      isActive: true,
    });
    const saved = await this.requestsRepo.save(request);

    await this.sendMessage({
      author: data.user,
      supportRequest: saved.id,
      text: data.text,
    });

    return this.requestToDto(saved);
  }

  async sendMessage(data: SendMessageDto): Promise<MessageDto> {
    const message = this.messagesRepo.create({
      authorId: data.author,
      supportRequestId: data.supportRequest,
      text: data.text,
      sentAt: new Date(),
    });
    const saved = await this.messagesRepo.save(message);
    const request = await this.requestsRepo.findOne({
      where: { id: data.supportRequest },
    });

    if (request) {
      this.eventEmitter.emit('support.message', {
        supportRequest: this.requestToDto(request),
        message: this.messageToDto(saved),
      });
    }

    return this.messageToDto(saved);
  }

  private async fetchMessagesWithAuthor(supportRequest: number) {
    return this.messagesRepo.find({
      where: { supportRequestId: supportRequest },
      relations: ['author'],
      order: { sentAt: 'ASC' },
    });
  }

  async getMessages(supportRequest: number): Promise<MessageDto[]> {
    const messages = await this.fetchMessagesWithAuthor(supportRequest);
    return messages.map((m) => this.messageToDto(m));
  }

  async getMessagesForApi(supportRequest: number) {
    const messages = await this.fetchMessagesWithAuthor(supportRequest);
    return messages.map((m) => ({
      id: String(m.id),
      createdAt: m.sentAt.toISOString(),
      text: m.text,
      readAt: m.readAt ? m.readAt.toISOString() : null,
      author: {
        id: String(m.authorId),
        name: m.author?.name ?? 'Пользователь',
      },
    }));
  }

  async getAuthorName(authorId: number): Promise<string> {
    const user = await this.usersRepo.findOne({ where: { id: authorId } });
    return user?.name ?? 'Пользователь';
  }

  subscribe(
    handler: (supportRequest: SupportRequestDto, message: MessageDto) => void,
  ): () => void {
    const listener = (payload: {
      supportRequest: SupportRequestDto;
      message: MessageDto;
    }) => handler(payload.supportRequest, payload.message);

    this.eventEmitter.on('support.message', listener);
    return () => this.eventEmitter.off('support.message', listener);
  }

  async markMessagesAsReadForClient(params: MarkMessagesAsReadDto) {
    await this.messagesRepo.update(
      {
        supportRequestId: params.supportRequest,
        readAt: IsNull(),
        authorId: Not(params.user),
        sentAt: LessThan(params.createdBefore),
      },
      { readAt: new Date() },
    );
  }

  async markMessagesAsReadForEmployee(params: MarkMessagesAsReadDto) {
    const request = await this.requestsRepo.findOne({
      where: { id: params.supportRequest },
    });
    if (!request) return;

    await this.messagesRepo.update(
      {
        supportRequestId: params.supportRequest,
        readAt: IsNull(),
        authorId: request.userId,
        sentAt: LessThan(params.createdBefore),
      },
      { readAt: new Date() },
    );
  }

  async getUnreadCountForClient(supportRequest: number, userId: number): Promise<number> {
    return this.messagesRepo.count({
      where: {
        supportRequestId: supportRequest,
        readAt: IsNull(),
        authorId: Not(userId),
      },
    });
  }

  async getUnreadCountForEmployee(supportRequest: number): Promise<number> {
    const request = await this.requestsRepo.findOne({
      where: { id: supportRequest },
    });
    if (!request) return 0;

    return this.messagesRepo.count({
      where: {
        supportRequestId: supportRequest,
        readAt: IsNull(),
        authorId: request.userId,
      },
    });
  }

  async closeRequest(supportRequest: number): Promise<void> {
    await this.requestsRepo.update({ id: supportRequest }, { isActive: false });
  }

  async getRequestById(id: number) {
    return this.requestsRepo.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async hasNewMessages(requestId: number, forUserId: number, role: string): Promise<boolean> {
    if (role === 'client') {
      const count = await this.getUnreadCountForClient(requestId, forUserId);
      return count > 0;
    }
    const count = await this.getUnreadCountForEmployee(requestId);
    return count > 0;
  }
}
