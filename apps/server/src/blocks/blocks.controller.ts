import { Controller, Delete, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BlocksService } from './blocks.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@ApiTags('blocks')
@ApiBearerAuth()
@Controller('blocks')
export class BlocksController {
  constructor(private readonly blocksService: BlocksService) {}

  @Post(':userId')
  @ApiOperation({ summary: 'Block a user' })
  block(@CurrentUser() user: AuthUser, @Param('userId') userId: string) {
    return this.blocksService.block(user.id, userId);
  }

  @Delete(':userId')
  @ApiOperation({ summary: 'Unblock a user' })
  unblock(@CurrentUser() user: AuthUser, @Param('userId') userId: string) {
    return this.blocksService.unblock(user.id, userId);
  }
}
