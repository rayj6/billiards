# Testing

## Shared Package

```bash
pnpm --filter @ting/shared test
```

Covers: rank comparison, username validation, feed score, meetup join validation, direct conversation key.

## Server

```bash
pnpm --filter @ting/server test        # unit
pnpm --filter @ting/server test:e2e    # e2e (requires emulator or mocked Firebase)
```

Critical paths tested:
- Business logic utilities
- Block interaction
- Message idempotency
- Presence store
- Meetup join validation

## Mobile

```bash
pnpm --filter @ting/mobile typecheck
```

## Manual E2E Checklist

See [PRODUCTION_CHECKLIST.md](../PRODUCTION_CHECKLIST.md) Definition of Done section.
