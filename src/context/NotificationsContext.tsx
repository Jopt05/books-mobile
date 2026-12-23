import React, { createContext, useContext } from 'react';
import {
  useUnreadNotifications,
  UseUnreadNotificationsResult,
} from '../hooks/useUnreadNotifications';

const NotificationsContext = createContext<UseUnreadNotificationsResult | undefined>(undefined);

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const value = useUnreadNotifications();
  return <NotificationsContext.Provider value={value}>{children}</NotificationsContext.Provider>;
}

export function useNotificationsContext(): UseUnreadNotificationsResult {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotificationsContext must be used within a NotificationsProvider');
  }
  return context;
}
