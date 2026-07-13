# API Reference

Interactive documentation: **http://localhost:3000/docs** (Swagger UI)

All authenticated endpoints require:

```
Authorization: Bearer <Firebase ID Token>
```

## Error Format

```json
{
  "statusCode": 409,
  "code": "MEETUP_FULL",
  "message": "Meetup is already full",
  "timestamp": "2026-07-13T00:00:00.000Z",
  "path": "/meetups/123/join"
}
```

## Key Flows

### Registration

1. `POST /auth/sync` — create Firestore user after Firebase register
2. `POST /profiles/onboarding` — set username, rank, area
3. `GET /auth/me` — get current profile

### Feed

- `GET /feed?type=for_you|following|nearby&cursor=`

### Meetup Join

- `POST /meetups/:id/join` — atomic, idempotent

### Chat

- `POST /conversations/direct` — `{ userId }`
- `GET /conversations/:id/messages?cursor=`
- WebSocket `/chat` namespace for realtime

See Swagger for full endpoint list and DTO schemas.
