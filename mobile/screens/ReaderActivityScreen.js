import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const FILTERS = [
  { key: 'all', label: 'TẤT CẢ' },
  { key: 'borrow', label: 'MƯỢN & TRẢ' },
  { key: 'reservation', label: 'ĐẶT TRƯỚC' },
  { key: 'renewal', label: 'GIA HẠN' },
];

const RESERVATION_STATUS = {
  pending: 'Đang chờ duyệt', approved: 'Đã duyệt', rejected: 'Bị từ chối',
  cancelled: 'Đã hủy', fulfilled: 'Đã bàn giao sách',
};
const RENEWAL_STATUS = {
  pending: 'Đang chờ duyệt', processing: 'Đang xử lý',
  approved: 'Đã chấp nhận', rejected: 'Bị từ chối', cancelled: 'Đã hủy',
};

const getBookTitle = (record) => {
  const copy = record?.bookCopyId || record?.bookCopy;
  const book = copy?.bookId || copy?.book;
  return book?.title || record?.bookId?.title || record?.book?.title || 'Sách thư viện';
};
const formatDate = (value) => {
  if (!value) return 'Chưa cập nhật';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : date.toLocaleDateString('vi-VN');
};
const dayGap = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return Math.ceil((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000);
};

export default function ReaderActivityScreen() {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadActivity = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const [borrows, reservations, renewals] = await Promise.all([
        apiRequest('/borrow-records'),
        apiRequest('/reservations'),
        apiRequest('/renewals'),
      ]);
      const activity = [
        ...(Array.isArray(borrows) ? borrows : []).map((item) => ({
          id: `borrow-${item._id}`, type: 'borrow', raw: item,
          title: getBookTitle(item), date: item.createdAt || item.borrowDate,
          status: item.status === 'returned' ? 'Đã trả sách' : (item.isOverdue || (item.dueDate && new Date(item.dueDate) < new Date()) ? 'Quá hạn' : 'Đang mượn'),
          detail: item.status === 'returned' ? `Ngày trả: ${formatDate(item.returnDate)}` : `Hạn trả: ${formatDate(item.dueDate)}`,
          alert: item.status === 'active' && item.dueDate && new Date(item.dueDate) < new Date(),
        })),
        ...(Array.isArray(reservations) ? reservations : []).map((item) => ({
          id: `reservation-${item._id}`, type: 'reservation', raw: item,
          title: item.bookId?.title || item.book?.title || 'Sách thư viện',
          date: item.createdAt, status: RESERVATION_STATUS[item.status] || item.status || 'Chưa xác định',
          detail: item.bookCopyId?.copyCode ? `Mã bản sao: ${item.bookCopyId.copyCode}` : 'Yêu cầu đặt trước',
          alert: item.status === 'rejected',
        })),
        ...(Array.isArray(renewals) ? renewals : []).map((item) => ({
          id: `renewal-${item._id}`, type: 'renewal', raw: item,
          title: getBookTitle(item.borrowRecordId || {}), date: item.createdAt,
          status: RENEWAL_STATUS[item.status] || item.status || 'Chưa xác định',
          detail: `Hạn mới đề nghị: ${formatDate(item.requestedDueDate)}`,
          alert: item.status === 'rejected',
        })),
      ];
      activity.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
      setItems(activity);
    } catch (e) {
      setError(e?.message || 'Không thể tải hoạt động của bạn.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadActivity(); }, [loadActivity]);

  const summary = useMemo(() => {
    const activeBorrows = items.filter((x) => x.type === 'borrow' && x.raw.status === 'active');
    return {
      total: items.length,
      overdue: activeBorrows.filter((x) => x.alert).length,
      pending: items.filter((x) => (x.type === 'reservation' || x.type === 'renewal') && ['pending', 'processing'].includes(x.raw.status)).length,
      upcoming: activeBorrows.filter((x) => {
        const gap = dayGap(x.raw.dueDate);
        return gap !== null && gap >= 0 && gap <= 3;
      }).length,
    };
  }, [items]);

  const visibleItems = filter === 'all' ? items : items.filter((x) => x.type === filter);

  const typeLabel = (type) => type === 'borrow' ? 'MƯỢN & TRẢ' : type === 'reservation' ? 'ĐẶT TRƯỚC' : 'GIA HẠN';
  const typeIcon = (type) => type === 'borrow' ? '▤' : type === 'reservation' ? '▣' : '↻';

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadActivity(true)} tintColor={colors.primary} />}
    >
      <Text style={styles.eyebrow}>READER • ACTIVITY CENTER</Text>
      <Text style={styles.heading}>HOẠT ĐỘNG CỦA TÔI</Text>
      <Text style={styles.description}>Theo dõi mượn trả, đặt trước và các yêu cầu gia hạn trong thư viện.</Text>

      <View style={styles.summaryGrid}>
        <Metric label="TỔNG HOẠT ĐỘNG" value={summary.total} colors={colors} />
        <Metric label="SẮP ĐẾN HẠN (3 NGÀY)" value={summary.upcoming} colors={colors} />
        <Metric label="ĐANG CHỜ XỬ LÝ" value={summary.pending} colors={colors} />
        <Metric label="PHIẾU QUÁ HẠN" value={summary.overdue} colors={colors} danger={summary.overdue > 0} />
      </View>

      <View style={styles.reminderPanel}>
        <Text style={styles.reminderTitle}>NHẮC NHỞ THƯ VIỆN</Text>
        <Text style={styles.reminderText}>
          {summary.overdue > 0
            ? `Bạn đang có ${summary.overdue} phiếu mượn quá hạn. Vui lòng kiểm tra và liên hệ thư viện để xử lý.`
            : summary.upcoming > 0
              ? `Bạn có ${summary.upcoming} phiếu mượn sắp đến hạn trong 3 ngày tới. Hãy chuẩn bị trả sách đúng hạn.`
              : 'Kiểm tra hạn trả định kỳ để luôn chủ động với các sách đang mượn.'}
        </Text>
      </View>

      <Text style={styles.sectionTitle}>DÒNG THỜI GIAN HOẠT ĐỘNG</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
        {FILTERS.map((item) => (
          <TouchableOpacity key={item.key} onPress={() => setFilter(item.key)} activeOpacity={0.8}
            style={[styles.filterChip, filter === item.key && styles.filterActive]}>
            <Text style={[styles.filterText, filter === item.key && styles.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={styles.state}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.muted}>Đang tải hoạt động...</Text></View>
      ) : error ? (
        <View style={styles.state}><Text style={styles.error}>{error}</Text><TouchableOpacity onPress={() => loadActivity()} style={styles.retry}><Text style={styles.retryText}>THỬ LẠI</Text></TouchableOpacity></View>
      ) : visibleItems.length ? visibleItems.map((item) => (
        <View key={item.id} style={[styles.activityCard, item.alert && styles.alertCard]}>
          <View style={styles.cardTop}>
            <View style={styles.typePill}><Text style={styles.typeIcon}>{typeIcon(item.type)}</Text><Text style={styles.typeText}>{typeLabel(item.type)}</Text></View>
            <Text style={styles.date}>{formatDate(item.date)}</Text>
          </View>
          <Text style={styles.bookTitle}>{item.title}</Text>
          <View style={styles.cardBottom}>
            <View style={styles.statusWrap}><View style={[styles.statusDot, item.alert && styles.alertDot]} /><Text style={[styles.status, item.alert && styles.alertText]}>{item.status}</Text></View>
            <Text style={styles.detail}>{item.detail}</Text>
          </View>
        </View>
      )) : (
        <View style={styles.state}><Text style={styles.emptyTitle}>CHƯA CÓ HOẠT ĐỘNG</Text><Text style={styles.muted}>Các yêu cầu và phiếu mượn của bạn sẽ xuất hiện tại đây.</Text></View>
      )}
      <Text style={styles.note}>Thông tin được tổng hợp trực tiếp từ các phiếu mượn, yêu cầu đặt trước và gia hạn của tài khoản đang đăng nhập.</Text>
      <Text style={styles.footer}>LIBRARY SERVICE • READER PORTAL</Text>
    </ScrollView>
  );
}

function Metric({ label, value, colors, danger }) {
  const s = makeStyles(colors);
  return <View style={s.metric}><Text style={[s.metricValue, danger && s.danger]}>{value}</Text><Text style={s.metricLabel}>{label}</Text></View>;
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 16, paddingBottom: 35 },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.8 },
    heading: { color: c.text, fontSize: 23, fontWeight: '900', letterSpacing: 0.7, marginTop: 7 },
    description: { color: c.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 7, marginBottom: 16 },
    summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 13 },
    metric: { width: '48%', flexGrow: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 13, padding: 13 },
    metricValue: { color: c.primary, fontSize: 25, fontWeight: '900' }, metricLabel: { color: c.textSecondary, fontSize: 8, fontWeight: '900', letterSpacing: 0.55, marginTop: 4 }, danger: { color: c.danger },
    reminderPanel: { backgroundColor: c.cardAccent || c.surface, borderWidth: 1, borderColor: c.primary, borderRadius: 14, padding: 15, marginBottom: 20 },
    reminderTitle: { color: c.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginBottom: 7 }, reminderText: { color: c.text, fontSize: 11, lineHeight: 18 },
    sectionTitle: { color: c.text, fontSize: 13, fontWeight: '900', letterSpacing: 0.7, marginBottom: 11 },
    filters: { gap: 8, paddingBottom: 13 }, filterChip: { borderWidth: 1, borderColor: c.border, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 9, backgroundColor: c.surface }, filterActive: { backgroundColor: c.primary, borderColor: c.primary }, filterText: { color: c.textSecondary, fontSize: 9, fontWeight: '900' }, filterTextActive: { color: '#17130b' },
    activityCard: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 14, marginBottom: 10 }, alertCard: { borderColor: c.danger },
    cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }, typePill: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: c.cardAccent || c.input, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 6 }, typeIcon: { color: c.primary, fontSize: 12 }, typeText: { color: c.primary, fontSize: 8, fontWeight: '900', letterSpacing: 0.5 }, date: { color: c.textSecondary, fontSize: 9 },
    bookTitle: { color: c.text, fontSize: 14, fontWeight: '800', marginTop: 13, marginBottom: 11 }, cardBottom: { borderTopWidth: 1, borderTopColor: c.border, paddingTop: 10, gap: 6 }, statusWrap: { flexDirection: 'row', alignItems: 'center', gap: 7 }, statusDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: c.success }, alertDot: { backgroundColor: c.danger }, status: { color: c.success, fontSize: 10, fontWeight: '900' }, alertText: { color: c.danger }, detail: { color: c.textSecondary, fontSize: 10 },
    state: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 24, alignItems: 'center', marginTop: 5 }, muted: { color: c.textSecondary, fontSize: 11, textAlign: 'center', lineHeight: 18, marginTop: 8 }, error: { color: c.danger, fontSize: 12, textAlign: 'center' }, emptyTitle: { color: c.primary, fontSize: 11, fontWeight: '900', letterSpacing: 1 }, retry: { borderWidth: 1, borderColor: c.primary, borderRadius: 9, paddingHorizontal: 20, paddingVertical: 9, marginTop: 13 }, retryText: { color: c.primary, fontSize: 10, fontWeight: '900' }, note: { color: c.textSecondary, fontSize: 9, lineHeight: 15, marginTop: 12 }, footer: { color: c.textSecondary, textAlign: 'center', fontSize: 8, letterSpacing: 1, marginTop: 18 },
  });
}
