import { Injectable } from '@nestjs/common';
import { Rank, User, UserRole, UserStatus } from '@ting/shared';
import { FirebaseService } from '../firebase/firebase.service';
import { COLLECTIONS } from '../config/collections';
import { docToData, nowIso } from '../common/utils';
import { AuthUser } from '../auth/interfaces/auth-user.interface';

@Injectable()
export class UsersService {
  constructor(private readonly firebase: FirebaseService) {}

  private toAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      firebaseUid: user.firebaseUid,
      email: user.email,
      username: user.username,
      displayName: user.displayName,
      role: user.role,
      status: user.status,
      rank: user.rank,
      onboardingRequired: user.onboardingRequired,
      area: user.area,
    };
  }

  async findByFirebaseUid(firebaseUid: string): Promise<AuthUser | null> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.USERS)
      .where('firebaseUid', '==', firebaseUid)
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return this.toAuthUser(docToData<User>(doc.id, doc.data()));
  }

  async findById(id: string): Promise<User | null> {
    const doc = await this.firebase.doc(COLLECTIONS.USERS, id).get();
    if (!doc.exists) {
      return null;
    }
    return docToData<User>(doc.id, doc.data());
  }

  async findByUsername(username: string): Promise<User | null> {
    const snapshot = await this.firebase
      .collection(COLLECTIONS.USERS)
      .where('username', '==', username.toLowerCase())
      .limit(1)
      .get();

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return docToData<User>(doc.id, doc.data());
  }

  async syncFromFirebase(
    firebaseUid: string,
    email: string,
  ): Promise<AuthUser> {
    const existing = await this.findByFirebaseUid(firebaseUid);
    if (existing) {
      await this.firebase.doc(COLLECTIONS.USERS, existing.id).update({
        email,
        lastActiveAt: nowIso(),
        updatedAt: nowIso(),
      });
      return { ...existing, email };
    }

    const now = nowIso();
    const userRef = this.firebase.collection(COLLECTIONS.USERS).doc();
    const user: User = {
      id: userRef.id,
      firebaseUid,
      email,
      username: '',
      displayName: '',
      rank: Rank.K,
      followersCount: 0,
      followingCount: 0,
      postsCount: 0,
      meetupsCreatedCount: 0,
      role: UserRole.USER,
      onboardingRequired: true,
      createdAt: now,
      updatedAt: now,
      lastActiveAt: now,
      status: UserStatus.ACTIVE,
    };

    await userRef.set(user);
    return this.toAuthUser(user);
  }

  async updateLastActive(userId: string): Promise<void> {
    await this.firebase.doc(COLLECTIONS.USERS, userId).update({
      lastActiveAt: nowIso(),
    });
  }
}
