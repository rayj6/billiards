import { useEffect } from 'react';
import { Tabs, useRouter } from 'expo-router';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { useAuth } from '@/auth/AuthProvider';
import { Loading } from '@/components';
import { colors } from '@/theme/colors';

function HeaderButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <TouchableOpacity onPress={onPress} style={styles.headerBtn}>
      <Text style={styles.headerBtnText}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function TabsLayout() {
  const router = useRouter();
  const { status } = useAuth();

  useEffect(() => {
    if (status === 'loading') return;
    if (status === 'unauthenticated') router.replace('/(auth)/login');
    if (status === 'onboarding') router.replace('/onboarding');
  }, [status, router]);

  if (status === 'loading' || status === 'unauthenticated' || status === 'onboarding') {
    return <Loading />;
  }

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.tabInactive,
        headerRight: () => (
          <HeaderButton label="🔔" onPress={() => router.push('/notifications')} />
        ),
      }}
    >
      <Tabs.Screen name="feed/index" options={{ title: 'Feed', tabBarLabel: 'Feed' }} />
      <Tabs.Screen name="meetups/index" options={{ title: 'Kèo', tabBarLabel: 'Kèo' }} />
      <Tabs.Screen name="create/index" options={{ title: 'Create', tabBarLabel: 'Create' }} />
      <Tabs.Screen name="marketplace/index" options={{ title: 'Market', tabBarLabel: 'Market' }} />
      <Tabs.Screen name="chat/index" options={{ title: 'Chat', tabBarLabel: 'Chat' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerBtn: { marginRight: 16, padding: 4 },
  headerBtnText: { fontSize: 20 },
});
