import { useCallback, useEffect, useState } from 'react';
import {
  ensureAndroidChannel,
  getPermissionStatus,
  isPushSupportedDevice,
  openSystemSettings,
  registerDeviceToken,
  requestPermission,
} from '../services/pushNotifications';
import { decideEnableFlow, PermissionState } from '../utils/pushRegistration';
import type { useNotificationPreferences } from './useNotificationPreferences';

type Prefs = ReturnType<typeof useNotificationPreferences>;

export type PushToggleError = 'save' | 'register' | null;

export function usePushToggle(prefs: Pick<Prefs, 'preferences' | 'saving' | 'error' | 'updatePreference'>) {
  const { preferences, updatePreference } = prefs;
  const supported = isPushSupportedDevice();
  const [permission, setPermission] = useState<PermissionState>('undetermined');
  const [working, setWorking] = useState(false);
  const [localError, setLocalError] = useState<PushToggleError>(null);

  useEffect(() => {
    getPermissionStatus()
      .then(setPermission)
      .catch(() => {});
  }, []);

  const enabled = (preferences?.pushEnabled ?? false) && permission === 'granted';

  const toggle = useCallback(async () => {
    if (!preferences || working) return;
    setLocalError(null);

    if (enabled) {
      await updatePreference('pushEnabled', false);
      return;
    }

    setWorking(true);
    try {
      let current = await getPermissionStatus();
      let flow = decideEnableFlow(current);
      if (flow === 'request') {
        await ensureAndroidChannel();
        current = await requestPermission();
        flow = decideEnableFlow(current);
        // Tras pedir el permiso, 'request' (sigue sin decidir) equivale a no concedido.
        if (flow === 'request') flow = 'blocked';
      }
      setPermission(current);
      if (flow === 'blocked') return;

      try {
        await registerDeviceToken();
      } catch (e) {
        console.warn('[push] No se pudo registrar el token', e);
        setLocalError('register');
        return;
      }
      await updatePreference('pushEnabled', true);
    } finally {
      setWorking(false);
    }
  }, [enabled, permission, preferences, updatePreference, working]);

  return {
    enabled,
    supported,
    permission,
    saving: prefs.saving || working,
    error: (prefs.error === 'save' ? 'save' : localError) as PushToggleError,
    toggle,
    openSettings: openSystemSettings,
  };
}
