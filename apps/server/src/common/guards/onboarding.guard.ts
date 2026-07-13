import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { SKIP_ONBOARDING_KEY } from '../decorators/auth.decorators';
import { ErrorCode } from '@ting/shared';
import { AppException } from '../exceptions/app.exception';

@Injectable()
export class OnboardingGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_ONBOARDING_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skip) return true;

    const request = context.switchToHttp().getRequest();
    if (request.user?.onboardingRequired) {
      throw new AppException(
        403,
        ErrorCode.ONBOARDING_REQUIRED,
        'Please complete onboarding first',
      );
    }
    return true;
  }
}
