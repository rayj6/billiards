import {
  buildDirectConversationKey,
  calculateFeedScore,
  validateMeetupJoin,
  shouldMeetupBeFull,
  Rank,
  MeetupStatus,
} from '@ting/shared';

describe('Shared business logic used by server', () => {
  it('calculateFeedScore prioritizes fresh engaging followed content', () => {
    const now = new Date('2026-01-02T00:00:00.000Z');
    const fresh = calculateFeedScore({
      createdAt: new Date('2026-01-01T23:00:00.000Z'),
      likeCount: 10,
      commentCount: 5,
      isFollowing: true,
      sameArea: true,
      now,
    });
    const stale = calculateFeedScore({
      createdAt: new Date('2025-12-01T00:00:00.000Z'),
      likeCount: 0,
      commentCount: 0,
      isFollowing: false,
      sameArea: false,
      now,
    });
    expect(fresh).toBeGreaterThan(stale);
  });

  it('buildDirectConversationKey is deterministic', () => {
    expect(buildDirectConversationKey('b', 'a')).toBe('a_b');
    expect(buildDirectConversationKey('a', 'b')).toBe('a_b');
  });

  it('validateMeetupJoin rejects full meetup', () => {
    const result = validateMeetupJoin({
      meetupStatus: MeetupStatus.FULL,
      memberCount: 4,
      requiredPlayers: 4,
      userRank: Rank.C,
      minRank: Rank.D,
      maxRank: Rank.A,
      isAlreadyMember: false,
      isBlocked: false,
    });
    expect(result.allowed).toBe(false);
    expect(result.code).toBe('MEETUP_FULL');
  });

  it('shouldMeetupBeFull when at capacity', () => {
    expect(shouldMeetupBeFull(4, 4)).toBe(true);
    expect(shouldMeetupBeFull(3, 4)).toBe(false);
  });
});
