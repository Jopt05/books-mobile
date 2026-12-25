import { Linking, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import Constants from 'expo-constants';
import { registerPushToken, unregisterPushToken, PushPlatform } from '../api/pushTokens';
import { updateNotificationPreferences } from '../api/notifications';
import type { PermissionState, PendingDecision } from '../utils/pushRegistration';

/**
 * Único módulo que habla con expo-notifications y expo-device.
 * Los hooks y componentes solo usan estas funciones.
 */

const TOKEN_KEY = 'push_token';
const PROMPTED_KEY = 'push_prompted';
const PENDING_KEY = 'push_pending_decision';
const ANDROID_CHANNEL_ID = 'default';

export type PushTokenErrorCode = 'notDevice' | 'noProjectId' | 'failed';

export class PushTokenError extends Error {
  readonly code: PushTokenErrorCode;
  constructor(code: PushTokenErrorCode, message?: string) {
    super(message ?? code);
    this.name = 'PushTokenError';
    this.code = code;
  }
}

export type PushResponse = Notifications.NotificationResponse;

// ---------------------------------------------------------------------------
// Expo
// ---------------------------------------------------------------------------

/** Muestra las notificaciones también con la app en primer plano. */
export function configureForegroundHandler(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });
}

export function isPushSupportedDevice(): boolean {
  return Device.isDevice;
}

function normalizePermission(res: Notifications.NotificationPermissionsStatus): PermissionState {
  if (res.granted || res.status === 'granted') return 'granted';
  if (res.status === 'denied') return res.canAskAgain ? 'undetermined' : 'denied';
  return 'undetermined';
}

export async function getPermissionStatus(): Promise<PermissionState> {
  return normalizePermission(await Notifications.getPermissionsAsync());
}

export async function requestPermission(): Promise<PermissionState> {
  return normalizePermission(await Notifications.requestPermissionsAsync());
}

/** Debe llamarse antes de requestPermission y de fetchPushToken. Solo hace algo en Android. */
export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL_ID, {
    name: ANDROID_CHANNEL_ID,
    importance: Notifications.AndroidImportance.MAX,
  });
}

export function getPlatform(): PushPlatform {
  return Platform.OS === 'ios' ? 'ios' : 'android';
}

/** Obtiene el Expo push token. Lanza PushTokenError si no se puede. */
export async function fetchPushToken(): Promise<string> {
  if (!Device.isDevice) throw new PushTokenError('notDevice');
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId) throw new PushTokenError('noProjectId');
  try {
    const { data } = await Notifications.getExpoPushTokenAsync({ projectId });
    return data;
  } catch (e) {
    throw new PushTokenError('failed', e instanceof Error ? e.message : undefined);
  }
}

/** Registra el listener de toques en una push. Devuelve la función de limpieza. */
export function addResponseListener(cb: (response: PushResponse) => void): () => void {
  const sub = Notifications.addNotificationResponseReceivedListener(cb);
  return () => sub.remove();
}

export async function getInitialResponse(): Promise<PushResponse | null> {
  return Notifications.getLastNotificationResponse();
}

export async function openSystemSettings(): Promise<void> {
  try {
    await Linking.openSettings();
  } catch {
    // sin acción posible
  }
}

// ---------------------------------------------------------------------------
// Almacenamiento local (del dispositivo; no se borra al cerrar sesión)
// ---------------------------------------------------------------------------

export async function getStoredPushToken(): Promise<string | null> {
  return AsyncStorage.getItem(TOKEN_KEY);
}

export async function storePushToken(token: string): Promise<void> {
  await AsyncStorage.setItem(TOKEN_KEY, token);
}

export async function clearStoredPushToken(): Promise<void> {
  await AsyncStorage.removeItem(TOKEN_KEY);
}

export async function getPushPrompted(): Promise<boolean> {
  return (await AsyncStorage.getItem(PROMPTED_KEY)) === 'true';
}

export async function setPushPrompted(): Promise<void> {
  await AsyncStorage.setItem(PROMPTED_KEY, 'true');
}

export async function getPendingDecision(): Promise<PendingDecision> {
  const value = await AsyncStorage.getItem(PENDING_KEY);
  return value === 'granted' || value === 'denied' ? value : null;
}

export async function setPendingDecision(decision: 'granted' | 'denied'): Promise<void> {
  await AsyncStorage.setItem(PENDING_KEY, decision);
}

export async function clearPendingDecision(): Promise<void> {
  await AsyncStorage.removeItem(PENDING_KEY);
}

// ---------------------------------------------------------------------------
// Operaciones compuestas
// ---------------------------------------------------------------------------

/** Canal Android, token, registro en el backend y guardado local. */
export async function registerDeviceToken(): Promise<string> {
  await ensureAndroidChannel();
  const token = await fetchPushToken();
  await registerPushToken({ token, platform: getPlatform() });
  await storePushToken(token);
  return token;
}

/** Aplica la decisión del permiso a la cuenta. Lanza si algo falla. */
export async function applyPushDecision(decision: 'granted' | 'denied'): Promise<void> {
  if (decision === 'granted') {
    await registerDeviceToken();
    await updateNotificationPreferences({ pushEnabled: true });
  } else {
    await updateNotificationPreferences({ pushEnabled: false });
  }
}

/** Borra el token guardado en el backend y en el dispositivo. Nunca lanza. */
export async function unregisterStoredPushToken(): Promise<void> {
  try {
    const token = await getStoredPushToken();
    if (!token) return;
    try {
      await unregisterPushToken(token);
    } catch (e) {
      console.warn('[push] No se pudo borrar el token en el backend', e);
    }
    await clearStoredPushToken();
  } catch (e) {
    console.warn('[push] No se pudo limpiar el token local', e);
  }
}
