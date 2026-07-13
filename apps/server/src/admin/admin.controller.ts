import { Controller, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UserRole, ReportStatus } from '@ting/shared';
import { ModerationService } from '../moderation/moderation.service';
import { Roles, CurrentUser } from '../common/decorators';
import { RolesGuard } from '../common/guards/roles.guard';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@ApiTags('admin')
@ApiBearerAuth()
@Controller('admin')
@Roles(UserRole.MODERATOR, UserRole.ADMIN)
@UseGuards(RolesGuard)
export class AdminController {
  constructor(private readonly moderationService: ModerationService) {}

  @Post('users/:userId/suspend')
  @ApiOperation({ summary: 'Suspend user' })
  suspend(@CurrentUser() admin: AuthUser, @Param('userId') userId: string) {
    return this.moderationService.suspendUser(admin.id, userId);
  }

  @Post('users/:userId/ban')
  @Roles(UserRole.ADMIN)
  @ApiOperation({ summary: 'Ban user' })
  ban(@CurrentUser() admin: AuthUser, @Param('userId') userId: string) {
    return this.moderationService.banUser(admin.id, userId);
  }

  @Post('posts/:postId/hide')
  @ApiOperation({ summary: 'Hide post' })
  hidePost(@CurrentUser() admin: AuthUser, @Param('postId') postId: string) {
    return this.moderationService.hidePost(admin.id, postId);
  }

  @Post('posts/:postId/remove')
  @ApiOperation({ summary: 'Remove post' })
  removePost(@CurrentUser() admin: AuthUser, @Param('postId') postId: string) {
    return this.moderationService.removePost(admin.id, postId);
  }

  @Post('listings/:listingId/remove')
  @ApiOperation({ summary: 'Remove listing' })
  removeListing(@CurrentUser() admin: AuthUser, @Param('listingId') listingId: string) {
    return this.moderationService.removeListing(admin.id, listingId);
  }

  @Post('meetups/:meetupId/cancel')
  @ApiOperation({ summary: 'Cancel meetup' })
  cancelMeetup(@CurrentUser() admin: AuthUser, @Param('meetupId') meetupId: string) {
    return this.moderationService.cancelMeetup(admin.id, meetupId);
  }

  @Patch('reports/:reportId/resolve')
  @ApiOperation({ summary: 'Resolve report' })
  resolveReport(@CurrentUser() admin: AuthUser, @Param('reportId') reportId: string) {
    return this.moderationService.resolveReport(
      admin.id,
      reportId,
      ReportStatus.RESOLVED,
    );
  }
}
