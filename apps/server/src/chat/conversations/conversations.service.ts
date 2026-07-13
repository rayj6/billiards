import { Injectable } from '@nestjs/common';
import {
  buildDirectConversationKey,
  Conversation,
  ConversationMemberRole,
  ConversationType,
  ErrorCode,
  PaginatedResponse,
} from '@ting/shared';
import { FirebaseService } from '../../firebase/firebase.service';
import { COLLECTIONS } from '../../config/collections';
import { docToData, nowIso, paginatedMemoryQuery } from '../../common/utils';
import { notFound, conflict, badRequest } from '../../common/api.exception';
import { BlocksService } from '../../blocks/blocks.service';

export interface ConversationMember {
  conversationId: string;
  userId: string;
  role: ConversationMemberRole;
  joinedAt: string;
  lastReadMessageId?: string;
  lastReadAt?: string;
  isMuted: boolean;
  isArchived: boolean;
  isPinned: boolean;
}

@Injectable()
export class ConversationsService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly blocksService: BlocksService,
  ) {}

  async createDirect(
    userId: string,
    otherUserId: string,
  ): Promise<Conversation> {
    if (userId === otherUserId) {
      throw badRequest(ErrorCode.VALIDATION_ERROR, 'Cannot chat with yourself');
    }

    await this.blocksService.assertUsersCanInteract(userId, otherUserId);

    const directKey = buildDirectConversationKey(userId, otherUserId);

    const now = nowIso();
    const directKeyRef = this.firebase.doc(COLLECTIONS.USERNAMES, `direct_${directKey}`);

    const conversation = await this.firebase.firestore.runTransaction(
      async (tx) => {
        const keyDoc = await tx.get(directKeyRef);
        if (keyDoc.exists) {
          const conversationId = keyDoc.data()?.conversationId as string;
          const convDoc = await tx.get(
            this.firebase.doc(COLLECTIONS.CONVERSATIONS, conversationId),
          );
          if (convDoc.exists) {
            return docToData<Conversation>(convDoc.id, convDoc.data());
          }
        }

        const convRef = this.firebase.collection(COLLECTIONS.CONVERSATIONS).doc();
        const newConversation: Conversation = {
          id: convRef.id,
          type: ConversationType.DIRECT,
          directKey,
          createdBy: userId,
          createdAt: now,
          updatedAt: now,
        };

        tx.set(convRef, newConversation);
        tx.set(directKeyRef, { conversationId: convRef.id, directKey, createdAt: now });
        tx.set(
          this.memberRef(convRef.id, userId),
          this.memberDoc(convRef.id, userId, ConversationMemberRole.MEMBER, now),
        );
        tx.set(
          this.memberRef(convRef.id, otherUserId),
          this.memberDoc(convRef.id, otherUserId, ConversationMemberRole.MEMBER, now),
        );

        return newConversation;
      },
    );

    return conversation;
  }

  async createGroup(
    creatorId: string,
    title: string,
    memberIds: string[],
    avatarUrl?: string,
  ): Promise<Conversation> {
    const uniqueMembers = [...new Set([creatorId, ...memberIds])];
    for (const memberId of uniqueMembers) {
      if (memberId !== creatorId) {
        await this.blocksService.assertUsersCanInteract(creatorId, memberId);
      }
    }

    const now = nowIso();
    const convRef = this.firebase.collection(COLLECTIONS.CONVERSATIONS).doc();

    const conversation: Conversation = {
      id: convRef.id,
      type: ConversationType.GROUP,
      title,
      avatarUrl,
      createdBy: creatorId,
      createdAt: now,
      updatedAt: now,
    };

    const batch = this.firebase.firestore.batch();
    batch.set(convRef, conversation);

    for (const memberId of uniqueMembers) {
      const role =
        memberId === creatorId
          ? ConversationMemberRole.OWNER
          : ConversationMemberRole.MEMBER;
      batch.set(
        this.memberRef(convRef.id, memberId),
        this.memberDoc(convRef.id, memberId, role, now),
      );
    }

    await batch.commit();
    return conversation;
  }

  async createMeetupConversation(
    hostId: string,
    meetupId: string,
    title: string,
  ): Promise<Conversation> {
    const now = nowIso();
    const convRef = this.firebase.collection(COLLECTIONS.CONVERSATIONS).doc();

    const conversation: Conversation = {
      id: convRef.id,
      type: ConversationType.MEETUP,
      title,
      meetupId,
      createdBy: hostId,
      createdAt: now,
      updatedAt: now,
    };

    const batch = this.firebase.firestore.batch();
    batch.set(convRef, conversation);
    batch.set(
      this.memberRef(convRef.id, hostId),
      this.memberDoc(convRef.id, hostId, ConversationMemberRole.OWNER, now),
    );
    await batch.commit();

    return conversation;
  }

  async addMember(
    conversationId: string,
    userId: string,
    role: ConversationMemberRole = ConversationMemberRole.MEMBER,
  ): Promise<void> {
    const memberRef = this.memberRef(conversationId, userId);
    const existing = await memberRef.get();
    if (existing.exists) {
      return;
    }

    await memberRef.set(
      this.memberDoc(conversationId, userId, role, nowIso()),
    );
  }

  async removeMember(conversationId: string, userId: string): Promise<void> {
    await this.memberRef(conversationId, userId).delete();
  }

  async isMember(conversationId: string, userId: string): Promise<boolean> {
    const doc = await this.memberRef(conversationId, userId).get();
    return doc.exists;
  }

  async assertMember(conversationId: string, userId: string): Promise<void> {
    const isMember = await this.isMember(conversationId, userId);
    if (!isMember) {
      throw badRequest(
        ErrorCode.CONVERSATION_ACCESS_DENIED,
        'Not a member of this conversation',
      );
    }
  }

  async findById(conversationId: string): Promise<Conversation> {
    const doc = await this.firebase
      .doc(COLLECTIONS.CONVERSATIONS, conversationId)
      .get();
    if (!doc.exists) {
      throw notFound('Conversation not found');
    }
    return docToData<Conversation>(doc.id, doc.data());
  }

  async listForUser(
    userId: string,
    cursor?: string,
    limit = 30,
  ): Promise<PaginatedResponse<Conversation>> {
    const memberResult = await paginatedMemoryQuery<{
      conversationId: string;
      joinedAt: string;
    }>({
      firebase: this.firebase,
      collection: COLLECTIONS.CONVERSATION_MEMBERS,
      filters: [{ field: 'userId', op: '==', value: userId }],
      orderField: 'joinedAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });

    if (memberResult.items.length === 0) {
      return { items: [], hasMore: false };
    }

    const conversations: Conversation[] = [];
    for (const member of memberResult.items) {
      const conv = await this.findById(member.conversationId);
      conversations.push(conv);
    }

    conversations.sort((a, b) => {
      const aTime = a.lastMessageAt ?? a.createdAt;
      const bTime = b.lastMessageAt ?? b.createdAt;
      return bTime.localeCompare(aTime);
    });

    return {
      items: conversations,
      hasMore: memberResult.hasMore,
      nextCursor: memberResult.nextCursor,
    };
  }

  async updateLastMessage(
    conversationId: string,
    messageId: string,
    preview: string,
    senderId: string,
  ): Promise<void> {
    await this.firebase.doc(COLLECTIONS.CONVERSATIONS, conversationId).update({
      lastMessageId: messageId,
      lastMessagePreview: preview.slice(0, 200),
      lastMessageSenderId: senderId,
      lastMessageAt: nowIso(),
      updatedAt: nowIso(),
    });
  }

  private memberRef(
    conversationId: string,
    userId: string,
  ): FirebaseFirestore.DocumentReference {
    return this.firebase.doc(
      COLLECTIONS.CONVERSATION_MEMBERS,
      `${conversationId}_${userId}`,
    );
  }

  private memberDoc(
    conversationId: string,
    userId: string,
    role: ConversationMemberRole,
    joinedAt: string,
  ): ConversationMember {
    return {
      conversationId,
      userId,
      role,
      joinedAt,
      isMuted: false,
      isArchived: false,
      isPinned: false,
    };
  }
}
