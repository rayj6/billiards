import { useEffect } from 'react';
import { useOfflineQueueStore } from '@/stores/offlineQueueStore';

export function useOfflineQueueHydration() {
  const hydrate = useOfflineQueueStore((s) => s.hydrate);
  const isHydrated = useOfflineQueueStore((s) => s.isHydrated);

  useEffect(() => {
    if (!isHydrated) {
      hydrate();
    }
  }, [hydrate, isHydrated]);
}
