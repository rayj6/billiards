import { Injectable } from '@nestjs/common';
import { PresenceEntry, PresenceStore } from './presence-store.interface';
import { nowIso } from '../../common/utils';

@Injectable()
export class InMemoryPresenceStore implements PresenceStore {
  private readonly bySocket = new Map<string, PresenceEntry>();
  private readonly byUser = new Map<string, Set<string>>();

  setPresence(entry: PresenceEntry): void {
    this.bySocket.set(entry.socketId, entry);
    const sockets = this.byUser.get(entry.userId) ?? new Set();
    sockets.add(entry.socketId);
    this.byUser.set(entry.userId, sockets);
  }

  removeBySocket(socketId: string): PresenceEntry | undefined {
    const entry = this.bySocket.get(socketId);
    if (!entry) {
      return undefined;
    }

    this.bySocket.delete(socketId);
    const sockets = this.byUser.get(entry.userId);
    if (sockets) {
      sockets.delete(socketId);
      if (sockets.size === 0) {
        this.byUser.delete(entry.userId);
      }
    }

    return entry;
  }

  getByUserId(userId: string): PresenceEntry[] {
    const socketIds = this.byUser.get(userId);
    if (!socketIds) {
      return [];
    }
    return [...socketIds]
      .map((id) => this.bySocket.get(id))
      .filter((e): e is PresenceEntry => !!e);
  }

  getOnlineUserIds(): string[] {
    return [...this.byUser.keys()];
  }

  heartbeat(socketId: string): PresenceEntry | undefined {
    const entry = this.bySocket.get(socketId);
    if (!entry) {
      return undefined;
    }
    entry.lastHeartbeatAt = nowIso();
    this.bySocket.set(socketId, entry);
    return entry;
  }
}
