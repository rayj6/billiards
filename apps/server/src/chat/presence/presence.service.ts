import { Injectable } from '@nestjs/common';
import { PresenceEntry, PresenceStore } from './presence-store.interface';
import { InMemoryPresenceStore } from './in-memory-presence.store';
import { UsersService } from '../../users/users.service';

export const PRESENCE_STORE = 'PRESENCE_STORE';

@Injectable()
export class PresenceService {
  constructor(
    private readonly store: InMemoryPresenceStore,
    private readonly usersService: UsersService,
  ) {}

  connect(socketId: string, userId: string): PresenceEntry {
    const entry: PresenceEntry = {
      socketId,
      userId,
      connectedAt: new Date().toISOString(),
      lastHeartbeatAt: new Date().toISOString(),
    };
    this.store.setPresence(entry);
    return entry;
  }

  disconnect(socketId: string): void {
    const entry = this.store.removeBySocket(socketId);
    if (entry) {
      void this.usersService.updateLastActive(entry.userId);
    }
  }

  heartbeat(socketId: string): PresenceEntry | undefined {
    return this.store.heartbeat(socketId);
  }

  isOnline(userId: string): boolean {
    return this.store.getByUserId(userId).length > 0;
  }

  getStore(): PresenceStore {
    return this.store;
  }
}
