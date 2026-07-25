export type UserRole = 'client' | 'admin' | 'manager';

export interface SearchUserParams {
  limit: number;
  offset: number;
  email: string;
  name: string;
  contactPhone: string;
  role?: string;
  search?: string;
}

export interface IUserService {
  create(data: Partial<UserDto>): Promise<UserDto>;
  findById(id: number): Promise<UserDto>;
  findByEmail(email: string): Promise<UserDto | null>;
  findByName(name: string): Promise<UserDto | null>;
  findAll(params: SearchUserParams): Promise<UserDto[]>;
}

export interface UserDto {
  id: number;
  email: string;
  passwordHash?: string;
  name: string;
  contactPhone?: string;
  role: UserRole;
  createdAt?: Date;
}

export type RentalStatus = 'reserved' | 'active' | 'completed' | 'cancelled';

export interface BookRentalDto {
  id: number;
  userId: number;
  libraryId: number;
  bookId: number;
  dateStart: Date;
  dateEnd: Date;
  status: RentalStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateSupportRequestDto {
  user: number;
  text: string;
}

export interface SendMessageDto {
  author: number;
  supportRequest: number;
  text: string;
}

export interface MarkMessagesAsReadDto {
  user: number;
  supportRequest: number;
  createdBefore: Date;
}

export interface GetChatListParams {
  user: number | null;
  isActive: boolean | null;
  limit?: number;
  offset?: number;
}

export interface ISupportRequestService {
  findSupportRequests(params: GetChatListParams): Promise<SupportRequestDto[]>;
  sendMessage(data: SendMessageDto): Promise<MessageDto>;
  getMessages(supportRequest: number): Promise<MessageDto[]>;
  subscribe(
    handler: (supportRequest: SupportRequestDto, message: MessageDto) => void,
  ): () => void;
}

export interface ISupportRequestClientService {
  createSupportRequest(data: CreateSupportRequestDto): Promise<SupportRequestDto>;
  markMessagesAsRead(params: MarkMessagesAsReadDto): Promise<void>;
  getUnreadCount(supportRequest: number, userId: number): Promise<number>;
}

export interface ISupportRequestEmployeeService {
  markMessagesAsRead(params: MarkMessagesAsReadDto): Promise<void>;
  getUnreadCount(supportRequest: number): Promise<number>;
  closeRequest(supportRequest: number): Promise<void>;
}

export interface SupportRequestDto {
  id: number;
  userId: number;
  createdAt: Date;
  isActive: boolean;
  messages?: MessageDto[];
}

export interface MessageDto {
  id: number;
  authorId: number;
  supportRequestId: number;
  sentAt: Date;
  text: string;
  readAt?: Date | null;
}
