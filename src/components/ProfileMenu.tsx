import React from 'react';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { useProfileMenu } from '../hooks/useProfileMenu';
import { useLanguage } from '../context/LanguageContext';
import { fonts } from '../theme/typography';
import { UserAvatar } from './UserAvatar';

interface ProfileMenuProps {
  avatarUri: string | null;
  size?: number;
}

export function ProfileMenu({ avatarUri, size = 40 }: ProfileMenuProps) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { avatarRef, open, anchor, showBadge, openMenu, closeMenu, goToProfile, goToNotifications } =
    useProfileMenu();

  return (
    <>
      <TouchableOpacity
        onPress={openMenu}
        accessibilityRole="button"
        accessibilityLabel={t('profileMenu.open')}
        accessibilityState={{ expanded: open }}
      >
        <View ref={avatarRef} collapsable={false}>
          <UserAvatar uri={avatarUri} size={size} />
          {showBadge && (
            <View style={[styles.badge, { backgroundColor: colors.error, borderColor: colors.surface }]} />
          )}
        </View>
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" statusBarTranslucent onRequestClose={closeMenu}>
        <Pressable style={StyleSheet.absoluteFill} onPress={closeMenu} />
        <View
          style={[
            styles.card,
            { top: anchor.top, right: anchor.right, backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <TouchableOpacity style={styles.item} onPress={goToProfile}>
            <Ionicons name="person-outline" size={20} color={colors.text} />
            <Text style={[styles.label, { color: colors.text }]}>{t('profileMenu.profile')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.item} onPress={goToNotifications}>
            <Ionicons name="notifications-outline" size={20} color={colors.text} />
            <Text style={[styles.label, { color: colors.text }]}>{t('profileMenu.notifications')}</Text>
            {showBadge && <View style={[styles.itemDot, { backgroundColor: colors.error }]} />}
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  badge: {
    position: 'absolute',
    top: -1,
    right: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  card: {
    position: 'absolute',
    minWidth: 190,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 4,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    fontSize: 16,
    fontFamily: fonts.regular,
    flex: 1,
  },
  itemDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
