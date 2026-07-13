import { Injectable } from '@nestjs/common';
import {
  calculateFeedScore,
  FeedType,
  LIMITS,
  PaginatedResponse,
  Post,
  PostStatus,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { decodeCursor, encodeCursor, paginatedMemoryQuery } from '../common/utils';
import { FollowsService } from '../follows/follows.service';
import { BlocksService } from '../blocks/blocks.service';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

interface FeedCursor {
  score?: number;
  createdAt: string;
  id: string;
}

@Injectable()
export class FeedService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly followsService: FollowsService,
    private readonly blocksService: BlocksService,
  ) {}

  async getFeed(
    user: AuthUser,
    type: FeedType,
    cursor?: string,
    limit: number = LIMITS.FEED_PAGE_SIZE,
  ): Promise<PaginatedResponse<Post & { feedScore?: number }>> {
    const blockedIds = await this.blocksService.getBlockedUserIds(user.id);
    const followingIds = new Set(
      await this.followsService.getFollowingIds(user.id),
    );

    let posts: (Post & { feedScore?: number })[] = [];

    if (type === FeedType.FOLLOWING) {
      posts = await this.getFollowingFeed(
        followingIds,
        blockedIds,
        user,
        limit * 3,
      );
    } else if (type === FeedType.NEARBY) {
      posts = await this.getNearbyFeed(user, blockedIds, limit * 3);
    } else {
      posts = await this.getForYouFeed(
        user,
        followingIds,
        blockedIds,
        limit * 3,
      );
    }

    const scored = posts.map((post) => ({
      ...post,
      feedScore: calculateFeedScore({
        createdAt: new Date(post.createdAt),
        likeCount: post.likeCount,
        commentCount: post.commentCount,
        isFollowing: followingIds.has(post.authorId),
        sameArea: !!user.area && post.authorSnapshot?.id
          ? user.area === (post.location?.name ?? user.area)
          : false,
      }),
    }));

    scored.sort((a, b) => (b.feedScore ?? 0) - (a.feedScore ?? 0));

    const decoded = cursor ? decodeCursor<FeedCursor>(cursor) : null;
    let filtered = scored;
    if (decoded) {
      filtered = scored.filter((p) => {
        const score = p.feedScore ?? 0;
        if (decoded.score !== undefined) {
          return (
            score < decoded.score ||
            (score === decoded.score && p.createdAt < decoded.createdAt)
          );
        }
        return p.createdAt < decoded.createdAt;
      });
    }

    const items = filtered.slice(0, limit);
    const hasMore = filtered.length > limit;
    const last = items[items.length - 1];

    return {
      items,
      hasMore,
      nextCursor:
        hasMore && last
          ? encodeCursor({
              score: last.feedScore,
              createdAt: last.createdAt,
              id: last.id,
            })
          : undefined,
    };
  }

  private async getForYouFeed(
    user: AuthUser,
    followingIds: Set<string>,
    blockedIds: Set<string>,
    fetchLimit: number,
  ): Promise<Post[]> {
    const { items } = await paginatedMemoryQuery<Post>({
      firebase: this.firebase,
      collection: COLLECTIONS.POSTS,
      filters: [{ field: 'status', op: '==', value: PostStatus.ACTIVE }],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit: fetchLimit,
    });

    return items.filter((post) => !blockedIds.has(post.authorId));
  }

  private async getFollowingFeed(
    followingIds: Set<string>,
    blockedIds: Set<string>,
    user: AuthUser,
    fetchLimit: number,
  ): Promise<Post[]> {
    const ids = [...followingIds].filter((id) => !blockedIds.has(id));
    if (ids.length === 0) {
      return [];
    }

    const { items } = await paginatedMemoryQuery<Post>({
      firebase: this.firebase,
      collection: COLLECTIONS.POSTS,
      filters: [
        { field: 'status', op: '==', value: PostStatus.ACTIVE },
        { field: 'authorId', op: 'in', value: ids },
      ],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit: fetchLimit,
      overfetchMultiplier: 10,
    });

    return items;
  }

  private async getNearbyFeed(
    user: AuthUser,
    blockedIds: Set<string>,
    fetchLimit: number,
  ): Promise<Post[]> {
    const { items: posts } = await paginatedMemoryQuery<Post>({
      firebase: this.firebase,
      collection: COLLECTIONS.POSTS,
      filters: [{ field: 'status', op: '==', value: PostStatus.ACTIVE }],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit: fetchLimit * 2,
    });

    const visible = posts.filter((post) => !blockedIds.has(post.authorId));

    if (user.area) {
      const areaPosts = visible.filter(
        (post) =>
          post.location?.name === user.area ||
          post.authorSnapshot?.username !== undefined,
      );
      if (areaPosts.length > 0) {
        return areaPosts.slice(0, fetchLimit);
      }
    }

    return visible.slice(0, fetchLimit);
  }
}
