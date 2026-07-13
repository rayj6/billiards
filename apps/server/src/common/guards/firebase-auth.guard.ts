import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { FirebaseService } from '../../firebase/firebase.service';
import { IS_PUBLIC_KEY } from '../decorators/auth.decorators';
import { UsersService } from '../../users/users.service';
import { ErrorCode, UserStatus } from '@ting/shared';
import { AppException } from '../exceptions/app.exception';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly usersService: UsersService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization as string | undefined;

    if (!authHeader?.startsWith('Bearer ')) {
      throw new UnauthorizedException({
        code: ErrorCode.UNAUTHORIZED,
        message: 'Missing bearer token',
      });
    }

    const token = authHeader.slice(7);
    try {
      const decoded = await this.firebase.auth.verifyIdToken(token);
      const user = await this.usersService.findByFirebaseUid(decoded.uid);

      if (!user) {
        request.user = {
          uid: decoded.uid,
          email: decoded.email,
          userId: '',
          role: 'user' as const,
          onboardingRequired: true,
        };
        return true;
      }

      if (user.status === UserStatus.BANNED) {
        throw new AppException(403, ErrorCode.USER_BANNED, 'User is banned');
      }
      if (user.status === UserStatus.SUSPENDED) {
        throw new AppException(403, ErrorCode.USER_SUSPENDED, 'User is suspended');
      }

      request.user = {
        uid: decoded.uid,
        email: decoded.email,
        userId: user.id,
        role: user.role,
        onboardingRequired: user.onboardingRequired,
      };
      return true;
    } catch (error) {
      if (error instanceof AppException) throw error;
      throw new UnauthorizedException({
        code: ErrorCode.UNAUTHORIZED,
        message: 'Invalid token',
      });
    }
  }
}
