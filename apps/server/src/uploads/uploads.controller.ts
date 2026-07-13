import { Controller, Post, Body } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { UploadsService } from './uploads.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { RequestUploadDto } from './dto/upload.dto';

@ApiTags('uploads')
@ApiBearerAuth()
@Controller('uploads')
export class UploadsController {
  constructor(private readonly uploadsService: UploadsService) {}

  @Post('signed-url')
  @ApiOperation({ summary: 'Get signed upload URL' })
  signedUrl(@CurrentUser() user: AuthUser, @Body() dto: RequestUploadDto) {
    return this.uploadsService.getSignedUploadUrl(user.id, dto);
  }
}
