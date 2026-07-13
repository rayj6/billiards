import {
  CanActivate,
  ExecutionContext,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ErrorCode, UserStatus } from '@ting/shared';
import { FirebaseService } from '../../firebase/firebase.service';
import { UsersService } from '../../users/users.service';
import { unauthorized, forbidden, badRequest } from '../../common/api.exception';
import { AuthUser } from '../interfaces/auth-user.interface';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly firebase: FirebaseService,
    private readonly usersService: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>('isPublic', [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const authHeader = request.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw unauthorized('Missing or invalid authorization header');
    }

    const token = authHeader.slice(7);

    let decoded;
    try {
      decoded = await this.firebase.verifyIdToken(token);
    } catch {
      throw unauthorized('Invalid or expired token');
    }

    const user = await this.usersService.findByFirebaseUid(decoded.uid);

    if (!user) {
      throw unauthorized('User not registered. Call POST /auth/sync first.');
    }

    if (user.status === UserStatus.BANNED) {
      throw forbidden('Your account has been banned');
    }

    if (user.status === UserStatus.SUSPENDED) {
      throw forbidden('Your account has been suspended');
    }

    const skipOnboarding = this.reflector.getAllAndOverride<boolean>(
      'skipOnboarding',
      [context.getHandler(), context.getClass()],
    );

    if (user.onboardingRequired && !skipOnboarding) {
      throw badRequest(
        ErrorCode.ONBOARDING_REQUIRED,
        'Please complete onboarding first',
      );
    }

    request.user = user;
    return true;
  }
}
