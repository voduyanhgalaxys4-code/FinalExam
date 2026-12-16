import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
} from 'react-native';

import { apiRequest } from '../services/api';
import CustomButton from '../components/CustomButton';
import { useTheme } from '../context/ThemeContext';
import { isBookSaved, saveBook, removeBook } from '../services/readingList';

const BookDetailScreen = ({ route }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const { book } = route.params;

  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    isBookSaved(book._id).then((value) => { if (active) setSaved(value); });
    return () => { active = false; };
  }, [book._id]);

  const handleToggleSaved = async () => {
    if (saving) return;
    try {
      setSaving(true);
      if (saved) { await removeBook(book._id); setSaved(false); }
      else { await saveBook(book); setSaved(true); }
    } catch (error) {
      setMessage(error.message || 'Không thể cập nhật tủ sách.');
      setMessageType('error');
    } finally { setSaving(false); }
  };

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
          title={saving ? 'ĐANG CẬP NHẬT...' : saved ? '✓ ĐÃ LƯU TRONG TỦ SÁCH' : '☆ LƯU VÀO TỦ SÁCH'}
          onPress={handleToggleSaved}
          loading={saving}
          disabled={saving}
        />

        <View style={{ height: 12 }} />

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

const createStyles = (colors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  cover: {
    margin: 20,
    padding: 35,
    minHeight: 220,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.cardAccent,
    borderWidth: 1,
    borderColor: colors.primaryDark,
    borderRadius: 8,
  },
  coverIcon: {
    color: colors.primary,
    fontSize: 55,
    marginBottom: 15,
  },
  coverTitle: {
    color: colors.primary,
    fontSize: 21,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  coverAuthor: {
    color: colors.textSecondary,
    fontSize: 13,
    marginTop: 12,
  },
  content: {
    padding: 20,
    paddingTop: 5,
  },
  heading: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 18,
  },
  infoRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  label: {
    color: colors.textSecondary,
    fontSize: 12,
    marginBottom: 6,
  },
  value: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '500',
  },
  notice: {
    backgroundColor: colors.cardAccent,
    padding: 16,
    borderRadius: 7,
    marginVertical: 22,
  },
  noticeTitle: {
    color: colors.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  noticeText: {
    color: colors.textSecondary,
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
});

export default BookDetailScreen;
