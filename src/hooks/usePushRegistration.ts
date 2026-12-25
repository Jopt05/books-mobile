import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getNotificationPreferences } from '../api/notifications';
import {
  applyPushDecision,
  clearPendingDecision,
  getPendingDecision,
  getPermissionStatus,
  isPushSupportedDevice,
  registerDeviceToken,
} from '../services/pushNotifications';
import { decidePendingDecision, decidePushRegistration } from '../utils/pushRegistration';

/** Reintenta la decisión pendiente o registra el token al iniciar sesión, al abrir la app y al cambiar el idioma. */
export function usePushRegistration() {
  const { isAuthenticated, loading } = useAuth();
  const { locale } = useLanguage();

  useEffect(() => {
    if (loading || !isAuthenticated) return;
    let cancelled = false;

    (async () => {
      try {
        const pending = await getPendingDecision();
        const pendingAction = decidePendingDecision({ isAuthenticated, pending });
        if (pendingAction !== 'wait') {
          await applyPushDecision(pendingAction === 'apply-granted' ? 'granted' : 'denied');
          await clearPendingDecision();
          return;
        }

        const [prefs, permission] = await Promise.all([
          getNotificationPreferences(),
          getPermissionStatus(),
        ]);
        if (cancelled) return;
        const action = decidePushRegistration({
          isAuthenticated,
          pushEnabled: prefs.pushEnabled,
          permission,
          isSupportedDevice: isPushSupportedDevice(),
        });
        if (action === 'register') await registerDeviceToken();
      } catch (e) {
        console.warn('[push] No se pudo registrar el token', e);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loading, locale]);
}
