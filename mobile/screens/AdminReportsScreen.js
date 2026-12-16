import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const MONTHS = ['T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12'];
const isOverdue = item => item.status === 'active' && item.dueDate && new Date(item.dueDate) < new Date();
const safeArray = value => Array.isArray(value) ? value : [];

export default function AdminReportsScreen() {
  const { colors } = useTheme();
  const [books, setBooks] = useState([]);
  const [records, setRecords] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [renewals, setRenewals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const [bookData, recordData, reservationData, renewalData] = await Promise.all([
        apiRequest('/books'), apiRequest('/borrow-records'),
        apiRequest('/reservations'), apiRequest('/renewals'),
      ]);
      setBooks(safeArray(bookData));
      setRecords(safeArray(recordData));
      setReservations(safeArray(reservationData));
      setRenewals(safeArray(renewalData));
    } catch (e) {
      setError(e?.message || 'Không thể tải dữ liệu báo cáo.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const report = useMemo(() => {
    const active = records.filter(x => x.status === 'active');
    const returned = records.filter(x => x.status === 'returned');
    const overdue = active.filter(isOverdue);
    const pendingReservations = reservations.filter(x => x.status === 'pending');
    const pendingRenewals = renewals.filter(x => x.status === 'pending');
    const monthCounts = MONTHS.map((_, index) => records.filter(item => {
      if (!item.borrowDate) return false;
      const date = new Date(item.borrowDate);
      return date.getFullYear() === new Date().getFullYear() && date.getMonth() === index;
    }).length);
    const categoryMap = {};
    const titleMap = {};
    records.forEach(item => {
      const book = item.bookCopyId?.bookId;
      if (!book) return;
      const category = book.category || 'Khác';
      categoryMap[category] = (categoryMap[category] || 0) + 1;
      const title = book.title || 'Không rõ tên sách';
      titleMap[title] = (titleMap[title] || 0) + 1;
    });
    const topCategories = Object.entries(categoryMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    const topBooks = Object.entries(titleMap).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { active, returned, overdue, pendingReservations, pendingRenewals, monthCounts, topCategories, topBooks };
  }, [books, records, reservations, renewals]);

  const maxMonth = Math.max(1, ...report.monthCounts);
  const maxCategory = Math.max(1, ...report.topCategories.map(x => x[1]));
  const maxBook = Math.max(1, ...report.topBooks.map(x => x[1]));
  const s = makeStyles(colors);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}>
      <Text style={s.eyebrow}>LIBRARY SERVICE • ANALYTICS</Text>
      <Text style={s.heading}>BÁO CÁO & THỐNG KÊ</Text>
      <Text style={s.description}>Tổng hợp dữ liệu vận hành thư viện từ các danh sách hiện có. Kéo xuống để cập nhật báo cáo.</Text>

      {loading ? (
        <View style={s.state}><ActivityIndicator size="large" color={colors.primary} /><Text style={s.muted}>Đang tổng hợp dữ liệu...</Text></View>
      ) : error ? (
        <TouchableOpacity style={s.state} onPress={() => load()} activeOpacity={0.8}>
          <Text style={s.error}>{error}</Text><Text style={s.muted}>Chạm để tải lại báo cáo</Text>
        </TouchableOpacity>
      ) : (
        <>
          <View style={s.summaryGrid}>
            <Metric label="ĐẦU SÁCH" value={books.length} colors={colors} />
            <Metric label="TỔNG PHIẾU MƯỢN" value={records.length} colors={colors} />
            <Metric label="ĐANG MƯỢN" value={report.active.length} colors={colors} />
            <Metric label="ĐÃ TRẢ" value={report.returned.length} colors={colors} />
            <Metric label="QUÁ HẠN" value={report.overdue.length} colors={colors} danger />
            <Metric label="CHỜ ĐẶT TRƯỚC" value={report.pendingReservations.length} colors={colors} />
            <Metric label="CHỜ GIA HẠN" value={report.pendingRenewals.length} colors={colors} />
            <Metric label="TỔNG YÊU CẦU" value={reservations.length + renewals.length} colors={colors} />
          </View>

          <Section title={`LƯỢT MƯỢN THEO THÁNG • ${new Date().getFullYear()}`} colors={colors}>
            <View style={s.monthChart}>
              {report.monthCounts.map((value, index) => (
                <View key={MONTHS[index]} style={s.monthColumn}>
                  <Text style={s.barValue}>{value || ''}</Text>
                  <View style={s.barTrack}><View style={[s.monthBar, { height: `${Math.max(value ? 8 : 2, (value / maxMonth) * 100)}%` }]} /></View>
                  <Text style={s.monthLabel}>{MONTHS[index]}</Text>
                </View>
              ))}
            </View>
            <Text style={s.chartNote}>Số phiếu được tạo theo tháng trong năm hiện tại.</Text>
          </Section>

          <Section title="THỂ LOẠI ĐƯỢC MƯỢN NHIỀU" colors={colors}>
            {report.topCategories.length ? report.topCategories.map(([name, count]) => (
              <BarRow key={name} label={name} value={count} max={maxCategory} colors={colors} />
            )) : <Empty colors={colors} text="Chưa có dữ liệu thể loại từ lịch sử mượn." />}
          </Section>

          <Section title="ĐẦU SÁCH ĐƯỢC MƯỢN NHIỀU" colors={colors}>
            {report.topBooks.length ? report.topBooks.map(([name, count]) => (
              <BarRow key={name} label={name} value={count} max={maxBook} colors={colors} />
            )) : <Empty colors={colors} text="Chưa có dữ liệu mượn sách." />}
          </Section>
          <Text style={s.note}>Lưu ý: Báo cáo được tính từ dữ liệu API hiện có; không tạo dữ liệu mẫu và không thay đổi cơ sở dữ liệu.</Text>
        </>
      )}
      <Text style={s.footer}>LIBRARY SERVICE • ADMIN REPORTS</Text>
    </ScrollView>
  );
}

function Metric({ label, value, colors, danger }) {
  const styles = makeStyles(colors);
  return <View style={styles.metric}><Text style={[styles.metricValue, danger && styles.danger]}>{value}</Text><Text style={styles.metricLabel}>{label}</Text></View>;
}
function Section({ title, colors, children }) {
  const styles = makeStyles(colors);
  return <View style={styles.section}><Text style={styles.sectionTitle}>{title}</Text>{children}</View>;
}
function BarRow({ label, value, max, colors }) {
  const styles = makeStyles(colors);
  return <View style={styles.barRow}><View style={styles.barHeader}><Text style={styles.barName} numberOfLines={1}>{label}</Text><Text style={styles.barCount}>{value}</Text></View><View style={styles.horizontalTrack}><View style={[styles.horizontalBar, { width: `${(value / max) * 100}%` }]} /></View></View>;
}
function Empty({ colors, text }) { const styles = makeStyles(colors); return <Text style={styles.empty}>{text}</Text>; }

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 16, paddingBottom: 36 },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.8 },
    heading: { color: c.text, fontSize: 22, fontWeight: '900', letterSpacing: 0.7, marginTop: 7 },
    description: { color: c.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 7, marginBottom: 17 },
    summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 15 },
    metric: { width: '48%', flexGrow: 1, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 13, padding: 13 },
    metricValue: { color: c.primary, fontSize: 25, fontWeight: '900' }, metricLabel: { color: c.textSecondary, fontSize: 8, fontWeight: '900', letterSpacing: 0.65, marginTop: 4 }, danger: { color: c.danger },
    section: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 15, padding: 14, marginBottom: 12 },
    sectionTitle: { color: c.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 14 },
    monthChart: { height: 145, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', gap: 4 },
    monthColumn: { flex: 1, height: '100%', alignItems: 'center', justifyContent: 'flex-end' },
    barValue: { color: c.textSecondary, fontSize: 8, height: 13 }, barTrack: { height: 105, width: '72%', justifyContent: 'flex-end', backgroundColor: c.input, borderRadius: 5, overflow: 'hidden' },
    monthBar: { width: '100%', backgroundColor: c.primary, borderTopLeftRadius: 5, borderTopRightRadius: 5 }, monthLabel: { color: c.textSecondary, fontSize: 8, marginTop: 6 },
    chartNote: { color: c.textSecondary, fontSize: 9, marginTop: 10 }, barRow: { marginBottom: 13 }, barHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: 10, marginBottom: 6 },
    barName: { color: c.text, fontSize: 11, fontWeight: '700', flex: 1 }, barCount: { color: c.primary, fontSize: 11, fontWeight: '900' },
    horizontalTrack: { height: 7, backgroundColor: c.input, borderRadius: 8, overflow: 'hidden' }, horizontalBar: { height: '100%', backgroundColor: c.primary, borderRadius: 8 },
    empty: { color: c.textSecondary, fontSize: 11, lineHeight: 18 }, note: { color: c.textSecondary, fontSize: 9, lineHeight: 15, marginTop: 3 },
    state: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 24, alignItems: 'center', marginTop: 5 },
    muted: { color: c.textSecondary, fontSize: 11, textAlign: 'center', lineHeight: 18, marginTop: 8 }, error: { color: c.danger, fontSize: 12, textAlign: 'center' },
    footer: { color: c.textSecondary, textAlign: 'center', fontSize: 8, letterSpacing: 1, marginTop: 16 },
  });
}
