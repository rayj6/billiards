import { IsOptional, IsString, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LIMITS } from '@ting/shared';

export class CreateCommentDto {
  @ApiProperty()
  @IsString()
  @MaxLength(LIMITS.COMMENT_TEXT_MAX)
  text!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentCommentId?: string;
}
