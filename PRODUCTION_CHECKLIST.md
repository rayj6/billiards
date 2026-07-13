# Production Checklist

## Before Launch

### Firebase
- [ ] Production Firebase project created
- [ ] Auth providers configured (Email, Google, Apple)
- [ ] Firestore rules deployed (`firebase deploy --only firestore:rules`)
- [ ] Composite indexes deployed (`firebase deploy --only firestore:indexes`)
- [ ] Storage rules deployed
- [ ] FCM configured for push notifications
- [ ] Service account credentials stored securely (not in repo)

### Server
- [ ] `NODE_ENV=production`
- [ ] All env vars set (see `apps/server/.env.example`)
- [ ] `USE_FIREBASE_EMULATOR=false`
- [ ] CORS restricted to allowed origins
- [ ] Docker image builds and healthcheck passes
- [ ] Swagger disabled or protected in production (optional)
- [ ] Log aggregation configured

### Mobile
- [ ] `EXPO_PUBLIC_API_URL` points to production API
- [ ] Firebase client config for production project
- [ ] EAS build tested on physical devices
- [ ] Push notification permissions flow tested
- [ ] Apple Sign-In configured (App Store requirement if offering social login)

### Security
- [ ] No secrets in git history
- [ ] Rate limits verified under load
- [ ] Admin roles assigned via Firestore `users.role`
- [ ] Block/report flows tested

## Definition of Done — User Journey

- [ ] Register → onboarding → main app
- [ ] Create post with images
- [ ] Like, comment, follow
- [ ] Create meetup → join → auto-enter chat
- [ ] Realtime message, image, voice, reply, reaction, edit, read state
- [ ] Leave meetup
- [ ] Create marketplace listing (name, price, images, address)
- [ ] Message seller
- [ ] Block user, report content
- [ ] Notifications received
- [ ] Session persists after app restart

## Post-Launch Monitoring

- [ ] `/health/ready` in uptime checks
- [ ] Error rate alerts
- [ ] Firestore usage/cost dashboard
- [ ] FCM delivery metrics

## Known v1 Limitations

- Single-server presence (no Redis)
- Prefix search only (no full-text)
- For You feed sorts bounded candidate set in memory
- Apple Sign-In requires Apple Developer credentials for full test
- No admin UI dashboard (REST endpoints only)
