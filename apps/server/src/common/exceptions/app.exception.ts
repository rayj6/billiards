import { ErrorCode } from '@ting/shared';

export class AppException extends Error {
  constructor(
    public readonly statusCode: number,
    public readonly code: ErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'AppException';
  }
}

export function notFound(message = 'Resource not found'): AppException {
  return new AppException(404, ErrorCode.RESOURCE_NOT_FOUND, message);
}

export function forbidden(message = 'Forbidden', code = ErrorCode.FORBIDDEN): AppException {
  return new AppException(403, code, message);
}

export function unauthorized(message = 'Unauthorized'): AppException {
  return new AppException(401, ErrorCode.UNAUTHORIZED, message);
}

export function conflict(code: ErrorCode, message: string): AppException {
  return new AppException(409, code, message);
}

export function badRequest(code: ErrorCode, message: string): AppException {
  return new AppException(400, code, message);
}
