import { HttpException, HttpStatus } from '@nestjs/common';
import { ErrorCode } from '@ting/shared';

export class ApiException extends HttpException {
  constructor(
    public readonly code: ErrorCode,
    message: string,
    statusCode: HttpStatus = HttpStatus.BAD_REQUEST,
  ) {
    super(message, statusCode);
  }
}

export function notFound(message = 'Resource not found'): ApiException {
  return new ApiException(
    ErrorCode.RESOURCE_NOT_FOUND,
    message,
    HttpStatus.NOT_FOUND,
  );
}

export function forbidden(message = 'Forbidden'): ApiException {
  return new ApiException(ErrorCode.FORBIDDEN, message, HttpStatus.FORBIDDEN);
}

export function unauthorized(message = 'Unauthorized'): ApiException {
  return new ApiException(
    ErrorCode.UNAUTHORIZED,
    message,
    HttpStatus.UNAUTHORIZED,
  );
}

export function conflict(code: ErrorCode, message: string): ApiException {
  return new ApiException(code, message, HttpStatus.CONFLICT);
}

export function badRequest(code: ErrorCode, message: string): ApiException {
  return new ApiException(code, message, HttpStatus.BAD_REQUEST);
}

export function rateLimited(message = 'Rate limit exceeded'): ApiException {
  return new ApiException(
    ErrorCode.RATE_LIMITED,
    message,
    HttpStatus.TOO_MANY_REQUESTS,
  );
}
