export enum Rank {
  K = 'K',
  I = 'I',
  H = 'H',
  G = 'G',
  F = 'F',
  E = 'E',
  D = 'D',
  C = 'C',
  B = 'B',
  A = 'A',
  CN = 'CN',
}

export const RANK_ORDER: Rank[] = [
  Rank.K,
  Rank.I,
  Rank.H,
  Rank.G,
  Rank.F,
  Rank.E,
  Rank.D,
  Rank.C,
  Rank.B,
  Rank.A,
  Rank.CN,
];

export enum UserStatus {
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
  BANNED = 'banned',
}

export enum UserRole {
  USER = 'user',
  MODERATOR = 'moderator',
  ADMIN = 'admin',
}

export enum PostVisibility {
  PUBLIC = 'public',
}

export enum PostStatus {
  ACTIVE = 'active',
  HIDDEN = 'hidden',
  REMOVED = 'removed',
}

export enum MeetupStatus {
  OPEN = 'open',
  FULL = 'full',
  CANCELLED = 'cancelled',
  COMPLETED = 'completed',
}

export enum MarketplaceListingStatus {
  ACTIVE = 'active',
  SOLD = 'sold',
  REMOVED = 'removed',
}

export enum ConversationType {
  DIRECT = 'direct',
  GROUP = 'group',
  MEETUP = 'meetup',
}

export enum ConversationMemberRole {
  MEMBER = 'member',
  ADMIN = 'admin',
  OWNER = 'owner',
}

export enum MessageType {
  TEXT = 'text',
  IMAGE = 'image',
  VIDEO = 'video',
  FILE = 'file',
  VOICE = 'voice',
  SYSTEM = 'system',
}

export enum NotificationType {
  MEETUP_NEARBY = 'meetup_nearby',
  MEETUP_MISSING_PLAYER = 'meetup_missing_player',
  MEETUP_USER_JOINED = 'meetup_user_joined',
  MEETUP_USER_LEFT = 'meetup_user_left',
  MEETUP_STARTS_SOON = 'meetup_starts_soon',
  DIRECT_MESSAGE = 'direct_message',
  GROUP_MESSAGE = 'group_message',
  POST_LIKE = 'post_like',
  POST_COMMENT = 'post_comment',
  COMMENT_REPLY = 'comment_reply',
  NEW_FOLLOWER = 'new_follower',
  MARKETPLACE_MESSAGE = 'marketplace_message',
}

export enum ReportTargetType {
  USER = 'user',
  POST = 'post',
  COMMENT = 'comment',
  MEETUP = 'meetup',
  MARKETPLACE = 'marketplace',
  MESSAGE = 'message',
}

export enum ReportStatus {
  OPEN = 'open',
  REVIEWING = 'reviewing',
  RESOLVED = 'resolved',
  DISMISSED = 'dismissed',
}

export enum MediaType {
  IMAGE = 'image',
  VIDEO = 'video',
}

export enum CommentStatus {
  ACTIVE = 'active',
  HIDDEN = 'hidden',
  REMOVED = 'removed',
}

export enum FeedType {
  FOR_YOU = 'for_you',
  FOLLOWING = 'following',
  NEARBY = 'nearby',
}
