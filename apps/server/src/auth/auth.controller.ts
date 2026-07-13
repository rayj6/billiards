import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';
import { CurrentUser, Public, SkipOnboarding } from '../common/decorators';
import { AuthUser } from './interfaces/auth-user.interface';
import { Request } from 'express';
import { Req } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { unauthorized } from '../common/api.exception';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly firebase: FirebaseService,
  ) {}

  @Get('me')
  @UseGuards(FirebaseAuthGuard)
  @SkipOnboarding()
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current authenticated user' })
  async me(@CurrentUser() user: AuthUser) {
    return this.authService.getMe(user);
  }

  @Post('sync')
  @Public()
  @ApiOperation({ summary: 'Sync Firebase user to Firestore' })
  async sync(@Req() req: Request) {
    const authHeader = req.headers.authorization;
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

    const email = decoded.email ?? '';
    return this.authService.sync(decoded.uid, email);
  }
}
