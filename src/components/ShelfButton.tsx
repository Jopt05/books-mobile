import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BookStatus } from '../types/domain';
import { useTheme } from '../hooks/useTheme';
import { fonts } from '../theme/typography';
import { useLanguage } from '../context/LanguageContext';
import { StatusActionSheet } from './StatusActionSheet';

interface ShelfButtonProps {
  currentStatus: BookStatus | null;
  onSelect: (status: BookStatus) => void;
  onRemove?: () => void;
  loading?: boolean;
}


export function ShelfButton({ currentStatus, onSelect, onRemove, loading }: ShelfButtonProps) {
  const { colors } = useTheme();
  const { t } = useLanguage();
  const [visible, setVisible] = useState(false);

  const getStatusLabel = (): string => {
    if (!currentStatus) return t('shelf.addToShelf');
    switch (currentStatus) {
      case 'WANT_TO_READ': return t('shelf.wantToRead');
      case 'READING': return t('shelf.reading');
      case 'READ': return t('shelf.read');
      case 'DID_NOT_FINISH': return t('shelf.didNotFinish');
      default: return t('shelf.addToShelf');
    }
  };

  return (
    <View style={styles.root}>
      <TouchableOpacity
        style={[styles.button, { backgroundColor: colors.primary }]}
        onPress={() => setVisible(true)}
        disabled={loading}
      >
        <Ionicons name="book-outline" size={16} color="#FFFFFF" />
        <Text style={styles.buttonText}>{getStatusLabel()}</Text>
        <Ionicons name="chevron-down" size={16} color="#FFFFFF" />
      </TouchableOpacity>
      <StatusActionSheet
        visible={visible}
        currentStatus={currentStatus}
        onSelectStatus={(status) => { setVisible(false); onSelect(status); }}
        onRemove={onRemove ? () => { setVisible(false); onRemove(); } : undefined}
        onClose={() => setVisible(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { width: '100%' },
  button: { flexDirection: 'row', paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12, alignItems: 'center', justifyContent: 'center', gap: 8 },
  buttonText: { color: '#FFFFFF', fontSize: 14, fontFamily: fonts.bold }
});
