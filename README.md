# Ting — Billiards Community Social App

Monorepo for a mobile social application for the Vietnamese billiards community.

## Architecture

- **Mobile**: Expo React Native + Expo Router
- **Backend**: NestJS REST API + Socket.IO WebSocket
- **Database**: Firebase (Auth, Firestore, Storage, FCM)
- **Shared**: `@ting/shared` — enums, types, rank logic, error codes

## Requirements

- Node.js 20+
- pnpm 9+
- Firebase project (or Firebase Emulator Suite for local dev)
- Expo Go or dev build for mobile

## Quick Start

```bash
# Install dependencies
pnpm install

# Build shared package
pnpm build:shared

# Start Firebase emulators (optional, from firebase/ directory)
pnpm firebase:emulators

# Copy env files
cp apps/server/.env.example apps/server/.env
cp apps/mobile/.env.example apps/mobile/.env

# Start API server
pnpm server:dev

# Start mobile (separate terminal)
pnpm mobile:start
```

## Project Structure

```
apps/
  mobile/     Expo React Native app
  server/     NestJS API + WebSocket gateway
packages/
  shared/     Shared TypeScript types and utilities
firebase/     Firestore rules, indexes, emulator config
docs/         Architecture and setup documentation
docker-compose.yml
```

## Firebase Setup

See [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md).

## API Documentation

Swagger UI: `http://localhost:3000/docs` (when server is running)

## Tests

```bash
pnpm test:shared
pnpm test:server
```

## Docker

```bash
docker compose up -d --build
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Local Development](docs/LOCAL_DEVELOPMENT.md)
- [Deployment](docs/DEPLOYMENT.md)
- [Chat Architecture](docs/CHAT_ARCHITECTURE.md)
- [Firestore Schema](docs/FIRESTORE_SCHEMA.md)
- [Security](docs/SECURITY.md)
- [Testing](docs/TESTING.md)
- [Implementation Report](IMPLEMENTATION_REPORT.md)
- [Production Checklist](PRODUCTION_CHECKLIST.md)
