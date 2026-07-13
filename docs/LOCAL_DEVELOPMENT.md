# Local Development

## Prerequisites

- Node.js 20+
- pnpm 9+
- Firebase CLI: `npm install -g firebase-tools`

## Environment

### Server (`apps/server/.env`)

```env
NODE_ENV=development
PORT=3000
FIREBASE_PROJECT_ID=ting-dev
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
FIREBASE_STORAGE_BUCKET=ting-dev.appspot.com
CORS_ORIGINS=*
LOG_LEVEL=info
USE_FIREBASE_EMULATOR=true
FIRESTORE_EMULATOR_HOST=127.0.0.1:8080
FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099
FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9199
```

For emulator mode, service account credentials are optional.

### Mobile (`apps/mobile/.env`)

```env
EXPO_PUBLIC_API_URL=http://localhost:3000
EXPO_PUBLIC_FIREBASE_API_KEY=...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
EXPO_PUBLIC_FIREBASE_PROJECT_ID=ting-dev
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
EXPO_PUBLIC_FIREBASE_APP_ID=...
```

Use `10.0.2.2:3000` for Android emulator instead of `localhost`.

## Commands

```bash
pnpm install
pnpm build:shared
pnpm firebase:emulators   # from repo root, uses firebase/
pnpm server:dev
pnpm mobile:start
```

## Firebase Emulators

Emulator UI: http://localhost:4000

Configure mobile to use Auth emulator in development (see `apps/mobile/src/auth/firebase.ts`).

## Testing Flow

1. Register via mobile (email/password)
2. App calls `POST /auth/sync`
3. Complete onboarding (username, rank, area)
4. Use feed, meetups, marketplace, chat features

## Troubleshooting

- **pnpm EPERM on Windows**: Delete `node_modules` and run `pnpm install --ignore-scripts`
- **Mobile cannot reach API**: Use machine IP, not `localhost`, on physical device
- **WebSocket fails**: Ensure token passed in `socket.auth.token`
