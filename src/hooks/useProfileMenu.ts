import { useCallback, useRef, useState } from 'react';
import { Dimensions, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useNotificationsContext } from '../context/NotificationsContext';

export interface MenuAnchor {
  top: number;
  right: number;
}

const GAP = 8;
const MIN_RIGHT = 8;

/**
 * State and navigation for the avatar popup in the header. Measures the avatar
 * in window coordinates so the popup card can be anchored right below it.
 */
export function useProfileMenu() {
  const router = useRouter();
  const { count, inAppEnabled } = useNotificationsContext();
  const avatarRef = useRef<View>(null);
  const [open, setOpen] = useState(false);
  const [anchor, setAnchor] = useState<MenuAnchor>({ top: 60, right: 16 });

  const showBadge = count > 0 && inAppEnabled;

  const openMenu = useCallback(() => {
    const node = avatarRef.current;
    if (!node) {
      setOpen(true);
      return;
    }
    node.measureInWindow((x, y, width, height) => {
      const windowWidth = Dimensions.get('window').width;
      setAnchor({
        top: y + height + GAP,
        right: Math.max(MIN_RIGHT, windowWidth - (x + width)),
      });
      setOpen(true);
    });
  }, []);

  const closeMenu = useCallback(() => setOpen(false), []);

  const goToProfile = useCallback(() => {
    setOpen(false);
    router.push('/(main)/(profile)');
  }, [router]);

  const goToNotifications = useCallback(() => {
    setOpen(false);
    router.push('/notifications');
  }, [router]);

  return { avatarRef, open, anchor, showBadge, openMenu, closeMenu, goToProfile, goToNotifications };
}
