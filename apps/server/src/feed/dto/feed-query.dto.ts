import { IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { FeedType } from '@ting/shared';

export class FeedQueryDto {
  @ApiProperty({ enum: FeedType })
  @IsEnum(FeedType)
  type!: FeedType;

  cursor?: string;
  limit?: number;
}
