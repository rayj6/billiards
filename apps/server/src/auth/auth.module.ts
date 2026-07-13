import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [UsersModule],
  controllers: [AuthController],
  providers: [
    AuthService,
    FirebaseAuthGuard,
    { provide: APP_GUARD, useClass: FirebaseAuthGuard },
  ],
  exports: [AuthService, FirebaseAuthGuard],
})
export class AuthModule {}
