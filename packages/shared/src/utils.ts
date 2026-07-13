import { Rank } from './enums';
import { isRankBetween } from './rank';

export interface FeedScoreInput {
  createdAt: Date;
  likeCount: number;
  commentCount: number;
  isFollowing: boolean;
  sameArea: boolean;
  now?: Date;
}

export function calculateFeedScore(input: FeedScoreInput): number {
  const now = input.now ?? new Date();
  const ageHours =
    (now.getTime() - input.createdAt.getTime()) / (1000 * 60 * 60);
  const freshnessScore = Math.max(0, 100 - ageHours * 2);
  const engagementScore =
    Math.log10(input.likeCount + 1) * 15 +
    Math.log10(input.commentCount + 1) * 20;
  const relationshipBonus = input.isFollowing ? 25 : 0;
  const areaBonus = input.sameArea ? 15 : 0;

  return freshnessScore + engagementScore + relationshipBonus + areaBonus;
}

export function buildDirectConversationKey(userA: string, userB: string): string {
  return [userA, userB].sort().join('_');
}

export interface MeetupJoinValidationInput {
  meetupStatus: string;
  memberCount: number;
  requiredPlayers: number;
  userRank: Rank;
  minRank: Rank;
  maxRank: Rank;
  isAlreadyMember: boolean;
  isBlocked: boolean;
}

export interface MeetupJoinValidationResult {
  allowed: boolean;
  code?: string;
  message?: string;
}

export function validateMeetupJoin(
  input: MeetupJoinValidationInput,
): MeetupJoinValidationResult {
  if (input.isAlreadyMember) {
    return {
      allowed: false,
      code: 'MEETUP_ALREADY_JOINED',
      message: 'Already joined this meetup',
    };
  }

  if (input.isBlocked) {
    return {
      allowed: false,
      code: 'USER_BLOCKED',
      message: 'Cannot join meetup due to block relationship',
    };
  }

  if (input.meetupStatus === 'cancelled') {
    return {
      allowed: false,
      code: 'MEETUP_CANCELLED',
      message: 'Meetup has been cancelled',
    };
  }

  if (input.meetupStatus === 'full' || input.memberCount >= input.requiredPlayers) {
    return {
      allowed: false,
      code: 'MEETUP_FULL',
      message: 'Meetup is already full',
    };
  }

  if (input.meetupStatus !== 'open') {
    return {
      allowed: false,
      code: 'MEETUP_NOT_OPEN',
      message: 'Meetup is not open for joining',
    };
  }

  if (!isRankBetween(input.userRank, input.minRank, input.maxRank)) {
    return {
      allowed: false,
      code: 'RANK_NOT_ALLOWED',
      message: 'Your rank is not within the meetup rank range',
    };
  }

  return { allowed: true };
}

export function shouldMeetupBeFull(
  memberCount: number,
  requiredPlayers: number,
): boolean {
  return memberCount >= requiredPlayers;
}

export function shouldMeetupReopen(
  memberCount: number,
  requiredPlayers: number,
): boolean {
  return memberCount < requiredPlayers;
}
