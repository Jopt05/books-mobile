import { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  applyPushDecision,
  ensureAndroidChannel,
  getPermissionStatus,
  getPushPrompted,
  isPushSupportedDevice,
  requestPermission,
  setPendingDecision,
  setPushPrompted,
} from '../services/pushNotifications';
import { decideInitialPrompt } from '../utils/pushRegistration';

/** Solicita el permiso la primera vez que se entra con sesión y aplica la decisión a la cuenta. */
export function usePushInitialPrompt() {
  const { isAuthenticated, loading } = useAuth();
  const running = useRef(false);

  useEffect(() => {
    if (loading || !isAuthenticated || running.current) return;
    running.current = true;
    let cancelled = false;

    (async () => {
      try {
        const alreadyPrompted = await getPushPrompted();
        const permission = await getPermissionStatus();
        const action = decideInitialPrompt({
          isAuthenticated,
          alreadyPrompted,
          isSupportedDevice: isPushSupportedDevice(),
          permission,
        });
        if (action === 'skip' || cancelled) return;

        let decision: 'granted' | 'denied';
        if (action === 'prompt') {
          await ensureAndroidChannel();
          const result = await requestPermission();
          decision = result === 'granted' ? 'granted' : 'denied';
        } else {
          decision = 'granted';
        }
        await setPushPrompted();

        try {
          await applyPushDecision(decision);
        } catch (e) {
          console.warn('[push] No se pudo aplicar la decisión inicial', e);
          await setPendingDecision(decision);
        }
      } catch (e) {
        console.warn('[push] Falló la solicitud inicial', e);
      } finally {
        running.current = false;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loading]);
}
