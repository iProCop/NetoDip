import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { SupportService } from './support.service';

@WebSocketGateway({
  cors: { origin: true, credentials: true },
  path: '/socket.io',
})
export class SupportGateway implements OnGatewayConnection {
  @WebSocketServer()
  server: Server;

  private chatRooms = new Map<string, Set<string>>();

  constructor(private readonly supportService: SupportService) {
    this.supportService.subscribe(async (_request, message) => {
      const room = `chat:${message.supportRequestId}`;
      const authorName = await this.supportService.getAuthorName(message.authorId);
      this.server.to(room).emit('chat:message', {
        id: String(message.id),
        createdAt: message.sentAt.toISOString(),
        text: message.text,
        readAt: message.readAt ? message.readAt.toISOString() : null,
        author: { id: String(message.authorId), name: authorName },
      });
    });
  }

  handleConnection(client: Socket) {
    client.data.rooms = new Set<string>();
  }

  @SubscribeMessage('message')
  handleSubscribe(
    @ConnectedSocket() client: Socket,
    @MessageBody() payload: { type?: string; chatId?: number; payload?: { chatId?: number } },
  ) {
    const data = payload.payload || payload;
    if (payload.type !== 'subscribeToChat' && !data.chatId) return;

    const chatId = data.chatId || payload.chatId;
    if (!chatId) return;

    const room = `chat:${chatId}`;
    client.join(room);
    client.data.rooms.add(room);

    if (!this.chatRooms.has(room)) {
      this.chatRooms.set(room, new Set());
    }
    this.chatRooms.get(room)!.add(client.id);

    return { subscribed: true, chatId };
  }
}
