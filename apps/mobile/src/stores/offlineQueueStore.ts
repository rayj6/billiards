import { create } from 'zustand';
import type { SendMessagePayload } from '@/api/types';
import { getJsonItem, setJsonItem, OFFLINE_QUEUE_KEY } from '@/utils/storage';

export interface QueuedMessage extends SendMessagePayload {
  queuedAt: string;
  retryCount: number;
}

interface OfflineQueueState {
  queue: QueuedMessage[];
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  enqueue: (message: SendMessagePayload) => Promise<void>;
  dequeue: (clientMessageId: string) => Promise<void>;
  incrementRetry: (clientMessageId: string) => Promise<void>;
  clear: () => Promise<void>;
}

async function persistQueue(queue: QueuedMessage[]): Promise<void> {
  await setJsonItem(OFFLINE_QUEUE_KEY, queue);
}

export const useOfflineQueueStore = create<OfflineQueueState>((set, get) => ({
  queue: [],
  isHydrated: false,

  hydrate: async () => {
    const stored = await getJsonItem<QueuedMessage[]>(OFFLINE_QUEUE_KEY);
    set({ queue: stored ?? [], isHydrated: true });
  },

  enqueue: async (message) => {
    const item: QueuedMessage = {
      ...message,
      queuedAt: new Date().toISOString(),
      retryCount: 0,
    };
    const queue = [...get().queue, item];
    set({ queue });
    await persistQueue(queue);
  },

  dequeue: async (clientMessageId) => {
    const queue = get().queue.filter((m) => m.clientMessageId !== clientMessageId);
    set({ queue });
    await persistQueue(queue);
  },

  incrementRetry: async (clientMessageId) => {
    const queue = get().queue.map((m) =>
      m.clientMessageId === clientMessageId
        ? { ...m, retryCount: m.retryCount + 1 }
        : m,
    );
    set({ queue });
    await persistQueue(queue);
  },

  clear: async () => {
    set({ queue: [] });
    await persistQueue([]);
  },
}));
