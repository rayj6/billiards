import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  ConnectedSocket,
  MessageBody,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Injectable, Logger } from '@nestjs/common';
import { FirebaseService } from '../../firebase/firebase.service';
import { MessagesService } from '../messages/messages.service';
import { ConversationsService } from '../conversations/conversations.service';
import { PresenceService } from '../presence/presence.service';
import { UsersService } from '../../users/users.service';
import { MessageType } from '@ting/shared';

interface AuthenticatedSocket extends Socket {
  userId?: string;
}

@WebSocketGateway({
  cors: { origin: '*' },
  namespace: '/chat',
})
@Injectable()
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server!: Server;

  private readonly logger = new Logger(ChatGateway.name);
  private readonly typingUsers = new Map<string, Set<string>>();

  constructor(
    private readonly firebase: FirebaseService,
    private readonly messagesService: MessagesService,
    private readonly conversationsService: ConversationsService,
    private readonly presenceService: PresenceService,
    private readonly usersService: UsersService,
  ) {}

  async handleConnection(client: AuthenticatedSocket): Promise<void> {
    try {
      const token =
        (client.handshake.auth?.token as string) ||
        (client.handshake.headers.authorization?.replace('Bearer ', '') ?? '');

      if (!token) {
        client.disconnect(true);
        return;
      }

      const decoded = await this.firebase.verifyIdToken(token);
      const user = await this.usersService.findByFirebaseUid(decoded.uid);

      if (!user) {
        client.disconnect(true);
        return;
      }

      client.userId = user.id;
      this.presenceService.connect(client.id, user.id);
      client.join(`user:${user.id}`);

      this.server.emit('presence:update', {
        userId: user.id,
        online: true,
      });
    } catch (error) {
      this.logger.warn(`Socket auth failed: ${(error as Error).message}`);
      client.disconnect(true);
    }
  }

  handleDisconnect(client: AuthenticatedSocket): void {
    if (client.userId) {
      this.presenceService.disconnect(client.id);
      this.server.emit('presence:update', {
        userId: client.userId,
        online: this.presenceService.isOnline(client.userId),
      });
    }
  }

  @SubscribeMessage('conversation:join')
  async joinConversation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ): Promise<void> {
    if (!client.userId) return;
    await this.conversationsService.assertMember(
      data.conversationId,
      client.userId,
    );
    client.join(`conversation:${data.conversationId}`);
  }

  @SubscribeMessage('conversation:leave')
  leaveConversation(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ): void {
    client.leave(`conversation:${data.conversationId}`);
  }

  @SubscribeMessage('message:send')
  async sendMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: {
      conversationId: string;
      clientMessageId?: string;
      type: MessageType;
      text?: string;
      media?: unknown[];
      replyToMessageId?: string;
    },
  ): Promise<void> {
    if (!client.userId) return;

    const message = await this.messagesService.send(client.userId, {
      conversationId: data.conversationId,
      clientMessageId: data.clientMessageId,
      type: data.type,
      text: data.text,
      media: data.media as never,
      replyToMessageId: data.replyToMessageId,
    });

    this.server
      .to(`conversation:${data.conversationId}`)
      .emit('message:new', message);
  }

  @SubscribeMessage('message:edit')
  async editMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string; text: string },
  ): Promise<void> {
    if (!client.userId) return;
    const message = await this.messagesService.edit(
      client.userId,
      data.messageId,
      data.text,
    );
    this.server
      .to(`conversation:${message.conversationId}`)
      .emit('message:updated', message);
  }

  @SubscribeMessage('message:delete')
  async deleteMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string },
  ): Promise<void> {
    if (!client.userId) return;
    const message = await this.messagesService.deleteForEveryone(
      client.userId,
      data.messageId,
    );
    this.server
      .to(`conversation:${message.conversationId}`)
      .emit('message:deleted', { messageId: message.id });
  }

  @SubscribeMessage('message:reaction:add')
  async addReaction(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string; emoji: string },
  ): Promise<void> {
    if (!client.userId) return;
    const message = await this.messagesService.addReaction(
      client.userId,
      data.messageId,
      data.emoji,
    );
    this.server
      .to(`conversation:${message.conversationId}`)
      .emit('reaction:updated', {
        messageId: message.id,
        reactions: message.reactions,
      });
  }

  @SubscribeMessage('message:reaction:remove')
  async removeReaction(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { messageId: string; emoji: string },
  ): Promise<void> {
    if (!client.userId) return;
    const message = await this.messagesService.removeReaction(
      client.userId,
      data.messageId,
      data.emoji,
    );
    this.server
      .to(`conversation:${message.conversationId}`)
      .emit('reaction:updated', {
        messageId: message.id,
        reactions: message.reactions,
      });
  }

  @SubscribeMessage('typing:start')
  typingStart(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ): void {
    if (!client.userId) return;
    client
      .to(`conversation:${data.conversationId}`)
      .emit('typing:started', {
        conversationId: data.conversationId,
        userId: client.userId,
      });
  }

  @SubscribeMessage('typing:stop')
  typingStop(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ): void {
    if (!client.userId) return;
    client
      .to(`conversation:${data.conversationId}`)
      .emit('typing:stopped', {
        conversationId: data.conversationId,
        userId: client.userId,
      });
  }

  @SubscribeMessage('voice:recording:start')
  voiceStart(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ): void {
    if (!client.userId) return;
    client
      .to(`conversation:${data.conversationId}`)
      .emit('voice:recording:started', {
        conversationId: data.conversationId,
        userId: client.userId,
      });
  }

  @SubscribeMessage('voice:recording:stop')
  voiceStop(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { conversationId: string },
  ): void {
    if (!client.userId) return;
    client
      .to(`conversation:${data.conversationId}`)
      .emit('voice:recording:stopped', {
        conversationId: data.conversationId,
        userId: client.userId,
      });
  }

  @SubscribeMessage('message:read')
  async markRead(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody()
    data: { conversationId: string; messageId: string },
  ): Promise<void> {
    if (!client.userId) return;
    await this.messagesService.markRead(
      client.userId,
      data.conversationId,
      data.messageId,
    );
    client
      .to(`conversation:${data.conversationId}`)
      .emit('message:read:update', {
        conversationId: data.conversationId,
        userId: client.userId,
        messageId: data.messageId,
      });
  }

  @SubscribeMessage('presence:heartbeat')
  heartbeat(@ConnectedSocket() client: AuthenticatedSocket): void {
    this.presenceService.heartbeat(client.id);
  }
}
