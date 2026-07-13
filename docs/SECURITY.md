# Security

## Authentication

- Firebase ID tokens verified via Admin SDK on every REST and WebSocket request
- `@Public()` decorator for unauthenticated endpoints (health, auth/sync)

## Authorization

- Resource ownership checks on edit/delete
- Conversation membership required for chat
- `@Roles()` + `RolesGuard` for admin endpoints
- Block checks via `BlockService.assertUsersCanInteract()`

## Firestore

- Client rules deny writes; server is source of truth
- No business-critical mobile → Firestore writes

## API Security

- Helmet HTTP headers
- CORS configurable via `CORS_ORIGINS`
- class-validator on all DTOs
- Rate limiting (Throttler)
- Request body size limits
- Environment validation on boot

## Logging

Do not log: passwords, Firebase tokens, FCM tokens, message content (default).

## Uploads

- MIME type validation
- Signed URL upload flow
- Size limits enforced server-side

## User Status

- `suspended` / `banned` users rejected at auth guard
