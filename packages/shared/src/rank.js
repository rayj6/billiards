"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getRankValue = getRankValue;
exports.compareRank = compareRank;
exports.isRankBetween = isRankBetween;
exports.isValidRank = isValidRank;
exports.assertValidRankRange = assertValidRankRange;
const enums_1 = require("./enums");
function getRankValue(rank) {
    const index = enums_1.RANK_ORDER.indexOf(rank);
    if (index === -1) {
        throw new Error(`Invalid rank: ${rank}`);
    }
    return index;
}
function compareRank(a, b) {
    return getRankValue(a) - getRankValue(b);
}
function isRankBetween(rank, minRank, maxRank) {
    const value = getRankValue(rank);
    return value >= getRankValue(minRank) && value <= getRankValue(maxRank);
}
function isValidRank(value) {
    return enums_1.RANK_ORDER.includes(value);
}
function assertValidRankRange(minRank, maxRank) {
    if (compareRank(minRank, maxRank) > 0) {
        throw new Error('minRank must be less than or equal to maxRank');
    }
}
//# sourceMappingURL=rank.js.map