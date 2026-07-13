import type {
  User,
  Post,
  Meetup,
  MarketplaceListing,
  Conversation,
  Message,
  Notification,
  PaginatedResponse,
  AuthorSnapshot,
} from '@ting/shared';
import { FeedType, Rank, MessageType } from '@ting/shared';

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorSnapshot?: AuthorSnapshot;
  parentCommentId?: string;
  text: string;
  likeCount: number;
  replyCount: number;
  createdAt: string;
  updatedAt: string;
  status: string;
}

export interface MeetupMember {
  userId: string;
  user?: AuthorSnapshot;
  joinedAt: string;
  role: string;
}

export interface OnboardingPayload {
  username: string;
  displayName: string;
  avatarUrl?: string;
  area: string;
  rank: Rank;
  latitude?: number;
  longitude?: number;
}

export interface CreatePostPayload {
  text?: string;
  media?: Array<{
    type: 'image' | 'video';
    url: string;
    thumbnailUrl?: string;
    width?: number;
    height?: number;
    duration?: number;
  }>;
  hashtags?: string[];
  mentions?: string[];
  location?: { latitude: number; longitude: number; name?: string };
}

export interface CreateMeetupPayload {
  title: string;
  description?: string;
  startTime: string;
  address: string;
  latitude?: number;
  longitude?: number;
  requiredPlayers: number;
  minRank: Rank;
  maxRank: Rank;
}

export interface CreateListingPayload {
  name: string;
  price: number;
  currency?: string;
  images: string[];
  address: string;
  latitude?: number;
  longitude?: number;
}

export interface SendMessagePayload {
  conversationId: string;
  clientMessageId: string;
  type: MessageType;
  text?: string;
  media?: CreatePostPayload['media'];
  replyToMessageId?: string;
}

export interface SignedUploadResponse {
  uploadUrl: string;
  publicUrl: string;
  path: string;
}

export interface SearchResults {
  users: User[];
  posts: Post[];
  meetups: Meetup[];
  listings: MarketplaceListing[];
}

export type {
  User,
  Post,
  Meetup,
  MarketplaceListing,
  Conversation,
  Message,
  Notification,
  PaginatedResponse,
};

export { FeedType, Rank };
