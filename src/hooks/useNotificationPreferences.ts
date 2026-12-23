import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getNotificationPreferences,
  updateNotificationPreferences,
} from '../api/notifications';
import { NotificationPreferences } from '../types/notification';

export type PreferencesError = 'load' | 'save' | null;

interface Options {
  /** Se invoca tras guardar con éxito (inAppEnabled afecta el punto rojo del conteo). */
  onChange?: () => void;
}

export function useNotificationPreferences({ onChange }: Options = {}) {
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<PreferencesError>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const preferencesRef = useRef<NotificationPreferences | null>(null);
  preferencesRef.current = preferences;

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setPreferences(await getNotificationPreferences());
    } catch {
      setError('load');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const updatePreference = useCallback(
    async (key: keyof NotificationPreferences, value: boolean) => {
      const previous = preferencesRef.current;
      if (!previous) return;
      setError(null);
      setSaved(false);
      setSaving(true);
      // Actualización optimista
      setPreferences({ ...previous, [key]: value });
      try {
        setPreferences(await updateNotificationPreferences({ [key]: value }));
        setSaved(true);
        onChangeRef.current?.();
      } catch {
        // Rollback solo de la clave modificada
        setPreferences((curr) => (curr ? { ...curr, [key]: previous[key] } : previous));
        setError('save');
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  return { preferences, loading, saving, saved, error, updatePreference, reload: load };
}
