import { create } from 'zustand';

export interface UserPresence {
  userId: string;
  isOnline: boolean;
  lastSeenAt?: string;
}

interface PresenceState {
  presences: Record<string, UserPresence>;
  setPresence: (presence: UserPresence) => void;
  setBulk: (presences: UserPresence[]) => void;
  isOnline: (userId: string) => boolean;
  getLastSeen: (userId: string) => string | undefined;
}

export const usePresenceStore = create<PresenceState>((set, get) => ({
  presences: {},

  setPresence: (presence) =>
    set((s) => ({
      presences: { ...s.presences, [presence.userId]: presence },
    })),

  setBulk: (presences) =>
    set((s) => {
      const updated = { ...s.presences };
      for (const p of presences) {
        updated[p.userId] = p;
      }
      return { presences: updated };
    }),

  isOnline: (userId) => get().presences[userId]?.isOnline ?? false,

  getLastSeen: (userId) => get().presences[userId]?.lastSeenAt,
}));
