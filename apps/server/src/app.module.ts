import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { LoggerModule } from 'nestjs-pino';
import { RATE_LIMITS } from '@ting/shared';
import { validateEnv } from './config/env.validation';
import { CommonModule } from './common/common.module';
import { FirebaseModule } from './firebase/firebase.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProfilesModule } from './profiles/profiles.module';
import { FollowsModule } from './follows/follows.module';
import { BlocksModule } from './blocks/blocks.module';
import { PostsModule } from './posts/posts.module';
import { CommentsModule } from './comments/comments.module';
import { FeedModule } from './feed/feed.module';
import { MeetupsModule } from './meetups/meetups.module';
import { MarketplaceModule } from './marketplace/marketplace.module';
import { ChatModule } from './chat/chat.module';
import { NotificationsModule } from './notifications/notifications.module';
import { DeviceTokensModule } from './device-tokens/device-tokens.module';
import { SearchModule } from './search/search.module';
import { ReportsModule } from './reports/reports.module';
import { ModerationModule } from './moderation/moderation.module';
import { AdminModule } from './admin/admin.module';
import { UploadsModule } from './uploads/uploads.module';
import { HealthModule } from './health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validate: validateEnv,
    }),
    LoggerModule.forRoot({
      pinoHttp: {
        level: process.env.LOG_LEVEL ?? 'info',
        redact: ['req.headers.authorization', 'req.body.token'],
        transport:
          process.env.NODE_ENV !== 'production'
            ? { target: 'pino-pretty', options: { colorize: true } }
            : undefined,
        autoLogging: true,
        customProps: (req) => ({
          requestId: req.headers['x-request-id'],
        }),
      },
    }),
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000,
        limit: RATE_LIMITS.GENERAL_PER_MINUTE,
      },
    ]),
    CommonModule,
    FirebaseModule,
    AuthModule,
    UsersModule,
    ProfilesModule,
    FollowsModule,
    BlocksModule,
    PostsModule,
    CommentsModule,
    FeedModule,
    MeetupsModule,
    MarketplaceModule,
    ChatModule,
    NotificationsModule,
    DeviceTokensModule,
    SearchModule,
    ReportsModule,
    ModerationModule,
    AdminModule,
    UploadsModule,
    HealthModule,
  ],
})
export class AppModule {}
