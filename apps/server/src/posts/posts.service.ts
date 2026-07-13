import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import {
  AuthorSnapshot,
  ErrorCode,
  LIMITS,
  PaginatedResponse,
  Post,
  PostStatus,
  User,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import {
  docToData,
  nowIso,
  extractHashtags,
  extractMentions,
  paginatedMemoryQuery,
} from '../common/utils';
import { notFound, forbidden, badRequest } from '../common/api.exception';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@ting/shared';

@Injectable()
export class PostsService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly notificationsService: NotificationsService,
  ) {}

  private buildAuthorSnapshot(user: User): AuthorSnapshot {
    return {
      id: user.id,
      username: user.username,
      displayName: user.displayName,
      avatarUrl: user.avatarUrl,
      rank: user.rank,
    };
  }

  async create(authUser: AuthUser, dto: CreatePostDto): Promise<Post> {
    if (dto.media && dto.media.length > LIMITS.MAX_IMAGES_PER_POST) {
      throw badRequest(
        ErrorCode.INVALID_MEDIA,
        `Maximum ${LIMITS.MAX_IMAGES_PER_POST} media items allowed`,
      );
    }

    const userDoc = await this.firebase.doc(COLLECTIONS.USERS, authUser.id).get();
    if (!userDoc.exists) {
      throw notFound('User not found');
    }
    const user = docToData<User>(userDoc.id, userDoc.data());

    const now = nowIso();
    const postRef = this.firebase.collection(COLLECTIONS.POSTS).doc();
    const text = dto.text?.trim() ?? '';

    const post: Post = {
      id: postRef.id,
      authorId: authUser.id,
      authorSnapshot: this.buildAuthorSnapshot(user),
      text: text || undefined,
      media: dto.media,
      hashtags: text ? extractHashtags(text) : [],
      mentions: text ? extractMentions(text) : [],
      location:
        dto.latitude !== undefined && dto.longitude !== undefined
          ? {
              latitude: dto.latitude,
              longitude: dto.longitude,
              name: dto.locationName,
            }
          : undefined,
      likeCount: 0,
      commentCount: 0,
      shareCount: 0,
      createdAt: now,
      updatedAt: now,
      visibility: 'public',
      status: PostStatus.ACTIVE,
    };

    const batch = this.firebase.firestore.batch();
    batch.set(postRef, post);
    batch.update(this.firebase.doc(COLLECTIONS.USERS, authUser.id), {
      postsCount: admin.firestore.FieldValue.increment(1),
    });
    await batch.commit();

    return post;
  }

  async findById(postId: string): Promise<Post> {
    const doc = await this.firebase.doc(COLLECTIONS.POSTS, postId).get();
    if (!doc.exists) {
      throw notFound('Post not found');
    }
    return docToData<Post>(doc.id, doc.data());
  }

  async update(
    authUser: AuthUser,
    postId: string,
    dto: UpdatePostDto,
  ): Promise<Post> {
    const post = await this.findById(postId);
    if (post.authorId !== authUser.id) {
      throw forbidden('You can only edit your own posts');
    }

    const updates: Record<string, unknown> = { updatedAt: nowIso() };
    if (dto.text !== undefined) {
      updates.text = dto.text;
      updates.hashtags = extractHashtags(dto.text);
      updates.mentions = extractMentions(dto.text);
    }

    await this.firebase.doc(COLLECTIONS.POSTS, postId).update(updates);
    return this.findById(postId);
  }

  async delete(authUser: AuthUser, postId: string): Promise<void> {
    const post = await this.findById(postId);
    if (post.authorId !== authUser.id) {
      throw forbidden('You can only delete your own posts');
    }

    await this.firebase.doc(COLLECTIONS.POSTS, postId).update({
      status: PostStatus.REMOVED,
      updatedAt: nowIso(),
    });

    await this.firebase.doc(COLLECTIONS.USERS, authUser.id).update({
      postsCount: admin.firestore.FieldValue.increment(-1),
    });
  }

  async like(userId: string, postId: string): Promise<void> {
    const likeId = `${userId}_${postId}`;
    const likeRef = this.firebase.doc(COLLECTIONS.POST_LIKES, likeId);
    const existing = await likeRef.get();

    if (existing.exists) {
      return;
    }

    const post = await this.findById(postId);
    const batch = this.firebase.firestore.batch();
    batch.set(likeRef, { userId, postId, createdAt: nowIso() });
    batch.update(this.firebase.doc(COLLECTIONS.POSTS, postId), {
      likeCount: admin.firestore.FieldValue.increment(1),
    });
    await batch.commit();

    if (post.authorId !== userId) {
      await this.notificationsService.create({
        userId: post.authorId,
        type: NotificationType.POST_LIKE,
        actorId: userId,
        entityType: 'post',
        entityId: postId,
        title: 'New like',
        body: 'Someone liked your post',
      });
    }
  }

  async unlike(userId: string, postId: string): Promise<void> {
    const likeId = `${userId}_${postId}`;
    const likeRef = this.firebase.doc(COLLECTIONS.POST_LIKES, likeId);
    const existing = await likeRef.get();

    if (!existing.exists) {
      return;
    }

    const batch = this.firebase.firestore.batch();
    batch.delete(likeRef);
    batch.update(this.firebase.doc(COLLECTIONS.POSTS, postId), {
      likeCount: admin.firestore.FieldValue.increment(-1),
    });
    await batch.commit();
  }

  async save(userId: string, postId: string): Promise<void> {
    await this.findById(postId);
    const saveId = `${userId}_${postId}`;
    await this.firebase.doc(COLLECTIONS.SAVED_POSTS, saveId).set({
      userId,
      postId,
      createdAt: nowIso(),
    });
  }

  async unsave(userId: string, postId: string): Promise<void> {
    const saveId = `${userId}_${postId}`;
    await this.firebase.doc(COLLECTIONS.SAVED_POSTS, saveId).delete();
  }

  async share(userId: string, postId: string): Promise<void> {
    await this.findById(postId);
    await this.firebase.doc(COLLECTIONS.POSTS, postId).update({
      shareCount: admin.firestore.FieldValue.increment(1),
    });
  }

  async getUserPosts(
    userId: string,
    cursor?: string,
    limit: number = LIMITS.FEED_PAGE_SIZE,
  ): Promise<PaginatedResponse<Post>> {
    return paginatedMemoryQuery<Post>({
      firebase: this.firebase,
      collection: COLLECTIONS.POSTS,
      filters: [
        { field: 'authorId', op: '==', value: userId },
        { field: 'status', op: '==', value: PostStatus.ACTIVE },
      ],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });
  }
}
