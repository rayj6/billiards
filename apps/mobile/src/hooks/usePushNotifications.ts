import { useEffect } from 'react';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { deviceTokensApi } from '@/api/endpoints';

const isExpoGo = Constants.appOwnership === 'expo';

if (!isExpoGo) {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
}

export async function registerForPushNotifications(): Promise<string | null> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  const tokenData = await Notifications.getExpoPushTokenAsync();
  return tokenData.data;
}

export function usePushNotifications(enabled: boolean) {
  useEffect(() => {
    if (!enabled || isExpoGo) return;

    (async () => {
      try {
        const token = await registerForPushNotifications();
        if (token) {
          await deviceTokensApi.register(
            token,
            Platform.OS === 'ios' ? 'ios' : 'android',
          );
        }
      } catch {
        // Push registration may fail in dev/simulator
      }
    })();
  }, [enabled]);
}
