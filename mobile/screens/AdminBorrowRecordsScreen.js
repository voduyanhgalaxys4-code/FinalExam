import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, RefreshControl,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const FILTERS = [
  { key: 'all', label: 'Tất cả' },
  { key: 'active', label: 'Đang mượn' },
  { key: 'returned', label: 'Đã trả' },
  { key: 'overdue', label: 'Quá hạn' },
];
const dateText = value => value ? new Date(value).toLocaleDateString('vi-VN') : '—';

export default function AdminBorrowRecordsScreen() {
  const { colors } = useTheme();
  const [records, setRecords] = useState([]);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/borrow-records');
      setRecords(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e?.message || 'Không thể tải lịch sử mượn trả.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const visibleRecords = useMemo(() => {
    const keyword = search.trim().toLocaleLowerCase('vi-VN');
    return records.filter(item => {
      const overdue = item.status === 'active' && (item.isOverdue || (item.dueDate && new Date(item.dueDate) < new Date()));
      const matchesFilter = filter === 'all' || (filter === 'overdue' ? overdue : item.status === filter);
      const book = item.bookCopyId?.bookId?.title || '';
      const reader = item.userId?.name || '';
      const email = item.userId?.email || '';
      const copyCode = item.bookCopyId?.copyCode || '';
      const matchesSearch = !keyword || [book, reader, email, copyCode].some(v => String(v).toLocaleLowerCase('vi-VN').includes(keyword));
      return matchesFilter && matchesSearch;
    });
  }, [records, filter, search]);

  const counts = useMemo(() => ({
    all: records.length,
    active: records.filter(x => x.status === 'active').length,
    returned: records.filter(x => x.status === 'returned').length,
    overdue: records.filter(x => x.status === 'active' && (x.isOverdue || (x.dueDate && new Date(x.dueDate) < new Date()))).length,
  }), [records]);

  const s = makeStyles(colors);
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}>
      <Text style={s.eyebrow}>ADMINISTRATION • CIRCULATION</Text>
      <Text style={s.heading}>LỊCH SỬ MƯỢN & TRẢ</Text>
      <Text style={s.description}>Theo dõi các phiếu mượn của độc giả trên toàn hệ thống thư viện.</Text>

      {!loading && !error ? (
        <View style={s.summaryGrid}>
          {[
            { key: 'all', label: 'TỔNG PHIẾU' },
            { key: 'active', label: 'ĐANG MƯỢN' },
            { key: 'returned', label: 'ĐÃ TRẢ' },
            { key: 'overdue', label: 'QUÁ HẠN' },
          ].map(item => (
            <View key={item.key} style={[s.summaryCard, item.key === 'overdue' && counts.overdue > 0 ? s.overdueCard : null]}>
              <Text style={[s.summaryValue, item.key === 'overdue' && counts.overdue > 0 ? s.overdueText : null]}>{counts[item.key]}</Text>
              <Text style={s.summaryLabel}>{item.label}</Text>
            </View>
          ))}
        </View>
      ) : null}

      <TextInput value={search} onChangeText={setSearch} placeholder="Tìm tên sách, độc giả, email, mã bản sao..."
        placeholderTextColor={colors.textSecondary} style={s.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
        {FILTERS.map(item => (
          <TouchableOpacity key={item.key} onPress={() => setFilter(item.key)} style={[s.filter, filter === item.key && s.filterActive]}>
            <Text style={[s.filterText, filter === item.key && s.filterTextActive]}>{item.label}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <View style={s.state}><ActivityIndicator size="large" color={colors.primary} /><Text style={s.muted}>Đang tải lịch sử mượn trả...</Text></View>
      ) : error ? (
        <TouchableOpacity style={s.state} onPress={() => load()} activeOpacity={0.8}>
          <Text style={s.error}>{error}</Text><Text style={s.muted}>Chạm để thử lại</Text>
        </TouchableOpacity>
      ) : visibleRecords.length === 0 ? (
        <View style={s.state}><Text style={s.emptyTitle}>KHÔNG CÓ KẾT QUẢ</Text><Text style={s.muted}>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</Text></View>
      ) : (
        <>
          <Text style={s.resultCount}>{visibleRecords.length} PHIẾU MƯỢN ĐƯỢC HIỂN THỊ</Text>
          {visibleRecords.map(item => {
            const overdue = item.status === 'active' && (item.isOverdue || (item.dueDate && new Date(item.dueDate) < new Date()));
            return (
              <View key={item._id} style={s.recordCard}>
                <View style={s.cardTop}>
                  <Text style={s.bookTitle}>{item.bookCopyId?.bookId?.title || 'Đầu sách không xác định'}</Text>
                  <Text style={[s.status, overdue ? s.overdueText : item.status === 'active' ? s.activeText : s.returnedText]}>
                    {overdue ? 'QUÁ HẠN' : item.status === 'active' ? 'ĐANG MƯỢN' : 'ĐÃ TRẢ'}
                  </Text>
                </View>
                <Text style={s.author}>{item.bookCopyId?.bookId?.author || 'Chưa rõ tác giả'} · {item.bookCopyId?.copyCode || 'Không rõ mã bản sao'}</Text>
                <View style={s.rule} />
                <Text style={s.detailLabel}>ĐỘC GIẢ</Text>
                <Text style={s.detailValue}>{item.userId?.name || '—'} · {item.userId?.email || '—'}</Text>
                <View style={s.dateRow}>
                  <View style={s.dateCell}><Text style={s.detailLabel}>NGÀY MƯỢN</Text><Text style={s.dateValue}>{dateText(item.borrowDate)}</Text></View>
                  <View style={s.dateCell}><Text style={s.detailLabel}>HẠN TRẢ</Text><Text style={[s.dateValue, overdue && s.overdueText]}>{dateText(item.dueDate)}</Text></View>
                  {item.status === 'returned' ? <View style={s.dateCell}><Text style={s.detailLabel}>NGÀY TRẢ</Text><Text style={s.dateValue}>{dateText(item.returnDate)}</Text></View> : null}
                </View>
              </View>
            );
          })}
        </>
      )}
      <Text style={s.footer}>LIBRARY SERVICE • ADMIN CIRCULATION RECORDS</Text>
    </ScrollView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 16, paddingBottom: 35 },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.8 },
    heading: { color: c.text, fontSize: 22, fontWeight: '900', letterSpacing: 0.7, marginTop: 7 },
    description: { color: c.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 7, marginBottom: 17 },
    summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 16 },
    summaryCard: { flexGrow: 1, width: '47%', borderWidth: 1, borderColor: c.border, borderRadius: 13, padding: 13, backgroundColor: c.surface },
    overdueCard: { borderColor: c.danger }, summaryValue: { color: c.primary, fontSize: 25, fontWeight: '900' },
    summaryLabel: { color: c.textSecondary, fontSize: 9, fontWeight: '900', letterSpacing: 0.7, marginTop: 4 },
    overdueText: { color: c.danger }, search: { color: c.text, backgroundColor: c.input, borderWidth: 1, borderColor: c.border, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 12, fontSize: 12 },
    filters: { gap: 8, paddingVertical: 14 }, filter: { borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, borderRadius: 20, paddingHorizontal: 14, paddingVertical: 9 },
    filterActive: { borderColor: c.primary, backgroundColor: c.cardAccent }, filterText: { color: c.textSecondary, fontSize: 10, fontWeight: '800' }, filterTextActive: { color: c.primary },
    state: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 24, alignItems: 'center', marginTop: 5 },
    muted: { color: c.textSecondary, fontSize: 11, textAlign: 'center', lineHeight: 18, marginTop: 8 }, error: { color: c.danger, fontSize: 12, textAlign: 'center' }, emptyTitle: { color: c.primary, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
    resultCount: { color: c.textSecondary, fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 10 },
    recordCard: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 15, padding: 14, marginBottom: 11 },
    cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 9 }, bookTitle: { color: c.text, fontSize: 14, fontWeight: '900', flex: 1, lineHeight: 20 },
    status: { fontSize: 8, fontWeight: '900', marginTop: 3 }, activeText: { color: c.warning }, returnedText: { color: c.success },
    author: { color: c.textSecondary, fontSize: 10, marginTop: 5 }, rule: { height: 1, backgroundColor: c.border, marginVertical: 11 },
    detailLabel: { color: c.textSecondary, fontSize: 8, fontWeight: '900', letterSpacing: 0.9 }, detailValue: { color: c.text, fontSize: 11, fontWeight: '700', marginTop: 4 },
    dateRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 13 }, dateCell: { flex: 1, minWidth: 85 }, dateValue: { color: c.text, fontSize: 10, fontWeight: '800', marginTop: 5 },
    footer: { color: c.textSecondary, textAlign: 'center', fontSize: 8, letterSpacing: 1, marginTop: 17 },
  });
}
