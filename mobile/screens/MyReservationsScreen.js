import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  Animated,
  Easing,
} from 'react-native';

import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const getBookTitle = (item) => {
  const book = item.bookId || item.book;
  return book?.title || item.bookTitle || 'Sách thư viện';
};

const getStatus = (status) => {
  const statuses = {
    pending: 'Đang chờ duyệt',
    approved: 'Đã duyệt',
    rejected: 'Bị từ chối',
    cancelled: 'Đã hủy',
    fulfilled: 'Đã bàn giao sách',
  };
  return statuses[status] || status || 'Chưa xác định';
};

const getStatusColor = (status, colors) => {
  if (status === 'approved' || status === 'fulfilled') return colors.success;
  if (status === 'rejected' || status === 'cancelled') return colors.danger;
  return colors.warning || colors.primary;
};

const ReservationCard = ({ item, index, colors, styles, cancellingId, onCancel }) => {
  const entrance = useRef(new Animated.Value(0)).current;
  const press = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.timing(entrance, {
      toValue: 1,
      duration: 480,
      delay: Math.min(index * 85, 500),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [entrance, index]);

  const pressIn = () => Animated.spring(press, { toValue: 0.985, useNativeDriver: true, speed: 24 }).start();
  const pressOut = () => Animated.spring(press, { toValue: 1, useNativeDriver: true, speed: 20 }).start();
  const statusColor = getStatusColor(item.status, colors);

  return (
    <Animated.View
      style={[
        styles.cardWrap,
        {
          opacity: entrance,
          transform: [
            { translateY: entrance.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) },
            { scale: press },
          ],
        },
      ]}
    >
      <TouchableOpacity activeOpacity={1} onPressIn={pressIn} onPressOut={pressOut}>
        <View style={styles.card}>
          <View style={styles.cardTopLine} />
          <View style={styles.cardHeader}>
            <View style={styles.bookIcon}><Text style={styles.bookIconText}>▤</Text></View>
            <View style={styles.titleWrap}>
              <Text style={styles.eyebrow}>YÊU CẦU ĐẶT TRƯỚC</Text>
              <Text style={styles.bookTitle}>{getBookTitle(item)}</Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.label}>Ngày yêu cầu</Text>
            <Text style={styles.value}>
              {item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : 'Chưa cập nhật'}
            </Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.label}>Trạng thái</Text>
            <View style={[styles.statusPill, { borderColor: statusColor + '66', backgroundColor: statusColor + '18' }]}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={[styles.statusText, { color: statusColor }]}>{getStatus(item.status)}</Text>
            </View>
          </View>

          {['pending', 'approved'].includes(item.status) && (
            <TouchableOpacity
              style={[styles.cancelButton, cancellingId === item._id && styles.cancelButtonDisabled]}
              disabled={cancellingId === item._id}
              onPress={() => onCancel(item)}
              activeOpacity={0.78}
            >
              {cancellingId === item._id ? (
                <ActivityIndicator size="small" color={colors.danger} />
              ) : (
                <Text style={styles.cancelText}>HỦY YÊU CẦU</Text>
              )}
            </TouchableOpacity>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const MyReservationsScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const headerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headerAnim, {
      toValue: 1,
      duration: 550,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [headerAnim]);

  const loadReservations = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const result = await apiRequest('/reservations');
      setReservations(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.message || 'Không thể tải yêu cầu đặt trước.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadReservations();
  }, [loadReservations]);

  const performCancellation = async (item) => {
    try {
      setCancellingId(item._id);
      await apiRequest(`/reservations/${item._id}`, {
        method: 'PUT',
        body: JSON.stringify({ status: 'cancelled' }),
      });
      if (Platform.OS === 'web') {
        globalThis.alert('Yêu cầu đặt trước đã được hủy thành công.');
      } else {
        Alert.alert('Thành công', 'Yêu cầu đặt trước đã được hủy.');
      }
      await loadReservations();
    } catch (err) {
      if (Platform.OS === 'web') {
        globalThis.alert(err.message || 'Không thể hủy yêu cầu.');
      } else {
        Alert.alert('Không thể hủy', err.message);
      }
    } finally {
      setCancellingId(null);
    }
  };

  const cancelReservation = (item) => {
    if (Platform.OS === 'web') {
      const confirmed = globalThis.confirm(
        `Bạn có chắc chắn muốn hủy yêu cầu đặt trước "${getBookTitle(item)}"?`
      );
      if (confirmed) performCancellation(item);
      return;
    }
    Alert.alert('Hủy yêu cầu đặt trước', 'Bạn có chắc chắn muốn hủy yêu cầu này?', [
      { text: 'Không', style: 'cancel' },
      { text: 'Hủy yêu cầu', style: 'destructive', onPress: () => performCancellation(item) },
    ]);
  };

  const renderReservation = ({ item, index }) => (
    <ReservationCard
      item={item}
      index={index}
      colors={colors}
      styles={styles}
      cancellingId={cancellingId}
      onCancel={cancelReservation}
    />
  );

  if (loading && reservations.length === 0) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>ĐANG TẢI YÊU CẦU...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.headingBlock,
          {
            opacity: headerAnim,
            transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
          },
        ]}
      >
        <View style={styles.headingAccent} />
        <Text style={styles.kicker}>LIBRARY SERVICE / READER</Text>
        <Text style={styles.heading}>ĐẶT TRƯỚC SÁCH</Text>
        <Text style={styles.subtitle}>Theo dõi và quản lý các yêu cầu đặt trước của bạn.</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{reservations.length}</Text>
            <Text style={styles.summaryLabel}>TỔNG YÊU CẦU</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{reservations.filter((item) => item.status === 'pending').length}</Text>
            <Text style={styles.summaryLabel}>ĐANG CHỜ</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{reservations.filter((item) => item.status === 'approved').length}</Text>
            <Text style={styles.summaryLabel}>ĐÃ DUYỆT</Text>
          </View>
        </View>
      </Animated.View>

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity onPress={loadReservations} style={styles.retryButton}>
            <Text style={styles.retry}>THỬ LẠI</Text>
          </TouchableOpacity>
        </View>
      )}

      {!error && (
        <FlatList
          data={reservations}
          keyExtractor={(item) => item._id}
          renderItem={renderReservation}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          onRefresh={loadReservations}
          refreshing={loading}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>▣</Text>
              <Text style={styles.emptyTitle}>CHƯA CÓ YÊU CẦU ĐẶT TRƯỚC</Text>
              <Text style={styles.empty}>Khi bạn đặt trước sách, thông tin sẽ xuất hiện tại đây.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 16, paddingTop: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  loadingText: { color: colors.textSecondary, fontSize: 10, fontWeight: '700', letterSpacing: 2, marginTop: 13 },
  headingBlock: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 16, padding: 17, marginBottom: 17, overflow: 'hidden' },
  headingAccent: { position: 'absolute', top: 0, left: 0, width: 4, height: '100%', backgroundColor: colors.primary },
  kicker: { color: colors.textSecondary, fontSize: 9, fontWeight: '700', letterSpacing: 2, marginBottom: 7 },
  heading: { color: colors.primary, fontSize: 21, fontWeight: '900', letterSpacing: 0.7 },
  subtitle: { color: colors.textSecondary, fontSize: 12, lineHeight: 18, marginTop: 7 },
  summaryRow: { flexDirection: 'row', gap: 8, marginTop: 16 },
  summaryCard: { flex: 1, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, borderRadius: 10, paddingVertical: 10, paddingHorizontal: 7, alignItems: 'center' },
  summaryNumber: { color: colors.primary, fontSize: 20, fontWeight: '900' },
  summaryLabel: { color: colors.textSecondary, fontSize: 8, fontWeight: '700', letterSpacing: 0.5, marginTop: 4, textAlign: 'center' },
  list: { paddingBottom: 28, flexGrow: 1 },
  cardWrap: { marginBottom: 13 },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 15, overflow: 'hidden' },
  cardTopLine: { position: 'absolute', top: 0, left: 15, right: 15, height: 2, backgroundColor: colors.primary, opacity: 0.8 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 13 },
  bookIcon: { width: 42, height: 48, borderRadius: 8, backgroundColor: colors.background, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  bookIconText: { color: colors.primary, fontSize: 22, fontWeight: 'bold' },
  titleWrap: { flex: 1 },
  eyebrow: { color: colors.textSecondary, fontSize: 8, fontWeight: '700', letterSpacing: 1.2, marginBottom: 5 },
  bookTitle: { color: colors.text, fontSize: 15, fontWeight: '800', lineHeight: 21 },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: colors.border },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10, borderTopWidth: 1, borderTopColor: colors.border },
  label: { color: colors.textSecondary, fontSize: 11 },
  value: { color: colors.text, fontSize: 11, fontWeight: '600' },
  statusPill: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 5 },
  statusDot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  statusText: { fontSize: 10, fontWeight: '800' },
  cancelButton: { marginTop: 14, paddingVertical: 11, borderWidth: 1, borderColor: colors.danger, borderRadius: 8, alignItems: 'center', backgroundColor: colors.danger + '0D' },
  cancelButtonDisabled: { opacity: 0.55 },
  cancelText: { color: colors.danger, fontSize: 10, fontWeight: '900', letterSpacing: 1 },
  emptyCard: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 25, marginTop: 12 },
  emptyIcon: { color: colors.primary, fontSize: 32, marginBottom: 12 },
  emptyTitle: { color: colors.primary, fontSize: 11, fontWeight: '900', letterSpacing: 0.8, textAlign: 'center' },
  empty: { color: colors.textSecondary, textAlign: 'center', fontSize: 12, lineHeight: 19, marginTop: 9 },
  errorBox: { alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.danger, borderRadius: 12, padding: 18, marginTop: 12 },
  errorText: { color: colors.danger, textAlign: 'center', fontSize: 12 },
  retryButton: { marginTop: 12, borderWidth: 1, borderColor: colors.primary, borderRadius: 7, paddingHorizontal: 18, paddingVertical: 9 },
  retry: { color: colors.primary, fontWeight: '900', fontSize: 10, letterSpacing: 1 },
});

export default MyReservationsScreen;
