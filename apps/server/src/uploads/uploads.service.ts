import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ErrorCode, LIMITS } from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { badRequest } from '../common/api.exception';
import { RequestUploadDto, UploadPurpose } from './dto/upload.dto';
import { EnvConfig } from '../config/env.validation';
import { v4 as uuidv4 } from 'uuid';

const MIME_LIMITS: Record<string, number> = {
  'image/jpeg': LIMITS.MAX_IMAGE_SIZE_MB,
  'image/png': LIMITS.MAX_IMAGE_SIZE_MB,
  'image/webp': LIMITS.MAX_IMAGE_SIZE_MB,
  'image/gif': LIMITS.MAX_IMAGE_SIZE_MB,
  'video/mp4': LIMITS.MAX_VIDEO_SIZE_MB,
  'video/quicktime': LIMITS.MAX_VIDEO_SIZE_MB,
  'audio/mpeg': LIMITS.MAX_VOICE_SIZE_MB,
  'audio/mp4': LIMITS.MAX_VOICE_SIZE_MB,
  'application/pdf': LIMITS.MAX_FILE_SIZE_MB,
};

@Injectable()
export class UploadsService {
  constructor(
    private readonly firebase: FirebaseService,
    private readonly config: ConfigService<EnvConfig, true>,
  ) {}

  async getSignedUploadUrl(userId: string, dto: RequestUploadDto) {
    const maxMb = MIME_LIMITS[dto.contentType];
    if (!maxMb) {
      throw badRequest(ErrorCode.INVALID_MEDIA, 'Unsupported content type');
    }

    const path = this.buildPath(userId, dto);
    const bucket = this.firebase.storage.bucket();
    const file = bucket.file(path);

    const [url] = await file.getSignedUrl({
      version: 'v4',
      action: 'write',
      expires: Date.now() + 15 * 60 * 1000,
      contentType: dto.contentType,
    });

    const publicUrl = `https://storage.googleapis.com/${this.config.get('FIREBASE_STORAGE_BUCKET', { infer: true })}/${path}`;

    return {
      uploadUrl: url,
      publicUrl,
      path,
      maxSizeBytes: maxMb * 1024 * 1024,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    };
  }

  private buildPath(userId: string, dto: RequestUploadDto): string {
    const ext = dto.fileName.split('.').pop() ?? 'bin';
    const id = uuidv4();

    switch (dto.purpose) {
      case UploadPurpose.AVATAR:
        return `users/${userId}/avatars/${id}.${ext}`;
      case UploadPurpose.COVER:
        return `users/${userId}/covers/${id}.${ext}`;
      case UploadPurpose.POST:
        return `posts/${dto.entityId ?? 'draft'}/${id}.${ext}`;
      case UploadPurpose.MARKETPLACE:
        return `marketplace/${dto.entityId ?? 'draft'}/${id}.${ext}`;
      case UploadPurpose.CHAT:
        return `conversations/${dto.entityId ?? 'draft'}/${id}.${ext}`;
      default:
        return `uploads/${userId}/${id}.${ext}`;
    }
  }
}
