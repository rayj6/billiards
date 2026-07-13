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
import { MarketplaceService } from './marketplace.service';
import { CurrentUser } from '../common/decorators';
import { AuthUser } from '../auth/interfaces/auth-user.interface';
import { CreateListingDto, UpdateListingDto } from './dto/marketplace.dto';
import { PaginationQueryDto } from '../common/dto/pagination-query.dto';

@ApiTags('marketplace')
@ApiBearerAuth()
@Controller('marketplace')
export class MarketplaceController {
  constructor(private readonly marketplaceService: MarketplaceService) {}

  @Post()
  @Throttle({ default: { limit: RATE_LIMITS.CREATE_LISTING_PER_DAY, ttl: 86400000 } })
  @ApiOperation({ summary: 'Create marketplace listing' })
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateListingDto) {
    return this.marketplaceService.create(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List marketplace listings' })
  list(@Query() query: PaginationQueryDto) {
    return this.marketplaceService.list({}, query.cursor, query.limit);
  }

  @Get('seller/:sellerId')
  @ApiOperation({ summary: 'Listings by seller' })
  bySeller(@Param('sellerId') sellerId: string, @Query() query: PaginationQueryDto) {
    return this.marketplaceService.list({ sellerId }, query.cursor, query.limit);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get listing by ID' })
  get(@Param('id') id: string) {
    return this.marketplaceService.findById(id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update listing' })
  update(
    @CurrentUser() user: AuthUser,
    @Param('id') id: string,
    @Body() dto: UpdateListingDto,
  ) {
    return this.marketplaceService.update(user, id, dto);
  }

  @Post(':id/sold')
  @ApiOperation({ summary: 'Mark listing as sold' })
  sold(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.marketplaceService.markSold(user, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove listing' })
  remove(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.marketplaceService.remove(user, id);
  }

  @Post(':id/save')
  @ApiOperation({ summary: 'Save listing' })
  save(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.marketplaceService.save(user.id, id);
  }

  @Delete(':id/save')
  @ApiOperation({ summary: 'Unsave listing' })
  unsave(@CurrentUser() user: AuthUser, @Param('id') id: string) {
    return this.marketplaceService.unsave(user.id, id);
  }
}
