"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateFeedScore = calculateFeedScore;
exports.buildDirectConversationKey = buildDirectConversationKey;
exports.validateMeetupJoin = validateMeetupJoin;
exports.shouldMeetupBeFull = shouldMeetupBeFull;
exports.shouldMeetupReopen = shouldMeetupReopen;
const rank_1 = require("./rank");
function calculateFeedScore(input) {
    const now = input.now ?? new Date();
    const ageHours = (now.getTime() - input.createdAt.getTime()) / (1000 * 60 * 60);
    const freshnessScore = Math.max(0, 100 - ageHours * 2);
    const engagementScore = Math.log10(input.likeCount + 1) * 15 +
        Math.log10(input.commentCount + 1) * 20;
    const relationshipBonus = input.isFollowing ? 25 : 0;
    const areaBonus = input.sameArea ? 15 : 0;
    return freshnessScore + engagementScore + relationshipBonus + areaBonus;
}
function buildDirectConversationKey(userA, userB) {
    return [userA, userB].sort().join('_');
}
function validateMeetupJoin(input) {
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
    if (!(0, rank_1.isRankBetween)(input.userRank, input.minRank, input.maxRank)) {
        return {
            allowed: false,
            code: 'RANK_NOT_ALLOWED',
            message: 'Your rank is not within the meetup rank range',
        };
    }
    return { allowed: true };
}
function shouldMeetupBeFull(memberCount, requiredPlayers) {
    return memberCount >= requiredPlayers;
}
function shouldMeetupReopen(memberCount, requiredPlayers) {
    return memberCount < requiredPlayers;
}
//# sourceMappingURL=utils.js.map