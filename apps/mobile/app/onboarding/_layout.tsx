import { Stack, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { useAuth } from '@/auth/AuthProvider';
import { Loading } from '@/components';

export default function OnboardingLayout() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'unauthenticated') router.replace('/(auth)/login');
    if (status === 'authenticated') router.replace('/(tabs)/feed');
  }, [status, router]);

  if (status === 'loading') return <Loading />;

  return (
    <Stack screenOptions={{ headerShown: true, title: 'Onboarding' }}>
      <Stack.Screen name="index" />
    </Stack>
  );
}
