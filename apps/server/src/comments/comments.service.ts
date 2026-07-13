import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import {
  CommentStatus,
  ErrorCode,
  LIMITS,
  PaginatedResponse,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, nowIso, paginatedMemoryQuery } from '../common/utils';
import { notFound, forbidden, badRequest } from '../common/api.exception';
import { CreateCommentDto } from './dto/comment.dto';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { PostsService } from '../posts/posts.service';
import { NotificationsService } from '../notifications/notifications.service';
import { NotificationType } from '@ting/shared';

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  parentCommentId?: string;
  text: string;
  likeCount: number;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
  status: CommentStatus;
}

@Injectable()
export class CommentsService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly postsService: PostsService,
    private readonly notificationsService: NotificationsService,
  ) {}

  async create(
    authUser: AuthUser,
    postId: string,
    dto: CreateCommentDto,
  ): Promise<Comment> {
    const post = await this.postsService.findById(postId);
    const now = nowIso();
    const commentRef = this.firebase.collection(COLLECTIONS.COMMENTS).doc();

    if (dto.parentCommentId) {
      const parent = await this.firebase
        .doc(COLLECTIONS.COMMENTS, dto.parentCommentId)
        .get();
      if (!parent.exists) {
        throw notFound('Parent comment not found');
      }
      const parentData = parent.data()!;
      if (parentData.postId !== postId) {
        throw badRequest(ErrorCode.VALIDATION_ERROR, 'Parent comment mismatch');
      }
      if (parentData.parentCommentId) {
        throw badRequest(
          ErrorCode.VALIDATION_ERROR,
          `Max reply depth is ${LIMITS.MAX_REPLY_DEPTH}`,
        );
      }
    }

    const comment: Comment = {
      id: commentRef.id,
      postId,
      authorId: authUser.id,
      parentCommentId: dto.parentCommentId,
      text: dto.text.trim(),
      likeCount: 0,
      replyCount: 0,
      createdAt: now,
      updatedAt: now,
      status: CommentStatus.ACTIVE,
    };

    const batch = this.firebase.firestore.batch();
    batch.set(commentRef, comment);
    batch.update(this.firebase.doc(COLLECTIONS.POSTS, postId), {
      commentCount: admin.firestore.FieldValue.increment(1),
    });

    if (dto.parentCommentId) {
      batch.update(
        this.firebase.doc(COLLECTIONS.COMMENTS, dto.parentCommentId),
        { replyCount: admin.firestore.FieldValue.increment(1) },
      );
    }

    await batch.commit();

    if (post.authorId !== authUser.id) {
      await this.notificationsService.create({
        userId: post.authorId,
        type: dto.parentCommentId
          ? NotificationType.COMMENT_REPLY
          : NotificationType.POST_COMMENT,
        actorId: authUser.id,
        entityType: 'post',
        entityId: postId,
        title: dto.parentCommentId ? 'New reply' : 'New comment',
        body: 'Someone commented on your post',
      });
    }

    return comment;
  }

  async delete(authUser: AuthUser, commentId: string): Promise<void> {
    const doc = await this.firebase.doc(COLLECTIONS.COMMENTS, commentId).get();
    if (!doc.exists) {
      throw notFound('Comment not found');
    }
    const comment = docToData<Comment>(doc.id, doc.data());
    if (comment.authorId !== authUser.id) {
      throw forbidden('You can only delete your own comments');
    }

    await this.firebase.doc(COLLECTIONS.COMMENTS, commentId).update({
      status: CommentStatus.REMOVED,
      updatedAt: nowIso(),
    });
  }

  async getByPost(
    postId: string,
    cursor?: string,
    limit = 20,
  ): Promise<PaginatedResponse<Comment>> {
    return paginatedMemoryQuery<Comment>({
      firebase: this.firebase,
      collection: COLLECTIONS.COMMENTS,
      filters: [
        { field: 'postId', op: '==', value: postId },
        { field: 'status', op: '==', value: CommentStatus.ACTIVE },
      ],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });
  }
}
