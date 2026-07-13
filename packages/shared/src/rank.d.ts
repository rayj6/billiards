import { Rank } from './enums';
export declare function getRankValue(rank: Rank): number;
export declare function compareRank(a: Rank, b: Rank): number;
export declare function isRankBetween(rank: Rank, minRank: Rank, maxRank: Rank): boolean;
export declare function isValidRank(value: string): value is Rank;
export declare function assertValidRankRange(minRank: Rank, maxRank: Rank): void;
//# sourceMappingURL=rank.d.ts.map