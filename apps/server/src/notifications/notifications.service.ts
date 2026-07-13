import { Injectable, Logger } from '@nestjs/common';
import { Notification, NotificationType } from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, nowIso, paginatedMemoryQuery } from '../common/utils';
import { DeviceTokensService } from '../device-tokens/device-tokens.service';

export interface CreateNotificationInput {
  userId: string;
  type: NotificationType | string;
  actorId?: string;
  entityType?: string;
  entityId?: string;
  title: string;
  body: string;
}

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    private readonly firebase: FirebaseService,
    private readonly deviceTokensService: DeviceTokensService,
  ) {}

  async create(input: CreateNotificationInput): Promise<Notification | null> {
    if (input.actorId && input.actorId === input.userId) {
      return null;
    }

    const now = nowIso();
    const ref = this.firebase.collection(COLLECTIONS.NOTIFICATIONS).doc();

    const notification: Notification = {
      id: ref.id,
      userId: input.userId,
      type: input.type,
      actorId: input.actorId,
      entityType: input.entityType,
      entityId: input.entityId,
      title: input.title,
      body: input.body,
      isRead: false,
      createdAt: now,
    };

    await ref.set(notification);

    try {
      const tokens = await this.deviceTokensService.getTokensForUser(
        input.userId,
      );
      if (tokens.length > 0) {
        await this.firebase.messaging.sendEachForMulticast({
          tokens,
          notification: {
            title: input.title,
            body: input.body,
          },
          data: {
            type: input.type,
            entityId: input.entityId ?? '',
            entityType: input.entityType ?? '',
          },
        });
      }
    } catch (error) {
      this.logger.warn(`FCM send failed: ${(error as Error).message}`);
    }

    return notification;
  }

  async list(
    userId: string,
    cursor?: string,
    limit = 30,
  ) {
    return paginatedMemoryQuery<Notification>({
      firebase: this.firebase,
      collection: COLLECTIONS.NOTIFICATIONS,
      filters: [{ field: 'userId', op: '==', value: userId }],
      orderField: 'createdAt',
      orderDirection: 'desc',
      limit,
      cursor,
    });
  }

  async markRead(userId: string, notificationId: string): Promise<void> {
    const ref = this.firebase.doc(COLLECTIONS.NOTIFICATIONS, notificationId);
    const doc = await ref.get();
    if (!doc.exists || doc.data()?.userId !== userId) {
      return;
    }
    await ref.update({ isRead: true });
  }

  async markAllRead(userId: string): Promise<void> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.NOTIFICATIONS)
      .where('userId', '==', userId)
      .where('isRead', '==', false)
      .limit(100)
      .get();

    const batch = this.firebase.firestore.batch();
    snapshot.docs.forEach((d) => batch.update(d.ref, { isRead: true }));
    await batch.commit();
  }

  async unreadCount(userId: string): Promise<number> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.NOTIFICATIONS)
      .where('userId', '==', userId)
      .where('isRead', '==', false)
      .count()
      .get();
    return snapshot.data().count;
  }
}
