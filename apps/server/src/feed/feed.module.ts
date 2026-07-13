import { Module } from '@nestjs/common';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';
import { FollowsModule } from '../follows/follows.module';
import { BlocksModule } from '../blocks/blocks.module';

@Module({
  imports: [FollowsModule, BlocksModule],
  controllers: [FeedController],
  providers: [FeedService],
})
export class FeedModule {}
