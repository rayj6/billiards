import { Controller, Delete, Get, Param, Post, Body, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { CreateCommentDto } from './dto/comment.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@ApiTags('comments')
@ApiBearerAuth()
@Controller('posts/:postId/comments')
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create comment on post' })
  create(
    @CurrentUser() user: AuthUser,
    @Param('postId') postId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(user, postId, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List comments on post' })
  list(@Param('postId') postId: string, @Query() query: PaginationQueryDto) {
    return this.commentsService.getByPost(postId, query.cursor, query.limit);
  }

  @Delete(':commentId')
  @ApiOperation({ summary: 'Delete own comment' })
  remove(
    @CurrentUser() user: AuthUser,
    @Param('commentId') commentId: string,
  ) {
    return this.commentsService.delete(user, commentId);
  }
}
