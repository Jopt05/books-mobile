import { useEffect, useRef } from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { markNotificationRead } from '../api/notifications';
import {
  addResponseListener,
  getInitialResponse,
  PushResponse,
} from '../services/pushNotifications';
import { buildPushRoute, parsePushData } from '../utils/pushPayload';

/** Navega al contenido al tocar una push, también con la app cerrada. Sin sesión no navega. */
export function usePushNavigation() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();
  const handledIds = useRef<Set<string>>(new Set());
  const authRef = useRef(isAuthenticated);
  authRef.current = isAuthenticated;

  useEffect(() => {
    if (loading) return;

    const handle = async (response: PushResponse | null) => {
      if (!response || !authRef.current) return;
      const id = response.notification.request.identifier;
      if (handledIds.current.has(id)) return;
      handledIds.current.add(id);

      const data = parsePushData(response.notification.request.content.data);
      if (data) {
        try {
          await markNotificationRead(data.notificationId);
        } catch {
          // no bloquea la navegación
        }
      }
      router.push(buildPushRoute(data) as never);
    };

    const remove = addResponseListener((r) => {
      void handle(r);
    });
    getInitialResponse()
      .then(handle)
      .catch(() => {});

    return remove;
  }, [loading, router]);
}
