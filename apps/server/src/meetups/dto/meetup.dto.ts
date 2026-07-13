import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Rank, LIMITS } from '@ting/shared';

export class CreateMeetupDto {
  @ApiProperty()
  @IsString()
  @MinLength(LIMITS.MEETUP_TITLE_MIN)
  @MaxLength(LIMITS.MEETUP_TITLE_MAX)
  title!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LIMITS.MEETUP_DESCRIPTION_MAX)
  description?: string;

  @ApiProperty()
  @IsString()
  startTime!: string;

  @ApiProperty()
  @IsString()
  address!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;

  @ApiProperty()
  @IsInt()
  @Min(2)
  @Max(20)
  requiredPlayers!: number;

  @ApiProperty({ enum: Rank })
  @IsEnum(Rank)
  minRank!: Rank;

  @ApiProperty({ enum: Rank })
  @IsEnum(Rank)
  maxRank!: Rank;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  area?: string;
}

export class UpdateMeetupDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(LIMITS.MEETUP_TITLE_MIN)
  @MaxLength(LIMITS.MEETUP_TITLE_MAX)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LIMITS.MEETUP_DESCRIPTION_MAX)
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startTime?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  address?: string;
}
