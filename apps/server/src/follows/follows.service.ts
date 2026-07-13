import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { ErrorCode, PaginatedResponse } from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { nowIso, paginatedMemoryQuery } from '../common/utils';
import { conflict, badRequest } from '../common/api.exception';
import { BlocksService } from '../blocks/blocks.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@ting/shared';

@Injectable()
export class FollowsService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly blocksService: BlocksService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private followId(followerId: string, followingId: string): string {
    return `${followerId}_${followingId}`;
  }

  async follow(followerId: string, followingId: string): Promise<void> {
    if (followerId === followingId) {
      throw badRequest(ErrorCode.CANNOT_FOLLOW_SELF, 'Cannot follow yourself');
    }

    await this.blocksService.assertUsersCanInteract(followerId, followingId);

    const followRef = this.firebase.doc(
      COLLECTIONS.FOLLOWS,
      this.followId(followerId, followingId),
    );

    const existing = await followRef.get();
    if (existing.exists) {
      throw conflict(ErrorCode.ALREADY_FOLLOWING, 'Already following this user');
    }

    const now = nowIso();
    const batch = this.firebase.firestore.batch();

    batch.set(followRef, {
      followerId,
      followingId,
      createdAt: now,
    });

    batch.update(this.firebase.doc(COLLECTIONS.USERS, followerId), {
      followingCount: admin.firestore.FieldValue.increment(1),
    });

    batch.update(this.firebase.doc(COLLECTIONS.USERS, followingId), {
      followersCount: admin.firestore.FieldValue.increment(1),
    });

    await batch.commit();

    await this.notificationsService.create({
      userId: followingId,
      type: NotificationType.NEW_FOLLOWER,
      actorId: followerId,
      entityType: 'user',
      entityId: followerId,
      title: 'New follower',
      body: 'Someone started following you',
    });
  }

  async unfollow(followerId: string, followingId: string): Promise<void> {
    const followRef = this.firebase.doc(
      COLLECTIONS.FOLLOWS,
      this.followId(followerId, followingId),
    );

    const existing = await followRef.get();
    if (!existing.exists) {
      throw badRequest(ErrorCode.NOT_FOLLOWING, 'Not following this user');
    }

    const batch = this.firebase.firestore.batch();
    batch.delete(followRef);
    batch.update(this.firebase.doc(COLLECTIONS.USERS, followerId), {
      followingCount: admin.firestore.FieldValue.increment(-1),
    });
    batch.update(this.firebase.doc(COLLECTIONS.USERS, followingId), {
      followersCount: admin.firestore.FieldValue.increment(-1),
    });
    await batch.commit();
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const doc = await this.firebase
      .doc(COLLECTIONS.FOLLOWS, this.followId(followerId, followingId))
      .get();
    return doc.exists;
  }

  async getFollowingIds(userId: string): Promise<string[]> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.FOLLOWS)
      .where('followerId', '==', userId)
      .get();
    return snapshot.docs.map((d) => d.data().followingId as string);
  }

  async getFollowers(
    userId: string,
    cursor?: string,
    limit = 20,
  ): Promise<PaginatedResponse<{ userId: string; createdAt: string }>> {
    const result = await paginatedMemoryQuery<{
      followerId: string;
      followingId: string;
      createdAt: string;
    }>({
      firebase: this.firebase,
      collection: COLLECTIONS.FOLLOWS,
      filters: [{ field: 'followingId', op: '==', value: userId }],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });

    return {
      items: result.items.map((item) => ({
        userId: item.followerId,
        createdAt: item.createdAt,
      })),
      hasMore: result.hasMore,
      nextCursor: result.nextCursor,
    };
  }

  async getFollowing(
    userId: string,
    cursor?: string,
    limit = 20,
  ): Promise<PaginatedResponse<{ userId: string; createdAt: string }>> {
    const result = await paginatedMemoryQuery<{
      followerId: string;
      followingId: string;
      createdAt: string;
    }>({
      firebase: this.firebase,
      collection: COLLECTIONS.FOLLOWS,
      filters: [{ field: 'followerId', op: '==', value: userId }],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });

    return {
      items: result.items.map((item) => ({
        userId: item.followingId,
        createdAt: item.createdAt,
      })),
      hasMore: result.hasMore,
      nextCursor: result.nextCursor,
    };
  }
}
