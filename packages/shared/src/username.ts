import { RESERVED_USERNAMES, USERNAME_REGEX, LIMITS } from './constants';
import { ErrorCode } from './errors';

export interface UsernameValidationResult {
  valid: boolean;
  normalized?: string;
  code?: ErrorCode;
  message?: string;
}

export function normalizeUsername(username: string): string {
  return username.trim().toLowerCase();
}

export function validateUsername(username: string): UsernameValidationResult {
  const normalized = normalizeUsername(username);

  if (normalized.length < LIMITS.USERNAME_MIN) {
    return {
      valid: false,
      code: ErrorCode.USERNAME_INVALID,
      message: `Username must be at least ${LIMITS.USERNAME_MIN} characters`,
    };
  }

  if (normalized.length > LIMITS.USERNAME_MAX) {
    return {
      valid: false,
      code: ErrorCode.USERNAME_INVALID,
      message: `Username must be at most ${LIMITS.USERNAME_MAX} characters`,
    };
  }

  if (/\s/.test(normalized)) {
    return {
      valid: false,
      code: ErrorCode.USERNAME_INVALID,
      message: 'Username cannot contain spaces',
    };
  }

  if (!USERNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      code: ErrorCode.USERNAME_INVALID,
      message: 'Username can only contain lowercase letters, numbers, and underscores',
    };
  }

  if (RESERVED_USERNAMES.has(normalized)) {
    return {
      valid: false,
      code: ErrorCode.USERNAME_RESERVED,
      message: 'This username is reserved',
    };
  }

  return { valid: true, normalized };
}
