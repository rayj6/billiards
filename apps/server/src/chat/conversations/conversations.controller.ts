import { Controller, Get, Param, Post, Body, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ConversationsService } from './conversations.service';
import { CurrentUser } from '../../common/decorators';
import { AuthUser } from '../../auth/interfaces/auth-user.interface';
import {
  CreateDirectConversationDto,
  CreateGroupConversationDto,
} from './dto/conversation.dto';
import { PaginationQueryDto } from '../../common/dto/pagination-query.dto';

@ApiTags('conversations')
@ApiBearerAuth()
@Controller('conversations')
export class ConversationsController {
  constructor(private readonly conversationsService: ConversationsService) {}

  @Get()
  @ApiOperation({ summary: 'List user conversations' })
  list(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.conversationsService.listForUser(
      user.id,
      query.cursor,
      query.limit,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get conversation' })
  get(@Param('id') id: string) {
    return this.conversationsService.findById(id);
  }

  @Post('direct')
  @ApiOperation({ summary: 'Create or get direct conversation' })
  direct(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateDirectConversationDto,
  ) {
    return this.conversationsService.createDirect(user.id, dto.userId);
  }

  @Post('group')
  @ApiOperation({ summary: 'Create group conversation' })
  group(
    @CurrentUser() user: AuthUser,
    @Body() dto: CreateGroupConversationDto,
  ) {
    return this.conversationsService.createGroup(
      user.id,
      dto.title,
      dto.memberIds,
      dto.avatarUrl,
    );
  }
}
