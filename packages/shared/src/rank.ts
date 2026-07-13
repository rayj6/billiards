import { Rank, RANK_ORDER } from './enums';

export function getRankValue(rank: Rank): number {
  const index = RANK_ORDER.indexOf(rank);
  if (index === -1) {
    throw new Error(`Invalid rank: ${rank}`);
  }
  return index;
}

export function compareRank(a: Rank, b: Rank): number {
  return getRankValue(a) - getRankValue(b);
}

export function isRankBetween(
  rank: Rank,
  minRank: Rank,
  maxRank: Rank,
): boolean {
  const value = getRankValue(rank);
  return value >= getRankValue(minRank) && value <= getRankValue(maxRank);
}

export function isValidRank(value: string): value is Rank {
  return RANK_ORDER.includes(value as Rank);
}

export function assertValidRankRange(minRank: Rank, maxRank: Rank): void {
  if (compareRank(minRank, maxRank) > 0) {
    throw new Error('minRank must be less than or equal to maxRank');
  }
}
