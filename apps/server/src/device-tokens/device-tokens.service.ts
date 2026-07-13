import { Injectable } from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { nowIso } from '../common/utils';

@Injectable()
export class DeviceTokensService {
  constructor(private readonly firebase: FirebaseService) {}

  async register(
    userId: string,
    token: string,
    platform: string,
  ): Promise<void> {
    const tokenId = `${userId}_${token.slice(0, 32)}`;
    await this.firebase.doc(COLLECTIONS.DEVICE_TOKENS, tokenId).set({
      userId,
      token,
      platform,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    });
  }

  async remove(userId: string, token: string): Promise<void> {
    const tokenId = `${userId}_${token.slice(0, 32)}`;
    await this.firebase.doc(COLLECTIONS.DEVICE_TOKENS, tokenId).delete();
  }

  async getTokensForUser(userId: string): Promise<string[]> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.DEVICE_TOKENS)
      .where('userId', '==', userId)
      .get();
    return snapshot.docs.map((d) => d.data().token as string);
  }
}
