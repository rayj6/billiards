import React, { useEffect } from 'react';
import { Stack } from 'expo-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from '@/auth/AuthProvider';
import { useOfflineQueueHydration } from '@/hooks/useOfflineQueueHydration';
import { usePushNotifications } from '@/hooks/usePushNotifications';
import { useAuth } from '@/auth/AuthProvider';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 2,
      staleTime: 30_000,
    },
  },
});

function AppEffects() {
  const { status } = useAuth();
  useOfflineQueueHydration();
  usePushNotifications(status === 'authenticated');
  return null;
}

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AppEffects />
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="post/[id]" options={{ headerShown: true, title: 'Post' }} />
          <Stack.Screen name="meetup/[id]" options={{ headerShown: true, title: 'Meetup' }} />
          <Stack.Screen name="marketplace/[id]" options={{ headerShown: true, title: 'Listing' }} />
          <Stack.Screen name="conversation/[id]" options={{ headerShown: true, title: 'Chat' }} />
          <Stack.Screen name="user/[id]" options={{ headerShown: true, title: 'Profile' }} />
          <Stack.Screen name="notifications/index" options={{ headerShown: true, title: 'Notifications' }} />
          <Stack.Screen name="settings/index" options={{ headerShown: true, title: 'Settings' }} />
        </Stack>
      </AuthProvider>
    </QueryClientProvider>
  );
}
