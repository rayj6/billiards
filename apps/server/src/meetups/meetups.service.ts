import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import {
  assertValidRankRange,
  ConversationMemberRole,
  ConversationType,
  ErrorCode,
  LIMITS,
  Meetup,
  MeetupStatus,
  PaginatedResponse,
  shouldMeetupBeFull,
  shouldMeetupReopen,
  validateMeetupJoin,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, nowIso, paginatedMemoryQuery } from '../common/utils';
import { notFound, forbidden, badRequest, conflict } from '../common/api.exception';
import { CreateMeetupDto, UpdateMeetupDto } from './dto/meetup.dto';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { BlocksService } from '../blocks/blocks.service';
import { ConversationsService } from '../chat/conversations/conversations.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@ting/shared';

@Injectable()
export class MeetupsService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly blocksService: BlocksService,
    private readonly conversationsService: ConversationsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(authUser: AuthUser, dto: CreateMeetupDto): Promise<Meetup> {
    assertValidRankRange(dto.minRank, dto.maxRank);

    const startTime = new Date(dto.startTime);
    if (startTime.getTime() <= Date.now()) {
      throw badRequest(ErrorCode.VALIDATION_ERROR, 'startTime must be in the future');
    }

    const now = nowIso();
    const meetupRef = this.firebase.collection(COLLECTIONS.MEETUPS).doc();

    const meetup: Meetup = {
      id: meetupRef.id,
      hostId: authUser.id,
      title: dto.title.trim(),
      description: dto.description?.trim(),
      startTime: dto.startTime,
      address: dto.address,
      latitude: dto.latitude,
      longitude: dto.longitude,
      requiredPlayers: dto.requiredPlayers,
      memberCount: 1,
      minRank: dto.minRank,
      maxRank: dto.maxRank,
      status: MeetupStatus.OPEN,
      area: dto.area ?? authUser.area,
      createdAt: now,
      updatedAt: now,
    };

    const memberRef = this.firebase.doc(
      COLLECTIONS.MEETUP_MEMBERS,
      `${meetup.id}_${authUser.id}`,
    );

    await this.firebase.firestore.runTransaction(async (tx) => {
      tx.set(meetupRef, meetup);
      tx.set(memberRef, {
        meetupId: meetup.id,
        userId: authUser.id,
        role: 'host',
        joinedAt: now,
      });
      tx.update(this.firebase.doc(COLLECTIONS.USERS, authUser.id), {
        meetupsCreatedCount: admin.firestore.FieldValue.increment(1),
      });
    });

    const conversation = await this.conversationsService.createMeetupConversation(
      authUser.id,
      meetup.id,
      meetup.title,
    );

    await meetupRef.update({
      conversationId: conversation.id,
      updatedAt: nowIso(),
    });

    return { ...meetup, conversationId: conversation.id };
  }

  async findById(meetupId: string): Promise<Meetup> {
    const doc = await this.firebase.doc(COLLECTIONS.MEETUPS, meetupId).get();
    if (!doc.exists) {
      throw notFound('Meetup not found');
    }
    return docToData<Meetup>(doc.id, doc.data());
  }

  async join(authUser: AuthUser, meetupId: string): Promise<Meetup> {
    const meetupRef = this.firebase.doc(COLLECTIONS.MEETUPS, meetupId);
    const memberRef = this.firebase.doc(
      COLLECTIONS.MEETUP_MEMBERS,
      `${meetupId}_${authUser.id}`,
    );

    const isBlocked = await this.blocksService.isBlocked(
      authUser.id,
      (await this.findById(meetupId)).hostId,
    );

    let updatedMeetup!: Meetup;

    await this.firebase.firestore.runTransaction(async (tx) => {
      const meetupDoc = await tx.get(meetupRef);
      if (!meetupDoc.exists) {
        throw notFound('Meetup not found');
      }

      const meetup = docToData<Meetup>(meetupDoc.id, meetupDoc.data());
      const memberDoc = await tx.get(memberRef);

      const validation = validateMeetupJoin({
        meetupStatus: meetup.status,
        memberCount: meetup.memberCount,
        requiredPlayers: meetup.requiredPlayers,
        userRank: authUser.rank,
        minRank: meetup.minRank,
        maxRank: meetup.maxRank,
        isAlreadyMember: memberDoc.exists,
        isBlocked,
      });

      if (!validation.allowed) {
        throw conflict(
          ErrorCode[validation.code as keyof typeof ErrorCode] ?? ErrorCode.MEETUP_NOT_OPEN,
          validation.message ?? 'Cannot join meetup',
        );
      }

      const now = nowIso();
      const newCount = meetup.memberCount + 1;
      const newStatus = shouldMeetupBeFull(newCount, meetup.requiredPlayers)
        ? MeetupStatus.FULL
        : MeetupStatus.OPEN;

      tx.set(memberRef, {
        meetupId,
        userId: authUser.id,
        role: 'member',
        joinedAt: now,
      });

      tx.update(meetupRef, {
        memberCount: newCount,
        status: newStatus,
        updatedAt: now,
      });

      updatedMeetup = {
        ...meetup,
        memberCount: newCount,
        status: newStatus,
        updatedAt: now,
      };
    });

    if (updatedMeetup.conversationId) {
      await this.conversationsService.addMember(
        updatedMeetup.conversationId,
        authUser.id,
        ConversationMemberRole.MEMBER,
      );
    }

    await this.notificationsService.create({
      userId: updatedMeetup.hostId,
      type: NotificationType.MEETUP_USER_JOINED,
      actorId: authUser.id,
      entityType: 'meetup',
      entityId: meetupId,
      title: 'Player joined',
      body: 'A player joined your meetup',
    });

    return updatedMeetup;
  }

  async leave(authUser: AuthUser, meetupId: string): Promise<Meetup> {
    const meetup = await this.findById(meetupId);

    if (meetup.hostId === authUser.id) {
      throw badRequest(
        ErrorCode.CANNOT_LEAVE_AS_HOST,
        'Host cannot leave. Cancel the meetup instead.',
      );
    }

    const meetupRef = this.firebase.doc(COLLECTIONS.MEETUPS, meetupId);
    const memberRef = this.firebase.doc(
      COLLECTIONS.MEETUP_MEMBERS,
      `${meetupId}_${authUser.id}`,
    );

    let updatedMeetup!: Meetup;

    await this.firebase.firestore.runTransaction(async (tx) => {
      const memberDoc = await tx.get(memberRef);
      if (!memberDoc.exists) {
        throw badRequest(ErrorCode.VALIDATION_ERROR, 'Not a member of this meetup');
      }

      const meetupDoc = await tx.get(meetupRef);
      const current = docToData<Meetup>(meetupDoc.id, meetupDoc.data());
      const newCount = current.memberCount - 1;
      const newStatus = shouldMeetupReopen(newCount, current.requiredPlayers)
        ? MeetupStatus.OPEN
        : current.status;

      tx.delete(memberRef);
      tx.update(meetupRef, {
        memberCount: newCount,
        status: newStatus,
        updatedAt: nowIso(),
      });

      updatedMeetup = {
        ...current,
        memberCount: newCount,
        status: newStatus,
      };
    });

    if (meetup.conversationId) {
      await this.conversationsService.removeMember(
        meetup.conversationId,
        authUser.id,
      );
    }

    return updatedMeetup;
  }

  async cancel(authUser: AuthUser, meetupId: string): Promise<Meetup> {
    const meetup = await this.findById(meetupId);
    if (meetup.hostId !== authUser.id) {
      throw forbidden('Only host can cancel meetup');
    }

    await this.firebase.doc(COLLECTIONS.MEETUPS, meetupId).update({
      status: MeetupStatus.CANCELLED,
      updatedAt: nowIso(),
    });

    return { ...meetup, status: MeetupStatus.CANCELLED };
  }

  async update(
    authUser: AuthUser,
    meetupId: string,
    dto: UpdateMeetupDto,
  ): Promise<Meetup> {
    const meetup = await this.findById(meetupId);
    if (meetup.hostId !== authUser.id) {
      throw forbidden('Only host can edit meetup');
    }

    const updates: Record<string, unknown> = { updatedAt: nowIso() };
    if (dto.title !== undefined) updates.title = dto.title;
    if (dto.description !== undefined) updates.description = dto.description;
    if (dto.startTime !== undefined) updates.startTime = dto.startTime;
    if (dto.address !== undefined) updates.address = dto.address;

    await this.firebase.doc(COLLECTIONS.MEETUPS, meetupId).update(updates);
    return this.findById(meetupId);
  }

  async getMembers(meetupId: string): Promise<{ userId: string; role: string; joinedAt: string }[]> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.MEETUP_MEMBERS)
      .where('meetupId', '==', meetupId)
      .get();

    return snapshot.docs.map((d) => ({
      userId: d.data().userId as string,
      role: d.data().role as string,
      joinedAt: d.data().joinedAt as string,
    }));
  }

  async list(
    filters: {
      status?: MeetupStatus;
      area?: string;
      minStartTime?: string;
      maxStartTime?: string;
      missingPlayers?: boolean;
    },
    cursor?: string,
    limit: number = LIMITS.MEETUP_PAGE_SIZE,
  ): Promise<PaginatedResponse<Meetup>> {
    const memoryFilters: Array<{
      field: string;
      op: '==' | '>=' | '<=';
      value: unknown;
    }> = [];

    if (filters.status) {
      memoryFilters.push({ field: 'status', op: '==', value: filters.status });
    }
    if (filters.area) {
      memoryFilters.push({ field: 'area', op: '==', value: filters.area });
    }
    if (filters.minStartTime) {
      memoryFilters.push({
        field: 'startTime',
        op: '>=',
        value: filters.minStartTime,
      });
    }
    if (filters.maxStartTime) {
      memoryFilters.push({
        field: 'startTime',
        op: '<=',
        value: filters.maxStartTime,
      });
    }

    const { items: docs, hasMore, nextCursor } = await paginatedMemoryQuery<Meetup>({
      firebase: this.firebase,
      collection: COLLECTIONS.MEETUPS,
      filters: memoryFilters,
      orderField: 'startTime',
      orderDirection: 'asc',
      limit,
      cursor,
      overfetchMultiplier: 10,
    });

    let items = docs;
    if (filters.missingPlayers) {
      items = items.filter(
        (meetup) =>
          meetup.status === MeetupStatus.OPEN &&
          meetup.memberCount < meetup.requiredPlayers,
      );
    }

    return {
      items,
      hasMore,
      nextCursor,
    };
  }
}
