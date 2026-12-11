import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
} from 'react-native';

import { apiRequest } from '../services/api';
import { COLORS } from '../constants/theme';

const MyReservationsScreen = () => {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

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

      if (confirmed) {
        performCancellation(item);
      }
      return;
    }

    Alert.alert(
      'Hủy yêu cầu đặt trước',
      'Bạn có chắc chắn muốn hủy yêu cầu này?',
      [
        { text: 'Không', style: 'cancel' },
        {
          text: 'Hủy yêu cầu',
          style: 'destructive',
          onPress: () => performCancellation(item),
        },
      ]
    );
  };

  const renderReservation = ({ item }) => (
    <View style={styles.card}>
      <Text style={styles.bookTitle}>{getBookTitle(item)}</Text>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Ngày yêu cầu</Text>
        <Text style={styles.value}>
          {item.createdAt
            ? new Date(item.createdAt).toLocaleDateString('vi-VN')
            : 'Chưa cập nhật'}
        </Text>
      </View>

      <View style={styles.infoRow}>
        <Text style={styles.label}>Trạng thái</Text>
        <Text
          style={[
            styles.status,
            item.status === 'rejected' && styles.danger,
            item.status === 'approved' && styles.success,
          ]}
        >
          {getStatus(item.status)}
        </Text>
      </View>

      {['pending', 'approved'].includes(item.status) && (
        <TouchableOpacity
          style={styles.cancelButton}
          disabled={cancellingId === item._id}
          onPress={() => cancelReservation(item)}
        >
          <Text style={styles.cancelText}>
            {cancellingId === item._id ? 'ĐANG HỦY...' : 'HỦY YÊU CẦU'}
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>YÊU CẦU ĐẶT TRƯỚC</Text>

      <Text style={styles.subtitle}>
        Theo dõi tình trạng đặt trước sách
      </Text>

      {!!error && (
        <View style={styles.errorBox}>
          <Text style={styles.danger}>{error}</Text>
          <TouchableOpacity onPress={loadReservations}>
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
          onRefresh={loadReservations}
          refreshing={loading}
          ListEmptyComponent={
            <Text style={styles.empty}>
              Bạn chưa có yêu cầu đặt trước nào.
            </Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 18,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  heading: {
    color: COLORS.primary,
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 7,
    marginBottom: 20,
  },
  list: {
    paddingBottom: 25,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 17,
    marginBottom: 13,
  },
  bookTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 13,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 9,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  value: {
    color: COLORS.text,
    fontSize: 12,
  },
  status: {
    color: COLORS.warning,
    fontSize: 12,
    fontWeight: 'bold',
  },
  success: {
    color: COLORS.success,
  },
  danger: {
    color: COLORS.danger,
    fontSize: 12,
  },
  cancelButton: {
    marginTop: 14,
    padding: 11,
    borderWidth: 1,
    borderColor: COLORS.danger,
    borderRadius: 5,
    alignItems: 'center',
  },
  cancelText: {
    color: COLORS.danger,
    fontSize: 11,
    fontWeight: 'bold',
  },
  empty: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 45,
  },
  errorBox: {
    alignItems: 'center',
    marginTop: 30,
  },
  retry: {
    color: COLORS.primary,
    fontWeight: 'bold',
    marginTop: 14,
  },
});

export default MyReservationsScreen;
