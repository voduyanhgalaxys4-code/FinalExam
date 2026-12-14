import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { apiRequest } from '../services/api';
import { syncDueReminders } from '../services/notifications';
import { COLORS } from '../constants/theme';

const MyBorrowsScreen = () => {
  const [records, setRecords] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [dates, setDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const [borrowData, renewalData] = await Promise.all([
        apiRequest('/borrow-records'),
        apiRequest('/renewals'),
      ]);

      const borrowList = Array.isArray(borrowData) ? borrowData : [];

      setRecords(borrowList);
      setRenewals(Array.isArray(renewalData) ? renewalData : []);

      // Đặt thông báo nhắc hạn trả cho các phiếu đang mượn
      syncDueReminders(
        borrowList
          .filter((record) => record.status === 'active' && record.dueDate)
          .map((record) => {
            const copy = record.bookCopyId || record.bookCopy;
            const book = copy?.bookId || copy?.book;

            return {
              id: record._id,
              title: book?.title || record.bookTitle || 'Sách thư viện',
              dueDate: record.dueDate,
            };
          })
      );
    } catch (err) {
      setError(err.message || 'Không thể tải phiếu mượn.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const showMessage = (text, type) => {
    setMessage(text);
    setMessageType(type);
  };

  const formatDate = (value) => {
    if (!value) return 'Chưa cập nhật';
    return new Date(value).toLocaleDateString('vi-VN');
  };

  const getBookTitle = (record) => {
    const copy = record.bookCopyId || record.bookCopy;
    const book = copy?.bookId || copy?.book;

    return book?.title || record.bookTitle || 'Sách thư viện';
  };

  const handleRenewal = async (record) => {
    if (submittingId) return;

    const requestedDueDate = dates[record._id];

    if (!requestedDueDate) {
      showMessage('Vui lòng nhập hạn trả mới.', 'error');
      return;
    }

    if (!/^\d{4}-\d{2}-\d{2}$/.test(requestedDueDate)) {
      showMessage('Nhập ngày theo định dạng YYYY-MM-DD.', 'error');
      return;
    }

    const parsedDate = new Date(`${requestedDueDate}T12:00:00`);

    if (
      Number.isNaN(parsedDate.getTime()) ||
      `${parsedDate.getFullYear()}-${String(parsedDate.getMonth() + 1).padStart(2, '0')}-${String(parsedDate.getDate()).padStart(2, '0')}` !== requestedDueDate
    ) {
      showMessage('Ngày không hợp lệ. Vui lòng kiểm tra lại.', 'error');
      return;
    }

    try {
      setSubmittingId(record._id);
      setMessage('');

      const result = await apiRequest('/renewals', {
        method: 'POST',
        body: JSON.stringify({
          borrowRecordId: record._id,
          requestedDueDate: parsedDate.toISOString(),
        }),
      });

      setDates((current) => ({
        ...current,
        [record._id]: '',
      }));

      showMessage(
        result.message || 'Yêu cầu gia hạn đã được gửi thành công.',
        'success'
      );

      await loadData();
    } catch (err) {
      showMessage(
        err.message || 'Không thể gửi yêu cầu gia hạn.',
        'error'
      );
    } finally {
      setSubmittingId(null);
    }
  };

  const renderRecord = ({ item }) => {
    const isActive = item.status === 'active';

    const isOverdue =
      isActive &&
      item.dueDate &&
      new Date(item.dueDate) < new Date();

    const hasPendingRenewal = renewals.some((request) => {
      const borrowId =
        request.borrowRecordId?._id || request.borrowRecordId;

      return (
        String(borrowId) === String(item._id) &&
        ['pending', 'processing'].includes(request.status)
      );
    });

    return (
      <View style={styles.card}>
        <Text style={styles.bookTitle}>{getBookTitle(item)}</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Ngày mượn</Text>
          <Text style={styles.value}>
            {formatDate(item.borrowDate)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Hạn trả</Text>
          <Text style={[styles.value, isOverdue && styles.overdue]}>
            {formatDate(item.dueDate)}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Trạng thái</Text>
          <Text style={[styles.status, isOverdue && styles.overdue]}>
            {isOverdue
              ? 'Quá hạn'
              : isActive
                ? 'Đang mượn'
                : 'Đã trả'}
          </Text>
        </View>

{isActive &&
  !hasPendingRenewal &&
  !renewals.some((request) => {
    const borrowId =
      request.borrowRecordId?._id || request.borrowRecordId;

    return (
      String(borrowId) === String(item._id) &&
      request.status === 'approved'
    );
  }) && (
          <View style={styles.renewalBox}>
            <Text style={styles.label}>
              HẠN TRẢ MỚI (YYYY-MM-DD)
            </Text>

            <TextInput
              style={styles.input}
              value={dates[item._id] || ''}
              onChangeText={(value) =>
                setDates((current) => ({
                  ...current,
                  [item._id]: value,
                }))
              }
              placeholder="Ví dụ: 2027-01-20"
              placeholderTextColor={COLORS.textSecondary}
              autoCapitalize="none"
            />

            <TouchableOpacity
              style={[
                styles.renewButton,
                submittingId === item._id && styles.disabledButton,
              ]}
              onPress={() => handleRenewal(item)}
              disabled={submittingId !== null}
            >
              <Text style={styles.renewButtonText}>
                {submittingId === item._id
                  ? 'ĐANG GỬI...'
                  : 'GỬI YÊU CẦU GIA HẠN'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {hasPendingRenewal && (
          <Text style={styles.pending}>
            Đang có yêu cầu gia hạn chờ xử lý.
          </Text>
        )}
      </View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity onPress={loadData}>
          <Text style={styles.retry}>THỬ LẠI</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.heading}>PHIẾU MƯỢN CỦA TÔI</Text>

      <Text style={styles.subtitle}>
        Theo dõi sách và gửi yêu cầu gia hạn
      </Text>

      {message !== '' && (
        <View
          style={[
            styles.messageBox,
            messageType === 'success'
              ? styles.successBox
              : styles.errorBox,
          ]}
        >
          <Text
            style={[
              styles.messageText,
              messageType === 'success'
                ? styles.successText
                : styles.errorText,
            ]}
          >
            {message}
          </Text>
        </View>
      )}

      <FlatList
        data={records}
        keyExtractor={(item) => item._id}
        renderItem={renderRecord}
        contentContainerStyle={styles.list}
        onRefresh={loadData}
        refreshing={loading}
        ListEmptyComponent={
          <Text style={styles.empty}>
            Bạn chưa có phiếu mượn nào.
          </Text>
        }
      />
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
    padding: 20,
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
    marginBottom: 18,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 17,
    marginBottom: 14,
  },
  bookTitle: {
    color: COLORS.primary,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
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
    color: COLORS.success,
    fontSize: 12,
    fontWeight: 'bold',
  },
  overdue: {
    color: COLORS.danger,
    fontWeight: 'bold',
  },
  renewalBox: {
    marginTop: 17,
  },
  input: {
    backgroundColor: COLORS.surfaceLight,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    padding: 12,
    marginTop: 9,
    marginBottom: 10,
  },
  renewButton: {
    backgroundColor: COLORS.primary,
    padding: 13,
    borderRadius: 6,
    alignItems: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  renewButtonText: {
    color: '#17130b',
    fontSize: 11,
    fontWeight: 'bold',
  },
  pending: {
    color: COLORS.warning,
    fontSize: 12,
    marginTop: 15,
  },
  messageBox: {
    padding: 13,
    borderRadius: 7,
    borderWidth: 1,
    marginBottom: 14,
  },
  successBox: {
    backgroundColor: '#183323',
    borderColor: COLORS.success,
  },
  errorBox: {
    backgroundColor: '#351d1d',
    borderColor: COLORS.danger,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 20,
  },
  successText: {
    color: COLORS.success,
  },
  errorText: {
    color: COLORS.danger,
  },
  empty: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 45,
  },
  error: {
    color: COLORS.danger,
    textAlign: 'center',
  },
  retry: {
    color: COLORS.primary,
    marginTop: 15,
    fontWeight: 'bold',
  },
});

export default MyBorrowsScreen;
