import { Injectable } from '@nestjs/common';
import {
  ErrorCode,
  User,
  validateUsername,
} from '@ting/shared';
import { buildSearchPrefixes } from '../common/utils';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, nowIso } from '../common/utils';
import { conflict, notFound, badRequest } from '../common/api.exception';
import { OnboardingDto, UpdateProfileDto } from './dto/profile.dto';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@Injectable()
export class ProfilesService {
  constructor(private readonly firebase: FirebaseService) {}

  async getProfile(userId: string): Promise<User> {
    const doc = await this.firebase.doc(COLLECTIONS.USERS, userId).get();
    if (!doc.exists) {
      throw notFound('User not found');
    }
    return docToData<User>(doc.id, doc.data());
  }

  async completeOnboarding(
    authUser: AuthUser,
    dto: OnboardingDto,
  ): Promise<User> {
    const validation = validateUsername(dto.username);
    if (!validation.valid || !validation.normalized) {
      throw badRequest(
        validation.code ?? ErrorCode.USERNAME_INVALID,
        validation.message ?? 'Invalid username',
      );
    }

    const username = validation.normalized;
    const userRef = this.firebase.doc(COLLECTIONS.USERS, authUser.id);
    const usernameRef = this.firebase.doc(COLLECTIONS.USERNAMES, username);

    const now = nowIso();

    try {
      await this.firebase.firestore.runTransaction(async (tx) => {
        const usernameDoc = await tx.get(usernameRef);
        if (usernameDoc.exists) {
          throw conflict(ErrorCode.USERNAME_TAKEN, 'Username is already taken');
        }

        const userDoc = await tx.get(userRef);
        if (!userDoc.exists) {
          throw notFound('User not found');
        }

        tx.set(usernameRef, {
          userId: authUser.id,
          username,
          createdAt: now,
        });

        tx.update(userRef, {
          username,
          displayName: dto.displayName.trim(),
          avatarUrl: dto.avatarUrl ?? null,
          area: dto.area,
          rank: dto.rank,
          latitude: dto.latitude ?? null,
          longitude: dto.longitude ?? null,
          onboardingRequired: false,
          searchPrefixes: buildSearchPrefixes(dto.displayName),
          updatedAt: now,
        });
      });
    } catch (error) {
      if (error instanceof Error && 'code' in (error as object)) {
        throw error;
      }
      if (
        error instanceof Error &&
        error.message.includes('Username is already taken')
      ) {
        throw conflict(ErrorCode.USERNAME_TAKEN, 'Username is already taken');
      }
      throw error;
    }

    return this.getProfile(authUser.id);
  }

  async updateProfile(
    authUser: AuthUser,
    dto: UpdateProfileDto,
  ): Promise<User> {
    const updates: Record<string, unknown> = {
      updatedAt: nowIso(),
    };

    if (dto.displayName !== undefined) {
      updates.displayName = dto.displayName.trim();
      updates.searchPrefixes = buildSearchPrefixes(dto.displayName);
    }
    if (dto.bio !== undefined) updates.bio = dto.bio;
    if (dto.area !== undefined) updates.area = dto.area;
    if (dto.rank !== undefined) updates.rank = dto.rank;
    if (dto.avatarUrl !== undefined) updates.avatarUrl = dto.avatarUrl;
    if (dto.coverUrl !== undefined) updates.coverUrl = dto.coverUrl;
    if (dto.latitude !== undefined) updates.latitude = dto.latitude;
    if (dto.longitude !== undefined) updates.longitude = dto.longitude;

    await this.firebase.doc(COLLECTIONS.USERS, authUser.id).update(updates);
    return this.getProfile(authUser.id);
  }
}
