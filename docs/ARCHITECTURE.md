# Architecture

## Overview

Ting is a pnpm monorepo with three packages:

| Package | Purpose |
|---------|---------|
| `apps/mobile` | Expo React Native client |
| `apps/server` | NestJS API + Socket.IO |
| `packages/shared` | Shared enums, types, utilities |

## Data Flow

```
Mobile (Firebase Auth SDK)
  → Firebase ID Token
  → NestJS REST / WebSocket
  → Firebase Admin SDK (Firestore, Storage, FCM)
```

Business-critical writes (meetups, posts, chat, marketplace, follows, blocks) go through NestJS. Mobile does not write directly to Firestore for secured operations.

## Firestore Design Decisions

### Denormalization

- Post `authorSnapshot` — avoids N+1 user reads on feed cards
- Conversation `lastMessagePreview` — list view without loading messages
- Counter fields (`likeCount`, `memberCount`) — maintained server-side with transactions

### Pagination

- Cursor-based only (document ID + `createdAt` ordering)
- No offset pagination on feeds

### Meetup Join

- Firestore transaction: read meetup → validate → write membership → increment count → update status
- Idempotent: duplicate join returns success without double-count

### Direct Chat

- Deterministic key: `sorted(userA, userB).join('_')`
- Transaction prevents duplicate conversations

### Presence

- In-memory `PresenceStore` on single NestJS instance
- Interface ready for `RedisPresenceStore` migration

### Search (v1)

- Prefix search on `searchPrefix` fields
- No Elasticsearch — suitable for first 1,000 users
- `SearchService` abstraction for future provider swap

## Feed Ranking

`calculateFeedScore()` in `@ting/shared`:

- Freshness (decay by age)
- Engagement (log-scaled likes + comments)
- Following bonus
- Same-area bonus

Bounded query + in-memory sort for For You feed (acceptable at 1k users scale).

## Rate Limiting

NestJS Throttler with named limits per endpoint category. See IMPLEMENTATION_REPORT.md for values.

## Logging

Pino structured logging with request ID correlation. Sensitive fields redacted (tokens, passwords).
