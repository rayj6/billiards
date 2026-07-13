import { Controller, Get, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FeedService } from './feed.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { FeedType } from '@ting/shared';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class FeedQueryDto {
  @ApiProperty({ enum: FeedType })
  @IsEnum(FeedType)
  type!: FeedType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cursor?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  limit?: number;
}

@ApiTags('feed')
@ApiBearerAuth()
@Controller('feed')
export class FeedController {
  constructor(private readonly feedService: FeedService) {}

  @Get()
  @ApiOperation({ summary: 'Get feed (for_you, following, nearby)' })
  getFeed(@CurrentUser() user: AuthUser, @Query() query: FeedQueryDto) {
    return this.feedService.getFeed(user, query.type, query.cursor, query.limit);
  }
}
