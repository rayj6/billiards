# Firebase Setup

## 1. Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Create project (e.g. `ting-dev`, `ting-prod`)
3. Enable **Authentication**: Email/Password, Google, Apple (Apple requires Apple Developer account)
4. Create **Firestore** database (production mode — rules deployed from repo)
5. Enable **Storage**
6. Enable **Cloud Messaging**

## 2. Service Account (Server)

1. Project Settings → Service Accounts → Generate new private key
2. Set environment variables (never commit JSON):

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk@...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_STORAGE_BUCKET=your-project.appspot.com
```

## 3. Mobile Config

Copy web app config from Firebase Console → Project Settings → Your apps.

## 4. Deploy Rules & Indexes

```bash
cd firebase
firebase deploy --only firestore:rules,firestore:indexes,storage
```

## 5. Emulator (Local)

```bash
firebase emulators:start
```

Set `USE_FIREBASE_EMULATOR=true` on server and point mobile Auth to emulator host.

## Collections

See [FIRESTORE_SCHEMA.md](FIRESTORE_SCHEMA.md).
