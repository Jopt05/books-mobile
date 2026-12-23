import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { getUnreadCount } from '../api/notifications';

export const UNREAD_POLL_INTERVAL_MS = 60_000;

export interface UseUnreadNotificationsResult {
  count: number;
  inAppEnabled: boolean;
  refresh: () => Promise<void>;
}

/**
 * Conteo de notificaciones no leídas. Carga al autenticarse, repite cada 60 s
 * solo mientras la app está en primer plano y refresca al volver a 'active'.
 */
export function useUnreadNotifications(): UseUnreadNotificationsResult {
  const { isAuthenticated } = useAuth();
  const [count, setCount] = useState(0);
  const [inAppEnabled, setInAppEnabled] = useState(true);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const refresh = useCallback(async () => {
    try {
      const data = await getUnreadCount();
      setCount(data.count);
      setInAppEnabled(data.inAppEnabled);
    } catch {
      // Silencioso: se conservan los últimos valores y el siguiente ciclo reintenta.
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) {
      setCount(0);
      setInAppEnabled(true);
      return;
    }

    const stop = () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };

    const start = () => {
      stop();
      void refresh();
      intervalRef.current = setInterval(() => {
        void refresh();
      }, UNREAD_POLL_INTERVAL_MS);
    };

    if (AppState.currentState === 'active') start();

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') start();
      else stop();
    });

    return () => {
      subscription.remove();
      stop();
    };
  }, [isAuthenticated, refresh]);

  return { count, inAppEnabled, refresh };
}
