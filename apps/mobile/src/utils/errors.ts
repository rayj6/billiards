import { ErrorCode, type ApiErrorResponse } from '@ting/shared';

export class ApiError extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    message: string,
    public readonly path?: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const ERROR_MESSAGES: Partial<Record<ErrorCode, string>> = {
  [ErrorCode.UNAUTHORIZED]: 'Please sign in again.',
  [ErrorCode.FORBIDDEN]: 'You do not have permission to do this.',
  [ErrorCode.USER_BANNED]: 'Your account has been banned.',
  [ErrorCode.USER_SUSPENDED]: 'Your account has been suspended.',
  [ErrorCode.USERNAME_TAKEN]: 'This username is already taken.',
  [ErrorCode.USERNAME_INVALID]: 'Invalid username.',
  [ErrorCode.USERNAME_RESERVED]: 'This username is reserved.',
  [ErrorCode.RESOURCE_NOT_FOUND]: 'Not found.',
  [ErrorCode.MEETUP_FULL]: 'This meetup is full.',
  [ErrorCode.MEETUP_ALREADY_JOINED]: 'You already joined this meetup.',
  [ErrorCode.MEETUP_NOT_OPEN]: 'This meetup is not open.',
  [ErrorCode.MEETUP_CANCELLED]: 'This meetup was cancelled.',
  [ErrorCode.RANK_NOT_ALLOWED]: 'Your rank is not allowed for this meetup.',
  [ErrorCode.CANNOT_LEAVE_AS_HOST]: 'Host cannot leave. Cancel the meetup instead.',
  [ErrorCode.CONVERSATION_ACCESS_DENIED]: 'You cannot access this conversation.',
  [ErrorCode.MESSAGE_NOT_FOUND]: 'Message not found.',
  [ErrorCode.MESSAGE_EDIT_NOT_ALLOWED]: 'You cannot edit this message.',
  [ErrorCode.USER_BLOCKED]: 'Action blocked due to user block.',
  [ErrorCode.RATE_LIMITED]: 'Too many requests. Please try again later.',
  [ErrorCode.VALIDATION_ERROR]: 'Invalid input.',
  [ErrorCode.ONBOARDING_REQUIRED]: 'Please complete onboarding.',
  [ErrorCode.ALREADY_FOLLOWING]: 'Already following this user.',
  [ErrorCode.NOT_FOLLOWING]: 'You are not following this user.',
  [ErrorCode.CANNOT_FOLLOW_SELF]: 'You cannot follow yourself.',
  [ErrorCode.DUPLICATE_MESSAGE]: 'Message already sent.',
  [ErrorCode.INVALID_MEDIA]: 'Invalid media file.',
  [ErrorCode.UPLOAD_FAILED]: 'Upload failed.',
  [ErrorCode.INTERNAL_ERROR]: 'Something went wrong.',
};

export function mapErrorCode(code: ErrorCode, fallback?: string): string {
  return ERROR_MESSAGES[code] ?? fallback ?? 'An error occurred.';
}

export function parseApiError(body: unknown, status: number, path?: string): ApiError {
  if (body && typeof body === 'object' && 'code' in body) {
    const err = body as ApiErrorResponse;
    return new ApiError(
      err.statusCode ?? status,
      err.code,
      mapErrorCode(err.code, err.message),
      err.path ?? path,
    );
  }
  return new ApiError(status, ErrorCode.INTERNAL_ERROR, 'Request failed', path);
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'An unexpected error occurred';
}
