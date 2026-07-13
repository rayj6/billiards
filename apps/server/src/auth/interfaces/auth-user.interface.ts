import { UserRole, UserStatus, Rank } from '@ting/shared';

export interface AuthUser {
  id: string;
  firebaseUid: string;
  email: string;
  username: string;
  displayName: string;
  role: UserRole;
  status: UserStatus;
  rank: Rank;
  onboardingRequired: boolean;
  area?: string;
}

export interface FirebaseTokenPayload {
  uid: string;
  email?: string;
}
