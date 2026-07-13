import { Rank } from '../src/enums';
import { getRankValue, compareRank, isRankBetween } from '../src/rank';

describe('rank', () => {
  it('orders ranks correctly', () => {
    expect(getRankValue(Rank.K)).toBeLessThan(getRankValue(Rank.CN));
    expect(compareRank(Rank.A, Rank.B)).toBeGreaterThan(0);
  });

  it('checks rank between', () => {
    expect(isRankBetween(Rank.D, Rank.F, Rank.B)).toBe(true);
    expect(isRankBetween(Rank.K, Rank.C, Rank.A)).toBe(false);
  });
});
