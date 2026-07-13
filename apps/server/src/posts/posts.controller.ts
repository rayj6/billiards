import {
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Body,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { RATE_LIMITS } from '@ting/shared';
import { PostsService } from './posts.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { CreatePostDto, UpdatePostDto } from './dto/post.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@ApiTags('posts')
@ApiBearerAuth()
@Controller('posts')
export class PostsController {
  constructor(private readonly postsService: PostsService) {}

  @Post()
  @Throttle({ default: { limit: RATE_LIMITS.CREATE_POST_PER_HOUR, ttl: 3600000 } })
  @ApiOperation({ summary: 'Create a post' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreatePostDto) {
    return this.postsService.create(user, dto);
  }

  @Get('by-user/:userId')
  @ApiOperation({ summary: 'Get posts by user' })
  userPosts(@Param('userId') userId: string, @Query() query: PaginationQueryDto) {
    return this.postsService.getUserPosts(userId, query.cursor, query.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get post by ID' })
  get(@Param('id') id: string) {
    return this.postsService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update post' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdatePostDto,
  ) {
    return this.postsService.update(user, id, dto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete post' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.delete(user, id);
  }

  @Post(':id/like')
  @ApiOperation({ summary: 'Like a post' })
  like(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.like(user.id, id);
  }

  @Delete(':id/like')
  @ApiOperation({ summary: 'Unlike a post' })
  unlike(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.unlike(user.id, id);
  }

  @Post(':id/save')
  @ApiOperation({ summary: 'Save a post' })
  save(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.save(user.id, id);
  }

  @Delete(':id/save')
  @ApiOperation({ summary: 'Unsave a post' })
  unsave(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.unsave(user.id, id);
  }

  @Post(':id/share')
  @ApiOperation({ summary: 'Share a post' })
  share(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.postsService.share(user.id, id);
  }
}
