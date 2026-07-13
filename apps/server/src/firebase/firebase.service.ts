import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import { EnvConfig } from '../config/env.validation';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private app!: admin.app.App;

  constructor(private readonly config: ConfigService<EnvConfig, true>) {}

  onModuleInit(): void {
    if (admin.apps.length > 0) {
      this.app = admin.app();
      return;
    }

    const privateKey = this.config
      .get('FIREBASE_PRIVATE_KEY', { infer: true })
      .replace(/\\n/g, '\n');

    this.app = admin.initializeApp({
      credential: admin.credential.cert({
        projectId: this.config.get('FIREBASE_PROJECT_ID', { infer: true }),
        clientEmail: this.config.get('FIREBASE_CLIENT_EMAIL', { infer: true }),
        privateKey,
      }),
      storageBucket: this.config.get('FIREBASE_STORAGE_BUCKET', {
        infer: true,
      }),
    });
  }

  get auth(): admin.auth.Auth {
    return this.app.auth();
  }

  get firestore(): admin.firestore.Firestore {
    return this.app.firestore();
  }

  get storage(): admin.storage.Storage {
    return this.app.storage();
  }

  get messaging(): admin.messaging.Messaging {
    return this.app.messaging();
  }

  async verifyIdToken(token: string): Promise<admin.auth.DecodedIdToken> {
    return this.auth.verifyIdToken(token);
  }

  collection(name: string): admin.firestore.CollectionReference {
    return this.firestore.collection(name);
  }

  doc(collection: string, id: string): admin.firestore.DocumentReference {
    return this.firestore.collection(collection).doc(id);
  }

  async isReady(): Promise<boolean> {
    try {
      await this.firestore.collection('_health').limit(1).get();
      return true;
    } catch {
      return false;
    }
  }
}
