"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeUsername = normalizeUsername;
exports.validateUsername = validateUsername;
const constants_1 = require("./constants");
const errors_1 = require("./errors");
function normalizeUsername(username) {
    return username.trim().toLowerCase();
}
function validateUsername(username) {
    const normalized = normalizeUsername(username);
    if (normalized.length < constants_1.LIMITS.USERNAME_MIN) {
        return {
            valid: false,
            code: errors_1.ErrorCode.USERNAME_INVALID,
            message: `Username must be at least ${constants_1.LIMITS.USERNAME_MIN} characters`,
        };
    }
    if (normalized.length > constants_1.LIMITS.USERNAME_MAX) {
        return {
            valid: false,
            code: errors_1.ErrorCode.USERNAME_INVALID,
            message: `Username must be at most ${constants_1.LIMITS.USERNAME_MAX} characters`,
        };
    }
    if (/\s/.test(normalized)) {
        return {
            valid: false,
            code: errors_1.ErrorCode.USERNAME_INVALID,
            message: 'Username cannot contain spaces',
        };
    }
    if (!constants_1.USERNAME_REGEX.test(normalized)) {
        return {
            valid: false,
            code: errors_1.ErrorCode.USERNAME_INVALID,
            message: 'Username can only contain lowercase letters, numbers, and underscores',
        };
    }
    if (constants_1.RESERVED_USERNAMES.has(normalized)) {
        return {
            valid: false,
            code: errors_1.ErrorCode.USERNAME_RESERVED,
            message: 'This username is reserved',
        };
    }
    return { valid: true, normalized };
}
//# sourceMappingURL=username.js.map