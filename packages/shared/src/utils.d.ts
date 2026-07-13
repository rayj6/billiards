import { Rank } from './enums';
export interface FeedScoreInput {
    createdAt: Date;
    likeCount: number;
    commentCount: number;
    isFollowing: boolean;
    sameArea: boolean;
    now?: Date;
}
export declare function calculateFeedScore(input: FeedScoreInput): number;
export declare function buildDirectConversationKey(userA: string, userB: string): string;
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
export declare function validateMeetupJoin(input: MeetupJoinValidationInput): MeetupJoinValidationResult;
export declare function shouldMeetupBeFull(memberCount: number, requiredPlayers: number): boolean;
export declare function shouldMeetupReopen(memberCount: number, requiredPlayers: number): boolean;
//# sourceMappingURL=utils.d.ts.map