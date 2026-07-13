import { Controller, Delete, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { DeviceTokensService } from './device-tokens.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { RegisterDeviceTokenDto } from './dto/device-token.dto';

@ApiTags('device-tokens')
@ApiBearerAuth()
@Controller('device-tokens')
export class DeviceTokensController {
  constructor(private readonly deviceTokensService: DeviceTokensService) {}

  @Post()
  @ApiOperation({ summary: 'Register FCM device token' })
  register(@CurrentUser() user: AuthUser, @Body() dto: RegisterDeviceTokenDto) {
    return this.deviceTokensService.register(user.id, dto.token, dto.platform);
  }

  @Delete()
  @ApiOperation({ summary: 'Remove FCM device token' })
  remove(@CurrentUser() user: AuthUser, @Body() dto: RegisterDeviceTokenDto) {
    return this.deviceTokensService.remove(user.id, dto.token);
  }
}
