# Implementation Report — Ting Billiards Social App

## 1. Executive Summary

Ting is a full-stack monorepo for a Vietnamese billiards community social app. The implementation includes:

- **Expo React Native** mobile app with auth, onboarding, feed, meetups (Kèo), marketplace, realtime chat, notifications, and profiles
- **NestJS** backend with REST API, Socket.IO WebSocket, Firebase Admin integration, rate limiting, Swagger, Docker
- **Firebase** for Auth, Firestore, Storage, FCM with secure-by-default rules
- **Shared package** for rank logic, error codes, types used by both clients

The system is designed for the first **1,000 users** with production-oriented patterns and a path to scale.

## 2. Final Architecture

```
┌─────────────┐     Firebase Auth      ┌──────────────┐
│ Expo Mobile │ ─────────────────────► │   Firebase   │
└──────┬──────┘                        │ Auth/FCM     │
       │ ID Token                      └──────────────┘
       ▼ REST + WebSocket
┌──────────────┐     Admin SDK         ┌──────────────┐
│ NestJS Server│ ────────────────────► │  Firestore   │
│ + Socket.IO  │                       │  Storage     │
└──────────────┘                       └──────────────┘
```

## 3. Repository Structure

```
ting/
├── apps/
│   ├── mobile/          Expo React Native
│   └── server/          NestJS API
├── packages/
│   └── shared/          Shared types & utilities
├── firebase/            Rules, indexes, emulator config
├── docs/                Documentation
├── docker-compose.yml
├── pnpm-workspace.yaml
└── README.md
```

## 4. Implemented Features

| Module | Status |
|--------|--------|
| Auth (email, sync, onboarding) | ✅ |
| Profiles (view, edit, rank K-CN) | ✅ |
| Social feed (for you, following, nearby) | ✅ |
| Posts (text, images, like, comment, save, share) | ✅ |
| Follow / unfollow | ✅ |
| Block / report | ✅ |
| Meetups (CRUD, atomic join, discovery) | ✅ |
| Meetup group chat auto-create | ✅ |
| Marketplace (listings, save, sold) | ✅ |
| Realtime chat (1:1, group, meetup) | ✅ |
| Message idempotency, reactions, edit, read | ✅ |
| Presence (in-memory) | ✅ |
| Typing indicators | ✅ |
| Notifications + device tokens | ✅ |
| Search (prefix-based) | ✅ |
| Admin moderation endpoints | ✅ |
| Media upload (signed URLs) | ✅ |
| Offline message queue (mobile) | ✅ |
| Google / Apple sign-in architecture | ✅ |

## 5. API Endpoints (Summary)

| Prefix | Endpoints |
|--------|-----------|
| `/auth` | GET me, POST sync |
| `/profiles` | GET me, PATCH me, POST onboarding, GET :userId |
| `/feed` | GET (type, cursor) |
| `/posts` | CRUD, like, save, share |
| `/posts/:id/comments` | GET, POST, DELETE |
| `/follows` | POST/DELETE :userId, followers, following |
| `/blocks` | POST/DELETE :userId |
| `/meetups` | CRUD, join, leave, cancel, discovery variants |
| `/marketplace` | CRUD, save, sold, search |
| `/conversations` | list, direct, group, messages |
| `/notifications` | list, read, unread-count, device tokens |
| `/search` | global search |
| `/reports` | POST |
| `/uploads` | POST signed-url |
| `/admin` | suspend, ban, hide, remove, cancel |
| `/health` | /, /live, /ready |

Full docs: `http://localhost:3000/docs`

## 6. WebSocket Events

Namespace: `/chat`

See [docs/CHAT_ARCHITECTURE.md](docs/CHAT_ARCHITECTURE.md).

## 7. Firestore Collections

users, usernames, posts, postLikes, comments, savedPosts, follows, meetups, meetupMembers, marketplaceListings, savedListings, conversations, conversationMembers, messages, notifications, deviceTokens, reports, blocks, userSettings, adminActions

## 8. Firestore Indexes

Defined in `firebase/firestore.indexes.json` — posts, meetups, messages, notifications, follows, marketplace.

## 9. Security Mechanisms

- Firebase token verification (REST + WebSocket)
- RBAC (user, moderator, admin)
- Block interaction checks
- Firestore deny-by-default rules
- Helmet, CORS, validation, rate limiting
- Admin action audit log
- MIME validation on uploads

## 10. Rate Limits

| Category | Limit |
|----------|-------|
| General API | 120/min/user |
| Auth | 10/min/IP |
| Create post | 10/hour |
| Create meetup | 10/hour |
| Join/leave | 30/min |
| Create listing | 20/day |
| Reports | 10/day |
| Messages | 60/min |

## 11. Tests Implemented

**Shared**: rank, username, feed score, meetup join validation, direct conversation key

**Server**: business logic, blocks, messages idempotency, presence store

## 12. Test Results

```
@ting/shared: 9/9 passed
@ting/server: 11/11 passed
@ting/mobile: typecheck passed
```

## 13. Build Results

```
pnpm build:shared — OK
pnpm build:server — OK
pnpm mobile typecheck — OK
```

## 14. Known Limitations

- Prefix search only (documented)
- For You feed: bounded query + in-memory sort
- Presence: single-server in-memory
- Apple Sign-In needs Apple Developer credentials for device test
- Signed URL uploads need real Firebase Storage credentials
- FCM push requires Firebase project + device tokens
- Geohash nearby meetups: architecture in place, area fallback when no coordinates

## 15. External Credentials Required

| Credential | Purpose |
|------------|---------|
| Firebase service account | Server Admin SDK (production) |
| Firebase client config | Mobile app |
| Google OAuth client IDs | Google sign-in |
| Apple Developer + Service ID | Apple sign-in |
| EAS account | Production mobile builds |

Emulator mode works without service account for local development.

## 16. How to Run Locally

```bash
cd C:\Users\admin\Documents\ting
pnpm install
pnpm build:shared
cp apps/server/.env.example apps/server/.env
cp apps/mobile/.env.example apps/mobile/.env
pnpm firebase:emulators   # optional
pnpm server:dev
pnpm mobile:start
```

## 17. How to Deploy Server

```bash
docker compose up -d --build
```

Or deploy container to Cloud Run / Railway / VPS with env vars set.

## 18. How to Build Mobile

```bash
cd apps/mobile
npx eas build --platform android
npx eas build --platform ios
```

## 19. Production Readiness Checklist

See [PRODUCTION_CHECKLIST.md](PRODUCTION_CHECKLIST.md).

## 20. Recommended Work for Next 10,000 Users

1. **Redis presence** — implement `RedisPresenceStore`, sticky sessions or Redis adapter for Socket.IO
2. **Elasticsearch / Algolia** — replace prefix search
3. **Feed pipeline** — precomputed feed shards or fan-out on write
4. **CDN** — Firebase Storage + CDN for media
5. **Admin dashboard** — web UI for moderation
6. **Push optimization** — batch notifications, topic subscriptions for meetup areas
7. **Geohash queries** — full geospatial meetup/marketplace discovery
8. **CI/CD** — GitHub Actions for test, build, deploy
9. **E2E tests** — Detox / Maestro for mobile flows
10. **Analytics** — Firebase Analytics + custom events

---

*Generated: July 2026*
