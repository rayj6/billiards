import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { Loading } from '@/components';

export default function Index() {
  const { status } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (status === 'loading') return;

    switch (status) {
      case 'unauthenticated':
        router.replace('/(auth)/login');
        break;
      case 'onboarding':
        router.replace('/onboarding');
        break;
      case 'authenticated':
        router.replace('/(tabs)/feed');
        break;
    }
  }, [status, router]);

  return <Loading />;
}
