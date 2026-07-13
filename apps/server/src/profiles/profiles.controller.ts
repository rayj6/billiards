import { Controller, Get, Param, Patch, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ProfilesService } from './profiles.service';
import { CurrentUser, SkipOnboarding } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { OnboardingDto, UpdateProfileDto } from './dto/profile.dto';

@ApiTags('profiles')
@ApiBearerAuth()
@Controller('profiles')
export class ProfilesController {
  constructor(private readonly profilesService: ProfilesService) {}

  @Get('me')
  @SkipOnboarding()
  @ApiOperation({ summary: 'Get own profile' })
  getMe(@CurrentUser() user: AuthUser) {
    return this.profilesService.getProfile(user.id);
  }

  @Post('onboarding')
  @SkipOnboarding()
  @ApiOperation({ summary: 'Complete onboarding' })
  onboarding(@CurrentUser() user: AuthUser, @Body() dto: OnboardingDto) {
    return this.profilesService.completeOnboarding(user, dto);
  }

  @Patch('me')
  @ApiOperation({ summary: 'Update own profile' })
  updateMe(@CurrentUser() user: AuthUser, @Body() dto: UpdateProfileDto) {
    return this.profilesService.updateProfile(user, dto);
  }

  @Get(':userId')
  @ApiOperation({ summary: 'Get user profile by ID' })
  getProfile(@Param('userId') userId: string) {
    return this.profilesService.getProfile(userId);
  }
}
