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
import { MeetupStatus, RATE_LIMITS } from '@ting/shared';
import { MeetupsService } from './meetups.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { CreateMeetupDto, UpdateMeetupDto } from './dto/meetup.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';
import { IsOptional, IsString, IsBoolean } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

class MeetupListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  area?: string;

  @ApiPropertyOptional({ enum: MeetupStatus })
  @IsOptional()
  @IsString()
  status?: MeetupStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  missingPlayers?: boolean;
}

@ApiTags('meetups')
@ApiBearerAuth()
@Controller('meetups')
export class MeetupsController {
  constructor(private readonly meetupsService: MeetupsService) {}

  @Post()
  @Throttle({ default: { limit: RATE_LIMITS.CREATE_MEETUP_PER_HOUR, ttl: 3600000 } })
  @ApiOperation({ summary: 'Create meetup' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateMeetupDto) {
    return this.meetupsService.create(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List meetups' })
  list(@Query() query: MeetupListQueryDto) {
    return this.meetupsService.list(
      {
        area: query.area,
        status: query.status,
        missingPlayers: query.missingPlayers,
      },
      query.cursor,
      query.limit,
    );
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Nearby meetups' })
  nearby(@CurrentUser() user: AuthUser, @Query() query: PaginationQueryDto) {
    return this.meetupsService.list(
      { area: user.area, status: MeetupStatus.OPEN },
      query.cursor,
      query.limit,
    );
  }

  @Get('tonight')
  @ApiOperation({ summary: 'Tonight meetups' })
  tonight(@Query() query: PaginationQueryDto) {
    const now = new Date();
    const end = new Date(now);
    end.setHours(23, 59, 59, 999);
    return this.meetupsService.list(
      {
        minStartTime: now.toISOString(),
        maxStartTime: end.toISOString(),
        status: MeetupStatus.OPEN,
      },
      query.cursor,
      query.limit,
    );
  }

  @Get('today')
  @ApiOperation({ summary: 'Today meetups' })
  today(@Query() query: PaginationQueryDto) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return this.meetupsService.list(
      {
        minStartTime: start.toISOString(),
        maxStartTime: end.toISOString(),
      },
      query.cursor,
      query.limit,
    );
  }

  @Get('upcoming')
  @ApiOperation({ summary: 'Upcoming meetups' })
  upcoming(@Query() query: PaginationQueryDto) {
    return this.meetupsService.list(
      { minStartTime: new Date().toISOString(), status: MeetupStatus.OPEN },
      query.cursor,
      query.limit,
    );
  }

  @Get('missing-players')
  @ApiOperation({ summary: 'Meetups missing players' })
  missingPlayers(@Query() query: PaginationQueryDto) {
    return this.meetupsService.list(
      { missingPlayers: true, status: MeetupStatus.OPEN },
      query.cursor,
      query.limit,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get meetup by ID' })
  get(@Param('id') id: string) {
    return this.meetupsService.findById(id);
  }

  @Get(':id/members')
  @ApiOperation({ summary: 'Get meetup members' })
  members(@Param('id') id: string) {
    return this.meetupsService.getMembers(id);
  }

  @Post(':id/join')
  @Throttle({ default: { limit: RATE_LIMITS.JOIN_LEAVE_PER_MINUTE, ttl: 60000 } })
  @ApiOperation({ summary: 'Join meetup' })
  join(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.meetupsService.join(user, id);
  }

  @Post(':id/leave')
  @Throttle({ default: { limit: RATE_LIMITS.JOIN_LEAVE_PER_MINUTE, ttl: 60000 } })
  @ApiOperation({ summary: 'Leave meetup' })
  leave(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.meetupsService.leave(user, id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'Cancel meetup (host only)' })
  cancel(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.meetupsService.cancel(user, id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update meetup' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateMeetupDto,
  ) {
    return this.meetupsService.update(user, id, dto);
  }
}
