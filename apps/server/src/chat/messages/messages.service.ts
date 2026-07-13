import { Injectable } from '@nestjs/common';
import {
  ErrorCode,
  LIMITS,
  Message,
  MessageType,
  PaginatedResponse,
} from '@ting/shared';
import { FirebaseService } from '../../firebase/firebase.service';
import { COLLECTIONS } from '../../config/collections';
import { docToData, nowIso, paginatedMemoryQuery } from '../../common/utils';
import { notFound, forbidden, badRequest } from '../../common/api.exception';
import { ConversationsService } from '../conversations/conversations.service';
import { SendMessageDto } from './dto/message.dto';

@Injectable()
export class MessagesService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly conversationsService: ConversationsService,
  ) {}

  async send(senderId: string, dto: SendMessageDto): Promise<Message> {
    await this.conversationsService.assertMember(dto.conversationId, senderId);

    if (dto.clientMessageId) {
      const existing = await this.findByClientMessageId(
        dto.conversationId,
        dto.clientMessageId,
      );
      if (existing) {
        return existing;
      }
    }

    const now = nowIso();
    const messageRef = this.firebase.collection(COLLECTIONS.MESSAGES).doc();

    const message: Message = {
      id: messageRef.id,
      conversationId: dto.conversationId,
      senderId,
      clientMessageId: dto.clientMessageId,
      type: dto.type,
      text: dto.text,
      media: dto.media,
      replyToMessageId: dto.replyToMessageId,
      reactions: {},
      createdAt: now,
    };

    await messageRef.set(message);

    const preview =
      dto.type === MessageType.TEXT
        ? dto.text ?? ''
        : `[${dto.type}]`;

    await this.conversationsService.updateLastMessage(
      dto.conversationId,
      message.id,
      preview,
      senderId,
    );

    return message;
  }

  async findByClientMessageId(
    conversationId: string,
    clientMessageId: string,
  ): Promise<Message | null> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.MESSAGES)
      .where('conversationId', '==', conversationId)
      .where('clientMessageId', '==', clientMessageId)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return docToData<Message>(doc.id, doc.data());
  }

  async findById(messageId: string): Promise<Message> {
    const doc = await this.firebase.doc(COLLECTIONS.MESSAGES, messageId).get();
    if (!doc.exists) {
      throw notFound('Message not found');
    }
    return docToData<Message>(doc.id, doc.data());
  }

  async edit(
    userId: string,
    messageId: string,
    text: string,
  ): Promise<Message> {
    const message = await this.findById(messageId);
    if (message.senderId !== userId) {
      throw forbidden('You can only edit your own messages');
    }
    if (message.deletedForEveryoneAt) {
      throw badRequest(
        ErrorCode.MESSAGE_EDIT_NOT_ALLOWED,
        'Cannot edit deleted message',
      );
    }

    await this.firebase.doc(COLLECTIONS.MESSAGES, messageId).update({
      text,
      editedAt: nowIso(),
    });

    return this.findById(messageId);
  }

  async deleteForEveryone(userId: string, messageId: string): Promise<Message> {
    const message = await this.findById(messageId);
    if (message.senderId !== userId) {
      throw forbidden('You can only delete your own messages');
    }

    await this.firebase.doc(COLLECTIONS.MESSAGES, messageId).update({
      deletedForEveryoneAt: nowIso(),
      text: null,
    });

    return this.findById(messageId);
  }

  async addReaction(
    userId: string,
    messageId: string,
    emoji: string,
  ): Promise<Message> {
    const message = await this.findById(messageId);
    await this.conversationsService.assertMember(
      message.conversationId,
      userId,
    );

    const reactions = { ...(message.reactions ?? {}) };
    const users = reactions[emoji] ?? [];
    if (!users.includes(userId)) {
      reactions[emoji] = [...users, userId];
    }

    await this.firebase.doc(COLLECTIONS.MESSAGES, messageId).update({
      reactions,
    });

    return this.findById(messageId);
  }

  async removeReaction(
    userId: string,
    messageId: string,
    emoji: string,
  ): Promise<Message> {
    const message = await this.findById(messageId);
    const reactions = { ...(message.reactions ?? {}) };
    reactions[emoji] = (reactions[emoji] ?? []).filter((id) => id !== userId);
    if (reactions[emoji].length === 0) {
      delete reactions[emoji];
    }

    await this.firebase.doc(COLLECTIONS.MESSAGES, messageId).update({
      reactions,
    });

    return this.findById(messageId);
  }

  async list(
    conversationId: string,
    userId: string,
    cursor?: string,
    limit: number = LIMITS.CHAT_PAGE_SIZE,
  ): Promise<PaginatedResponse<Message>> {
    await this.conversationsService.assertMember(conversationId, userId);

    return paginatedMemoryQuery<Message>({
      firebase: this.firebase,
      collection: COLLECTIONS.MESSAGES,
      filters: [{ field: 'conversationId', op: '==', value: conversationId }],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });
  }

  async markRead(
    userId: string,
    conversationId: string,
    messageId: string,
  ): Promise<void> {
    await this.conversationsService.assertMember(conversationId, userId);
    await this.firebase
      .doc(COLLECTIONS.CONVERSATION_MEMBERS, `${conversationId}_${userId}`)
      .update({
        lastReadMessageId: messageId,
        lastReadAt: nowIso(),
      });
  }
}
