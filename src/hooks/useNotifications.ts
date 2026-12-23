import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} from '../api/notifications';
import { Notification } from '../types/notification';

const PAGE_SIZE = 20;

/** 'load' = falló la carga de la lista; 'action' = falló marcar/eliminar. */
export type NotificationsError = 'load' | 'action' | null;

interface Options {
  /** Se invoca tras cada acción exitosa; la UI lo conecta a refresh() del contexto del conteo. */
  onChange?: () => void;
}

export function useNotifications({ onChange }: Options = {}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<NotificationsError>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const loadingMoreRef = useRef(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getNotifications(null, PAGE_SIZE);
      setNotifications(res.data);
      setNextCursor(res.nextCursor);
    } catch {
      setError('load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMoreRef.current) return;
    loadingMoreRef.current = true;
    setLoadingMore(true);
    setError(null);
    try {
      const res = await getNotifications(nextCursor, PAGE_SIZE);
      setNotifications((prev) => {
        const seen = new Set(prev.map((n) => n.id));
        return [...prev, ...res.data.filter((n) => !seen.has(n.id))];
      });
      setNextCursor(res.nextCursor);
    } catch {
      setError('load');
    } finally {
      loadingMoreRef.current = false;
      setLoadingMore(false);
    }
  }, [nextCursor]);

  const markAsRead = useCallback(async (id: string) => {
    setError(null);
    try {
      await markNotificationRead(id);
      const now = new Date().toISOString();
      setNotifications((prev) =>
        prev.map((n) => (n.id === id && !n.readAt ? { ...n, readAt: now } : n)),
      );
      onChangeRef.current?.();
    } catch {
      setError('action');
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    setError(null);
    try {
      await markAllNotificationsRead();
      const now = new Date().toISOString();
      setNotifications((prev) => prev.map((n) => (n.readAt ? n : { ...n, readAt: now })));
      onChangeRef.current?.();
    } catch {
      setError('action');
    }
  }, []);

  const remove = useCallback(async (id: string) => {
    setError(null);
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      onChangeRef.current?.();
    } catch {
      setError('action');
    }
  }, []);

  return {
    notifications,
    loading,
    loadingMore,
    error,
    hasMore: nextCursor !== null,
    reload: load,
    loadMore,
    markAsRead,
    markAllAsRead,
    remove,
  };
}
