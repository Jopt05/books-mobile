import { useCallback, useState } from 'react';
import { Platform } from 'react-native';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';

export type PushTokenError = 'notDevice' | 'permissionDenied' | 'noProjectId' | 'failed';

interface PushTokenResult {
  token: string | null;
  error: PushTokenError | null;
}

/**
 * Pide permiso y obtiene el Expo push token del dispositivo.
 * Por ahora solo se usa para pruebas manuales; el registro en el backend
 * se añade en la spec de push notifications.
 */
async function getPushToken(): Promise<PushTokenResult> {
  if (!Device.isDevice) return { token: null, error: 'notDevice' };

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'default',
      importance: Notifications.AndroidImportance.MAX,
    });
  }

  const existing = await Notifications.getPermissionsAsync();
  let status = existing.status;
  if (status !== 'granted') {
    const requested = await Notifications.requestPermissionsAsync();
    status = requested.status;
  }
  if (status !== 'granted') return { token: null, error: 'permissionDenied' };

  const projectId = Constants.expoConfig?.extra?.eas?.projectId ?? Constants.easConfig?.projectId;
  if (!projectId) return { token: null, error: 'noProjectId' };

  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return { token: data, error: null };
  } catch {
    return { token: null, error: 'failed' };
  }
}

export function usePushToken() {
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<PushTokenError | null>(null);
  const [loading, setLoading] = useState(false);

  const request = useCallback(async () => {
    setLoading(true);
    setError(null);
    const result = await getPushToken();
    setToken(result.token);
    setError(result.error);
    setLoading(false);
  }, []);

  return { token, error, loading, request };
}
