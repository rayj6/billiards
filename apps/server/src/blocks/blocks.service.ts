import { Injectable } from '@nestjs/common';
import { ErrorCode } from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { nowIso } from '../common/utils';
import { badRequest } from '../common/api.exception';

@Injectable()
export class BlocksService {
  constructor(private readonly firebase: FirebaseService) {}

  private blockId(blockerId: string, blockedId: string): string {
    return `${blockerId}_${blockedId}`;
  }

  async block(blockerId: string, blockedId: string): Promise<void> {
    if (blockerId === blockedId) {
      throw badRequest(ErrorCode.VALIDATION_ERROR, 'Cannot block yourself');
    }

    await this.firebase
      .doc(COLLECTIONS.BLOCKS, this.blockId(blockerId, blockedId))
      .set({
        blockerId,
        blockedId,
        createdAt: nowIso(),
      });
  }

  async unblock(blockerId: string, blockedId: string): Promise<void> {
    await this.firebase
      .doc(COLLECTIONS.BLOCKS, this.blockId(blockerId, blockedId))
      .delete();
  }

  async isBlocked(userA: string, userB: string): Promise<boolean> {
    const [aBlocksB, bBlocksA] = await Promise.all([
      this.firebase
        .doc(COLLECTIONS.BLOCKS, this.blockId(userA, userB))
        .get(),
      this.firebase
        .doc(COLLECTIONS.BLOCKS, this.blockId(userB, userA))
        .get(),
    ]);
    return aBlocksB.exists || bBlocksA.exists;
  }

  async assertUsersCanInteract(userA: string, userB: string): Promise<void> {
    if (userA === userB) {
      return;
    }

    const blocked = await this.isBlocked(userA, userB);
    if (blocked) {
      throw badRequest(ErrorCode.USER_BLOCKED, 'Interaction blocked');
    }
  }

  async getBlockedUserIds(userId: string): Promise<Set<string>> {
    const [blockedByMe, blockedMe] = await Promise.all([
      this.firebase
        .collection(COLLECTIONS.BLOCKS)
        .where('blockerId', '==', userId)
        .get(),
      this.firebase
        .collection(COLLECTIONS.BLOCKS)
        .where('blockedId', '==', userId)
        .get(),
    ]);

    const ids = new Set<string>();
    blockedByMe.docs.forEach((d) => ids.add(d.data().blockedId as string));
    blockedMe.docs.forEach((d) => ids.add(d.data().blockerId as string));
    return ids;
  }
}
