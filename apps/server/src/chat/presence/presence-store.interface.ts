export interface PresenceEntry {
  socketId: string;
  userId: string;
  connectedAt: string;
  lastHeartbeatAt: string;
}

export interface PresenceStore {
  setPresence(entry: PresenceEntry): void;
  removeBySocket(socketId: string): PresenceEntry | undefined;
  getByUserId(userId: string): PresenceEntry[];
  getOnlineUserIds(): string[];
  heartbeat(socketId: string): PresenceEntry | undefined;
}
