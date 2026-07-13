import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { ModerationService } from '../moderation/moderation.service';

@Module({
  controllers: [AdminController],
  providers: [ModerationService],
})
export class AdminModule {}
