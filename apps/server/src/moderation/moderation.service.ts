import { Injectable } from '@nestjs/common';
import {
  MeetupStatus,
  PostStatus,
  MarketplaceListingStatus,
  ReportStatus,
  UserStatus,
} from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { nowIso } from '../common/utils';
import { notFound } from '../common/api.exception';

@Injectable()
export class ModerationService {
  constructor(private readonly firebase: FirebaseService) {}

  async suspendUser(adminId: string, userId: string, reason?: string) {
    await this.firebase.doc(COLLECTIONS.USERS, userId).update({
      status: UserStatus.SUSPENDED,
      updatedAt: nowIso(),
    });
    await this.logAction(adminId, 'suspend_user', 'user', userId, { reason });
  }

  async banUser(adminId: string, userId: string, reason?: string) {
    await this.firebase.doc(COLLECTIONS.USERS, userId).update({
      status: UserStatus.BANNED,
      updatedAt: nowIso(),
    });
    await this.logAction(adminId, 'ban_user', 'user', userId, { reason });
  }

  async hidePost(adminId: string, postId: string) {
    await this.firebase.doc(COLLECTIONS.POSTS, postId).update({
      status: PostStatus.HIDDEN,
      updatedAt: nowIso(),
    });
    await this.logAction(adminId, 'hide_post', 'post', postId, {});
  }

  async removePost(adminId: string, postId: string) {
    await this.firebase.doc(COLLECTIONS.POSTS, postId).update({
      status: PostStatus.REMOVED,
      updatedAt: nowIso(),
    });
    await this.logAction(adminId, 'remove_post', 'post', postId, {});
  }

  async removeListing(adminId: string, listingId: string) {
    await this.firebase.doc(COLLECTIONS.MARKETPLACE_LISTINGS, listingId).update({
      status: MarketplaceListingStatus.REMOVED,
      updatedAt: nowIso(),
    });
    await this.logAction(adminId, 'remove_listing', 'marketplace', listingId, {});
  }

  async cancelMeetup(adminId: string, meetupId: string) {
    await this.firebase.doc(COLLECTIONS.MEETUPS, meetupId).update({
      status: MeetupStatus.CANCELLED,
      updatedAt: nowIso(),
    });
    await this.logAction(adminId, 'cancel_meetup', 'meetup', meetupId, {});
  }

  async resolveReport(
    adminId: string,
    reportId: string,
    status: ReportStatus,
  ) {
    const ref = this.firebase.doc(COLLECTIONS.REPORTS, reportId);
    const doc = await ref.get();
    if (!doc.exists) {
      throw notFound('Report not found');
    }

    await ref.update({
      status,
      resolvedAt: nowIso(),
      resolvedBy: adminId,
    });

    await this.logAction(adminId, 'resolve_report', 'report', reportId, {
      status,
    });
  }

  private async logAction(
    adminId: string,
    action: string,
    targetType: string,
    targetId: string,
    metadata: Record<string, unknown>,
  ) {
    await this.firebase.collection(COLLECTIONS.ADMIN_ACTIONS).add({
      adminId,
      action,
      targetType,
      targetId,
      metadata,
      createdAt: nowIso(),
    });
  }
}
