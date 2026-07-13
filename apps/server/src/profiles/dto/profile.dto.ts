import {
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Rank, LIMITS } from '@ting/shared';

export class OnboardingDto {
  @ApiProperty()
  @IsString()
  @MinLength(LIMITS.USERNAME_MIN)
  @MaxLength(LIMITS.USERNAME_MAX)
  username!: string;

  @ApiProperty()
  @IsString()
  @MinLength(LIMITS.DISPLAY_NAME_MIN)
  @MaxLength(LIMITS.DISPLAY_NAME_MAX)
  displayName!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiProperty()
  @IsString()
  area!: string;

  @ApiProperty({ enum: Rank })
  @IsEnum(Rank)
  rank!: Rank;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;
}

export class UpdateProfileDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MinLength(LIMITS.DISPLAY_NAME_MIN)
  @MaxLength(LIMITS.DISPLAY_NAME_MAX)
  displayName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LIMITS.BIO_MAX)
  bio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  area?: string;

  @ApiPropertyOptional({ enum: Rank })
  @IsOptional()
  @IsEnum(Rank)
  rank?: Rank;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  avatarUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  coverUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  latitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  longitude?: number;
}
