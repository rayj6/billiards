import {
  IsEnum,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { LIMITS, MessageType } from '@ting/shared';
import { PostMediaDto } from '../../../posts/dto/post.dto';

export class SendMessageDto {
  @ApiProperty()
  @IsString()
  conversationId!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  clientMessageId?: string;

  @ApiProperty({ enum: MessageType })
  @IsEnum(MessageType)
  type!: MessageType;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(LIMITS.MESSAGE_TEXT_MAX)
  text?: string;

  @ApiPropertyOptional({ type: [PostMediaDto] })
  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => PostMediaDto)
  media?: PostMediaDto[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  replyToMessageId?: string;
}

export class EditMessageDto {
  @ApiProperty()
  @IsString()
  @MaxLength(LIMITS.MESSAGE_TEXT_MAX)
  text!: string;
}

export class ReactionDto {
  @ApiProperty()
  @IsString()
  emoji!: string;
}
