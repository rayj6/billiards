# Chat Architecture

## Stack

- **Transport**: Socket.IO (`/chat` namespace)
- **Persistence**: Firestore `messages` collection
- **Auth**: Firebase ID token in `socket.handshake.auth.token`

## Message Flow

1. Client generates `clientMessageId`
2. Message queued locally (offline support)
3. Emit `message:send`
4. Server validates membership, checks idempotency
5. Save to Firestore, update conversation preview
6. Broadcast `message:new` to conversation room
7. Client replaces optimistic message

## WebSocket Events

### Client → Server

- `conversation:join` / `conversation:leave`
- `message:send` / `message:edit` / `message:delete`
- `message:reaction:add` / `message:reaction:remove`
- `typing:start` / `typing:stop`
- `voice:recording:start` / `voice:recording:stop`
- `message:read`
- `presence:heartbeat`

### Server → Client

- `message:new` / `message:updated` / `message:deleted`
- `reaction:updated`
- `typing:started` / `typing:stopped`
- `message:read:update`
- `presence:update`
- `conversation:updated`
- `meetup:updated`

## Conversation Types

- **direct**: One per user pair (deterministic key)
- **group**: Manual creation with members
- **meetup**: Auto-created when meetup is created

## Presence

In-memory map on server. Heartbeat throttled. `lastActiveAt` updated on disconnect (throttled).

## Reactions

Stored as `Record<emoji, userId[]>` on message document. Kept compact to avoid document size limits.
