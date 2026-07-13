import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { Loading } from '@/components';

export default function AuthLayout() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'onboarding') router.replace('/onboarding');
    if (status === 'authenticated') router.replace('/(tabs)/feed');
  }, [status, router]);

  if (status === 'loading' || status === 'onboarding' || status === 'authenticated') {
    return <Loading />;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
