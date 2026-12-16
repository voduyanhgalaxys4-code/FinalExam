import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import CustomButton from './CustomButton';

export const LoadingState = ({ message = 'Đang tải dữ liệu...' }) => {
  const { colors } = useTheme();
  return (
    <View style={styles.state} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
};

export const EmptyState = ({ title = 'Chưa có dữ liệu', message = 'Nội dung sẽ xuất hiện tại đây khi có dữ liệu.', icon = '▤' }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.icon, { color: colors.primary }]}>{icon}</Text>
      <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
    </View>
  );
};

export const ErrorState = ({ message = 'Đã xảy ra lỗi. Vui lòng thử lại.', onRetry, retryLabel = 'THỬ LẠI' }) => {
  const { colors } = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.icon, { color: colors.danger }]}>!</Text>
      <Text style={[styles.title, { color: colors.text }]}>Không thể tải dữ liệu</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
      {!!onRetry && <CustomButton title={retryLabel} onPress={onRetry} variant="outline" size="small" style={styles.retry} />}
    </View>
  );
};

const styles = StyleSheet.create({
  state: { minHeight: 150, justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { borderWidth: 1, borderRadius: 16, padding: 24, alignItems: 'center', justifyContent: 'center', marginVertical: 12 },
  icon: { fontSize: 34, fontWeight: '900', marginBottom: 10 },
  title: { fontSize: 15, fontWeight: '800', textAlign: 'center' },
  message: { fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7 },
  retry: { marginTop: 16, minWidth: 120 },
});
