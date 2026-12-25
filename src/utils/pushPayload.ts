import { buildTargetPath } from './notificationTarget';

/** Funciones puras para interpretar los datos de una push. Sin dependencias de React Native ni Expo. */

export type PushType = 'NEW_FOLLOWER' | 'REVIEW_LIKE' | 'DISCUSSION_LIKE' | 'REPLY_LIKE';

export interface PushData {
  notificationId: string;
  type: PushType;
  resourceId: string;
  contextId: string | null;
  actorUsername: string;
}

export const NOTIFICATIONS_ROUTE = '/(main)/notifications';

const PUSH_TYPES: readonly string[] = ['NEW_FOLLOWER', 'REVIEW_LIKE', 'DISCUSSION_LIKE', 'REPLY_LIKE'];

export function parsePushData(raw: unknown): PushData | null {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return null;
  const r = raw as Record<string, unknown>;
  const { notificationId, type, resourceId, actorUsername, contextId } = r;
  if (
    typeof notificationId !== 'string' ||
    typeof type !== 'string' ||
    typeof resourceId !== 'string' ||
    typeof actorUsername !== 'string' ||
    !PUSH_TYPES.includes(type)
  ) {
    return null;
  }
  return {
    notificationId,
    type: type as PushType,
    resourceId,
    contextId: typeof contextId === 'string' ? contextId : null,
    actorUsername,
  };
}

export function buildPushRoute(data: PushData | null): string {
  if (!data) return NOTIFICATIONS_ROUTE;
  return buildTargetPath(data) ?? NOTIFICATIONS_ROUTE;
}
