import { calculateFeedScore, buildDirectConversationKey, validateMeetupJoin } from '../src/utils';
import { Rank } from '../src/enums';

describe('utils', () => {
  it('calculates feed score', () => {
    const score = calculateFeedScore({
      createdAt: new Date(),
      likeCount: 10,
      commentCount: 5,
      isFollowing: true,
      sameArea: true,
    });
    expect(score).toBeGreaterThan(0);
  });

  it('builds deterministic direct conversation key', () => {
    expect(buildDirectConversationKey('a', 'b')).toBe('a_b');
    expect(buildDirectConversationKey('b', 'a')).toBe('a_b');
  });

  it('validates meetup join', () => {
    const result = validateMeetupJoin({
      meetupStatus: 'open',
      memberCount: 2,
      requiredPlayers: 4,
      userRank: Rank.D,
      minRank: Rank.F,
      maxRank: Rank.B,
      isAlreadyMember: false,
      isBlocked: false,
    });
    expect(result.allowed).toBe(true);
  });

  it('rejects full meetup join', () => {
    const result = validateMeetupJoin({
      meetupStatus: 'full',
      memberCount: 4,
      requiredPlayers: 4,
      userRank: Rank.D,
      minRank: Rank.K,
      maxRank: Rank.CN,
      isAlreadyMember: false,
      isBlocked: false,
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe('MEETUP_FULL');
  });
});
