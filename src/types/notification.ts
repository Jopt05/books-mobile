export type NotificationType =
  | 'NEW_FOLLOWER'
  | 'REVIEW_LIKE'
  | 'DISCUSSION_LIKE'
  | 'REPLY_LIKE';

export interface NotificationActor {
  id: string;
  username: string;
  avatar: string | null;
}

export interface Notification {
  id: string;
  type: NotificationType;
  actor: NotificationActor;
  resourceId: string;
  contextId: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationsPage {
  data: Notification[];
  nextCursor: string | null;
}

export interface UnreadCount {
  count: number;
  inAppEnabled: boolean;
}

export interface NotificationPreferences {
  inAppEnabled: boolean;
  emailEnabled: boolean;
  pushEnabled: boolean;
  language: 'es' | 'en';
}
