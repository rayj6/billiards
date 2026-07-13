import { Controller, Delete, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FollowsService } from './follows.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@ApiTags('follows')
@ApiBearerAuth()
@Controller('follows')
export class FollowsController {
  constructor(private readonly followsService: FollowsService) {}

  @Post(':userId')
  @ApiOperation({ summary: 'Follow a user' })
  follow(@CurrentUser() user: AuthUser, @Param('userId') userId: string) {
    return this.followsService.follow(user.id, userId);
  }

  @Delete(':userId')
  @ApiOperation({ summary: 'Unfollow a user' })
  unfollow(@CurrentUser() user: AuthUser, @Param('userId') userId: string) {
    return this.followsService.unfollow(user.id, userId);
  }

  @Get('followers/:userId')
  @ApiOperation({ summary: 'Get followers' })
  followers(@Param('userId') userId: string, @Query() query: PaginationQueryDto) {
    return this.followsService.getFollowers(userId, query.cursor, query.limit);
  }

  @Get('following/:userId')
  @ApiOperation({ summary: 'Get following' })
  following(@Param('userId') userId: string, @Query() query: PaginationQueryDto) {
    return this.followsService.getFollowing(userId, query.cursor, query.limit);
  }
}
