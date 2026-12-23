import { Notification } from '../types/notification';

/**
 * Maps a notification to the mobile route that shows the related content.
 * Routes match `app/(main)`: `user/[username]`, `book/[bookId]`, `discussion/[discussionId]`.
 * Returns null when the target id is missing.
 */
export function buildTargetPath(n: Pick<Notification, 'type' | 'resourceId' | 'contextId'> & {
  actorUsername: string;
}): string | null {
  switch (n.type) {
    case 'NEW_FOLLOWER':
      return n.actorUsername ? `/(main)/user/${encodeURIComponent(n.actorUsername)}` : null;
    case 'REVIEW_LIKE':
      return n.contextId ? `/(main)/book/${encodeURIComponent(n.contextId)}` : null;
    case 'DISCUSSION_LIKE':
      return n.resourceId ? `/(main)/discussion/${encodeURIComponent(n.resourceId)}` : null;
    case 'REPLY_LIKE':
      return n.contextId ? `/(main)/discussion/${encodeURIComponent(n.contextId)}` : null;
  }
}
