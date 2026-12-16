import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  Easing,
} from 'react-native';

import { apiRequest } from '../services/api';
import { syncDueReminders } from '../services/notifications';
import { useTheme } from '../context/ThemeContext';

const MyBorrowsScreen = () => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [records, setRecords] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [dates, setDates] = useState({});
  const [loading, setLoading] = useState(true);
  const [submittingId, setSubmittingId] = useState(null);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const headerAnim = useRef(new Animated.Value(0)).current;
  const glowAnim = useRef(new Animated.Value(0)).current;
  const cardAnims = useRef([]);
  const cardScales = useRef([]);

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

  useEffect(() => {
    headerAnim.setValue(0);
    Animated.timing(headerAnim, {
      toValue: 1, duration: 620, easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const glow = Animated.loop(Animated.sequence([
      Animated.timing(glowAnim, { toValue: 1, duration: 2100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(glowAnim, { toValue: 0, duration: 2100, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    glow.start();
    return () => { glow.stop(); };
  }, [headerAnim, glowAnim]);

  useEffect(() => {
    cardAnims.current = records.map(() => new Animated.Value(0));
    cardScales.current = records.map(() => new Animated.Value(1));
    if (records.length) {
      Animated.stagger(135, cardAnims.current.map((anim) => Animated.timing(anim, {
        toValue: 1, duration: 520, easing: Easing.out(Easing.back(1.15)), useNativeDriver: true,
      }))).start();
    }
  }, [records]);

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

    const cardIndex = records.findIndex((record) => record._id === item._id);
    const cardAnim = cardAnims.current[cardIndex] || new Animated.Value(1);
    const cardScale = cardScales.current[cardIndex] || new Animated.Value(1);

    const animatePress = (pressed) => Animated.spring(cardScale, {
      toValue: pressed ? 0.975 : 1, speed: 22, bounciness: 8, useNativeDriver: true,
    }).start();

    return (
      <Animated.View style={[styles.cardAnimated, { opacity: cardAnim, transform: [
        { translateY: cardAnim.interpolate({ inputRange: [0, 1], outputRange: [34, 0] }) },
        { scale: cardScale },
      ] }]}>
      <View style={styles.card}>
        <Animated.View pointerEvents="none" style={[styles.cardGlow, { opacity: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.035, 0.13] }), transform: [{ scale: glowAnim.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1.08] }) }] }]} />
        <View style={styles.cardTopLine} />
        <Text style={styles.cardEyebrow}>LIBRARY SERVICE  •  BORROW RECORD</Text>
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
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPressIn={() => animatePress(true)}
              onPressOut={() => animatePress(false)}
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
      </Animated.View>
    );
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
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
      <Animated.View style={{ opacity: headerAnim, transform: [{ translateY: headerAnim.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) }] }}>
      <View style={styles.headingRow}>
        <View style={styles.headingMark}><Text style={styles.headingMarkText}>◷</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.heading}>PHIẾU MƯỢN CỦA TÔI</Text>
          <Text style={styles.kicker}>YOUR READING JOURNEY</Text>
        </View>
        <Text style={styles.liveTag}>READER</Text>
      </View>
      <Text style={styles.subtitle}>
        Theo dõi sách và gửi yêu cầu gia hạn
      </Text>
      <View style={styles.goldDivider} />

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

      </Animated.View>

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

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1, backgroundColor: colors.background, paddingHorizontal: 18, paddingTop: 18,
  },
  headingRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
  headingMark: { width: 42, height: 42, borderRadius: 13, borderWidth: 1, borderColor: colors.primary, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  headingMarkText: { color: colors.primary, fontSize: 24, fontWeight: 'bold' },
  kicker: { color: colors.textSecondary, fontSize: 9, letterSpacing: 2, marginTop: 3 },
  liveTag: { color: colors.primary, borderWidth: 1, borderColor: colors.border, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 5, fontSize: 9, fontWeight: 'bold', letterSpacing: 1 },
  goldDivider: { height: 1, backgroundColor: colors.primary, opacity: 0.55, marginBottom: 15 },
  cardAnimated: { marginBottom: 15 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
    padding: 20,
  },
  heading: { color: colors.primary, fontSize: 18, fontWeight: '900', letterSpacing: 0.6 },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 12,
    marginTop: 7,
    marginBottom: 18,
  },
  card: { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 15, padding: 17, overflow: 'hidden', shadowColor: colors.primary, shadowOpacity: 0.12, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 3 },
  cardGlow: { position: 'absolute', top: -45, right: -35, width: 150, height: 150, borderRadius: 75, backgroundColor: colors.primary },
  cardTopLine: { height: 2, width: 42, backgroundColor: colors.primary, borderRadius: 2, marginBottom: 11 },
  cardEyebrow: { color: colors.textSecondary, fontSize: 8, letterSpacing: 1.5, marginBottom: 7 },
  bookTitle: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 0.2,
    marginBottom: 14,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
  },
  value: {
    color: colors.text,
    fontSize: 12,
  },
  status: {
    color: colors.success,
    fontSize: 12,
    fontWeight: 'bold',
  },
  overdue: {
    color: colors.danger,
    fontWeight: 'bold',
  },
  renewalBox: {
    marginTop: 17,
  },
  input: {
    backgroundColor: colors.surfaceLight,
    color: colors.text,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 6,
    padding: 12,
    marginTop: 9,
    marginBottom: 10,
  },
  renewButton: {
    backgroundColor: colors.primary,
    padding: 13,
    borderRadius: 9,
    alignItems: 'center',
    shadowColor: colors.primary, shadowOpacity: 0.25, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 3,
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
    color: colors.warning,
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
    borderColor: colors.success,
  },
  errorBox: {
    backgroundColor: '#351d1d',
    borderColor: colors.danger,
  },
  messageText: {
    fontSize: 13,
    lineHeight: 20,
  },
  successText: {
    color: colors.success,
  },
  errorText: {
    color: colors.danger,
  },
  empty: {
    color: colors.textSecondary,
    textAlign: 'center',
    marginTop: 45,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
  },
  retry: {
    color: colors.primary,
    marginTop: 15,
    fontWeight: 'bold',
  },
});

export default MyBorrowsScreen;
