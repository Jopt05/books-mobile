import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { updateNotificationPreferences } from '../api/notifications';

/** Envía el idioma de la app al backend con sesión: al iniciar, al abrir y al cambiar. */
export function useLanguageSync() {
  const { isAuthenticated, loading } = useAuth();
  const { locale } = useLanguage();

  useEffect(() => {
    if (loading || !isAuthenticated) return;
    updateNotificationPreferences({ language: locale }).catch(() => {
      // se reintenta en el siguiente evento
    });
  }, [isAuthenticated, loading, locale]);
}
