import { InMemoryPresenceStore } from './in-memory-presence.store';

describe('InMemoryPresenceStore', () => {
  let store: InMemoryPresenceStore;

  beforeEach(() => {
    store = new InMemoryPresenceStore();
  });

  it('tracks presence by socket and user', () => {
    store.setPresence({
      socketId: 's1',
      userId: 'u1',
      connectedAt: '2026-01-01T00:00:00.000Z',
      lastHeartbeatAt: '2026-01-01T00:00:00.000Z',
    });

    expect(store.getByUserId('u1')).toHaveLength(1);
    expect(store.getOnlineUserIds()).toContain('u1');
  });

  it('removes presence on disconnect', () => {
    store.setPresence({
      socketId: 's1',
      userId: 'u1',
      connectedAt: '2026-01-01T00:00:00.000Z',
      lastHeartbeatAt: '2026-01-01T00:00:00.000Z',
    });

    const removed = store.removeBySocket('s1');
    expect(removed?.userId).toBe('u1');
    expect(store.getOnlineUserIds()).not.toContain('u1');
  });

  it('updates heartbeat timestamp', () => {
    store.setPresence({
      socketId: 's1',
      userId: 'u1',
      connectedAt: '2026-01-01T00:00:00.000Z',
      lastHeartbeatAt: '2026-01-01T00:00:00.000Z',
    });

    const updated = store.heartbeat('s1');
    expect(updated?.lastHeartbeatAt).not.toBe('2026-01-01T00:00:00.000Z');
  });
});
