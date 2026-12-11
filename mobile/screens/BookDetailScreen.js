import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { apiRequest } from '../services/api';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/theme';

const BookDetailScreen = ({ route }) => {
  const { book } = route.params;

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleReservation = async () => {
    if (loading || submitted) return;

    try {
      setLoading(true);
      setMessage('');
      setMessageType('');

      const result = await apiRequest('/reservations', {
        method: 'POST',
        body: JSON.stringify({
          bookId: book._id,
        }),
      });

      setSubmitted(true);
      setMessage(
        result.message ||
          'Yêu cầu đặt trước đã được gửi đến thư viện.'
      );
      setMessageType('success');
    } catch (error) {
      setMessage(error.message || 'Không thể gửi yêu cầu đặt trước.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.cover}>
        <Text style={styles.coverIcon}>📖</Text>
        <Text style={styles.coverTitle}>{book.title}</Text>
        <Text style={styles.coverAuthor}>{book.author}</Text>
      </View>

      <View style={styles.content}>
        <Text style={styles.heading}>THÔNG TIN SÁCH</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Tên sách</Text>
          <Text style={styles.value}>{book.title}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Tác giả</Text>
          <Text style={styles.value}>{book.author}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Thể loại</Text>
          <Text style={styles.value}>
            {book.category || 'Chưa cập nhật'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Nhà xuất bản</Text>
          <Text style={styles.value}>
            {book.publisher || 'Chưa cập nhật'}
          </Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Năm xuất bản</Text>
          <Text style={styles.value}>
            {book.publishYear || 'Chưa cập nhật'}
          </Text>
        </View>

        <View style={styles.notice}>
          <Text style={styles.noticeTitle}>LƯU Ý</Text>
          <Text style={styles.noticeText}>
            Khi gửi yêu cầu, thư viện sẽ xem xét và xử lý
            việc giữ sách. Phiếu mượn chỉ được tạo khi nhân
            viên bàn giao sách cho bạn.
          </Text>
        </View>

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

        <CustomButton
          title={
            submitted
              ? 'ĐÃ GỬI YÊU CẦU'
              : 'GỬI YÊU CẦU ĐẶT TRƯỚC'
          }
          onPress={handleReservation}
          loading={loading}
          disabled={loading || submitted}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  cover: {
    margin: 20,
    padding: 35,
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#29251d',
    borderWidth: 1,
    borderColor: COLORS.primaryDark,
    borderRadius: 8,
  },
  coverIcon: {
    color: COLORS.primary,
    fontSize: 55,
    marginBottom: 15,
  },
  coverTitle: {
    color: COLORS.primary,
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  coverAuthor: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
  content: {
    padding: 20,
    paddingTop: 5,
  },
  heading: {
    color: COLORS.primary,
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 18,
  },
  infoRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  value: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '500',
  },
  notice: {
    backgroundColor: '#29251d',
    padding: 16,
    borderRadius: 7,
    marginVertical: 22,
  },
  noticeTitle: {
    color: COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  noticeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 20,
  },
  messageBox: {
    padding: 14,
    borderRadius: 7,
    marginBottom: 16,
    borderWidth: 1,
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
});

export default BookDetailScreen;
