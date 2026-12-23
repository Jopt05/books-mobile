import React from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../theme/typography';
import { useLanguage } from '../context/LanguageContext';
import { useNotificationsScreen } from '../hooks/useNotificationsScreen';
import { AppHeader } from '../components/AppHeader';
import { UserAvatar } from '../components/UserAvatar';
import { Loader } from '../components/Loader';
import { Notification, NotificationType } from '../types/notification';

const TEXT_KEYS: Record<NotificationType, string> = {
  NEW_FOLLOWER: 'notifications.newFollower',
  REVIEW_LIKE: 'notifications.reviewLike',
  DISCUSSION_LIKE: 'notifications.discussionLike',
  REPLY_LIKE: 'notifications.replyLike',
};

export function NotificationsScreen() {
  const { colors } = useTheme();
  const { t, locale } = useLanguage();
  const {
    notifications,
    loading,
    loadingMore,
    error,
    reload,
    loadMore,
    markAsRead,
    markAllAsRead,
    remove,
    openNotification,
  } = useNotificationsScreen();

  const hasUnread = notifications.some((n) => !n.readAt);
  const errorKey =
    error === 'load' ? 'notifications.loadError' : error === 'action' ? 'notifications.markReadError' : null;

  const formatDate = (iso: string) =>
    new Date(iso).toLocaleString(locale === 'es' ? 'es-ES' : 'en-US', {
      dateStyle: 'medium',
      timeStyle: 'short',
    });

  const renderItem = ({ item }: { item: Notification }) => {
    const unread = !item.readAt;
    const text = t(TEXT_KEYS[item.type]).replace('{user}', item.actor.username);
    return (
      <View
        style={[
          styles.card,
          { backgroundColor: unread ? colors.card : colors.surface, borderColor: unread ? colors.primary : colors.border },
        ]}
      >
        <TouchableOpacity style={styles.main} onPress={() => openNotification(item)} activeOpacity={0.7}>
          <UserAvatar uri={item.actor.avatar} size={44} />
          <View style={styles.body}>
            <Text
              style={[styles.text, { color: colors.text, fontFamily: unread ? fonts.bold : fonts.regular }]}
            >
              {text}
            </Text>
            <Text style={[styles.date, { color: colors.textSecondary }]}>{formatDate(item.createdAt)}</Text>
          </View>
          {unread && (
            <View
              style={[styles.dot, { backgroundColor: colors.primary }]}
              accessibilityLabel={t('notifications.unread')}
            />
          )}
        </TouchableOpacity>
        <View style={styles.actions}>
          {unread && (
            <TouchableOpacity
              onPress={() => markAsRead(item.id)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={t('notifications.markRead')}
            >
              <Ionicons name="checkmark-done-outline" size={22} color={colors.primary} />
            </TouchableOpacity>
          )}
          <TouchableOpacity
            onPress={() => remove(item.id)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={t('notifications.delete')}
          >
            <Ionicons name="trash-outline" size={22} color={colors.error} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: colors.background }]}>
      <AppHeader variant="back" title={t('notifications.title')} />

      {loading ? (
        <Loader />
      ) : (
        <FlatList
          data={notifications}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListHeaderComponent={
            <View>
              {errorKey && (
                <View style={styles.errorRow}>
                  <Text style={[styles.error, { color: colors.error }]}>{t(errorKey)}</Text>
                  {error === 'load' && (
                    <TouchableOpacity onPress={reload}>
                      <Text style={[styles.retry, { color: colors.primary }]}>{t('common.retry')}</Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
              {hasUnread && (
                <TouchableOpacity style={styles.markAll} onPress={markAllAsRead}>
                  <Ionicons name="checkmark-done-outline" size={18} color={colors.primary} />
                  <Text style={[styles.markAllText, { color: colors.primary }]}>
                    {t('notifications.markAllRead')}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          }
          ListEmptyComponent={
            error === 'load' ? null : (
              <View style={styles.empty}>
                <Ionicons name="notifications-outline" size={40} color={colors.textSecondary} />
                <Text style={[styles.emptyText, { color: colors.textSecondary }]}>{t('notifications.empty')}</Text>
              </View>
            )
          }
          ListFooterComponent={loadingMore ? <ActivityIndicator color={colors.primary} style={styles.footer} /> : null}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 20 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
    padding: 12,
    gap: 10,
  },
  main: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  body: { flex: 1 },
  text: { fontSize: 16 },
  date: { fontSize: 14, marginTop: 2 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  errorRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10, gap: 12 },
  error: { fontSize: 14, flex: 1 },
  retry: { fontSize: 14, fontFamily: fonts.bold },
  markAll: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-end', gap: 6, marginBottom: 10 },
  markAllText: { fontSize: 14, fontFamily: fonts.bold },
  empty: { alignItems: 'center', paddingTop: 40 },
  emptyText: { fontSize: 16, marginTop: 10 },
  footer: { paddingVertical: 16 },
});
