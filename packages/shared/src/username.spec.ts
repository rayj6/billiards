import { validateUsername, normalizeUsername } from '../src/username';
import { ErrorCode } from '../src/errors';

describe('username', () => {
  it('normalizes to lowercase', () => {
    expect(normalizeUsername('  TestUser  ')).toBe('testuser');
  });

  it('rejects reserved usernames', () => {
    const result = validateUsername('admin');
    expect(result.valid).toBe(false);
    expect(result.code).toBe(ErrorCode.USERNAME_RESERVED);
  });

  it('accepts valid username', () => {
    const result = validateUsername('player_01');
    expect(result.valid).toBe(true);
    expect(result.normalized).toBe('player_01');
  });
});
