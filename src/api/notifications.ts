import client from './client';
import {
  NotificationsPage,
  NotificationPreferences,
  UnreadCount,
} from '../types/notification';

export async function getNotifications(cursor?: string | null, limit: number = 20): Promise<NotificationsPage> {
  const { data } = await client.get<NotificationsPage>('/notifications', {
    params: { cursor: cursor || undefined, limit },
  });
  return data;
}

export async function getUnreadCount(): Promise<UnreadCount> {
  const { data } = await client.get<UnreadCount>('/notifications/unread-count');
  return data;
}

export async function markNotificationRead(id: string): Promise<void> {
  await client.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await client.patch('/notifications/read-all');
}

export async function deleteNotification(id: string): Promise<void> {
  await client.delete(`/notifications/${id}`);
}

export async function getNotificationPreferences(): Promise<NotificationPreferences> {
  const { data } = await client.get<NotificationPreferences>('/notifications/preferences');
  return data;
}

export async function updateNotificationPreferences(
  payload: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  const { data } = await client.patch<NotificationPreferences>('/notifications/preferences', payload);
  return data;
}
