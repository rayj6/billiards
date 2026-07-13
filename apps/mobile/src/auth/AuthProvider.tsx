import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { onAuthStateChanged, signOut as firebaseSignOut } from 'firebase/auth';
import type { User } from '@ting/shared';
import { firebaseAuth } from './firebase';
import { authApi } from '@/api/endpoints';
import { setTokenProvider } from '@/api/client';
import type { AuthContextValue, AuthStatus } from './types';
import { connectSocket, disconnectSocket } from '@/socket/socketClient';
import { ApiError } from '@/utils/errors';
import { ErrorCode } from '@ting/shared';

const AuthContext = createContext<AuthContextValue | null>(null);

function deriveStatus(user: User | null, hasFirebaseUser: boolean): AuthStatus {
  if (!hasFirebaseUser) return 'unauthenticated';
  if (!user) return 'loading';
  if (user.onboardingRequired) return 'onboarding';
  return 'authenticated';
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [firebaseUid, setFirebaseUid] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const getIdToken = useCallback(async (forceRefresh = false) => {
    const current = firebaseAuth.currentUser;
    if (!current) return null;
    return current.getIdToken(forceRefresh);
  }, []);

  useEffect(() => {
    setTokenProvider(() => getIdToken(true));
  }, [getIdToken]);

  const fetchMe = useCallback(async (): Promise<User | null> => {
    try {
      const me = await authApi.me();
      setUser(me);
      return me;
    } catch (error) {
      if (error instanceof ApiError && error.code === ErrorCode.UNAUTHORIZED) {
        try {
          const synced = await authApi.sync();
          setUser(synced);
          return synced;
        } catch {
          await firebaseSignOut(firebaseAuth);
          setUser(null);
          return null;
        }
      }
      throw error;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    await fetchMe();
  }, [fetchMe]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (firebaseUser) => {
      setIsLoading(true);
      if (!firebaseUser) {
        setFirebaseUid(null);
        setUser(null);
        disconnectSocket();
        setIsLoading(false);
        return;
      }

      setFirebaseUid(firebaseUser.uid);
      try {
        const me = await fetchMe();
        if (me && !me.onboardingRequired) {
          const token = await firebaseUser.getIdToken();
          if (token) connectSocket(token);
        }
      } catch {
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    });

    return unsubscribe;
  }, [fetchMe]);

  const signOut = useCallback(async () => {
    disconnectSocket();
    await firebaseSignOut(firebaseAuth);
    setUser(null);
    setFirebaseUid(null);
  }, []);

  const status = isLoading ? 'loading' : deriveStatus(user, !!firebaseUid);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      firebaseUid,
      isLoading,
      signOut,
      refreshUser,
      getIdToken,
    }),
    [status, user, firebaseUid, isLoading, signOut, refreshUser, getIdToken],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
