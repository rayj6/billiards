import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { UserRole } from '@ting/shared';

export interface AuthUser {
  uid: string;
  email?: string;
  userId: string;
  role: UserRole;
  onboardingRequired: boolean;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);

export const ROLES_KEY = 'roles';
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

export const SKIP_ONBOARDING_KEY = 'skipOnboarding';
export const SkipOnboarding = () => SetMetadata(SKIP_ONBOARDING_KEY, true);
