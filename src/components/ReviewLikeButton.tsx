import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../theme/typography';
import { useLanguage } from '../context/LanguageContext';
import { useReviewLike } from '../hooks/useReviewLike';
import type { Review } from '../types/domain';

interface Props {
  review: Pick<Review, 'id' | 'likesCount' | 'isLiked'>;
}

export function ReviewLikeButton({ review }: Props) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const { liked, likesCount, pending, hasError, toggle } = useReviewLike(review);
  const color = liked ? colors.primary : colors.textSecondary;

  return (
    <View style={styles.wrap}>
      <TouchableOpacity
        style={styles.btn}
        onPress={toggle}
        disabled={pending}
        accessibilityRole="button"
        accessibilityLabel={liked ? t('reviews.unlike') : t('reviews.like')}
        accessibilityState={{ selected: liked, busy: pending }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
      >
        <Ionicons name={liked ? 'heart' : 'heart-outline'} size={16} color={color} />
        <Text style={[styles.count, { color }]}>{likesCount}</Text>
      </TouchableOpacity>
      {hasError && (
        <Text style={[styles.error, { color: colors.error }]}>{t('reviews.likeError')}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 8 },
  btn: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start' },
  count: { fontSize: 14, fontFamily: fonts.regular },
  error: { fontSize: 14, fontFamily: fonts.regular, marginTop: 4 },
});
