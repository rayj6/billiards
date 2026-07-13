import { ErrorCode } from './errors';
export interface UsernameValidationResult {
    valid: boolean;
    normalized?: string;
    code?: ErrorCode;
    message?: string;
}
export declare function normalizeUsername(username: string): string;
export declare function validateUsername(username: string): UsernameValidationResult;
//# sourceMappingURL=username.d.ts.map