import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { useNotifications } from './useNotifications';
import { useNotificationsContext } from '../context/NotificationsContext';
import { Notification } from '../types/notification';
import { buildTargetPath } from '../utils/notificationTarget';

/** Combines the list hook with the unread-count refresh and tap navigation. */
export function useNotificationsScreen() {
  const router = useRouter();
  const { refresh } = useNotificationsContext();
  const list = useNotifications({ onChange: refresh });
  const { markAsRead } = list;

  const openNotification = useCallback(
    (n: Notification) => {
      if (!n.readAt) markAsRead(n.id);
      const path = buildTargetPath({
        type: n.type,
        resourceId: n.resourceId,
        contextId: n.contextId,
        actorUsername: n.actor.username,
      });
      if (path) router.push(path as never);
    },
    [markAsRead, router],
  );

  return { ...list, openNotification };
}
