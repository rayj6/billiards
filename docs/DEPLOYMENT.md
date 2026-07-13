# Deployment

## Server (Docker)

```bash
# Set env in .env or docker-compose
docker compose up -d --build
```

Multi-stage Dockerfile at `apps/server/Dockerfile`:
- Non-root user `nestjs`
- Healthcheck on `/health/live`

## Environment (Production)

```env
NODE_ENV=production
PORT=3000
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY=
FIREBASE_STORAGE_BUCKET=
CORS_ORIGINS=https://your-domain.com
LOG_LEVEL=info
USE_FIREBASE_EMULATOR=false
```

## Firebase

Deploy rules and indexes before production traffic:

```bash
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## Mobile

```bash
cd apps/mobile
eas build --platform android   # requires EAS account
eas build --platform ios
```

Set `EXPO_PUBLIC_API_URL` to production API URL.

## Scaling Notes (1k users)

- Single NestJS instance sufficient
- Presence is in-memory — use sticky sessions or Redis when scaling horizontally
- Firestore handles read/write at this scale

## Monitoring

- Health: `GET /health`, `/health/live`, `/health/ready`
- Structured logs via Pino → Cloud Logging / Datadog
