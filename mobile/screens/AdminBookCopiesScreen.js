import React, { useCallback, useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator,
  RefreshControl, Alert,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const STATUS = {
  available: 'Có sẵn', reserved: 'Đã đặt trước', borrowed: 'Đang được mượn',
  maintenance: 'Bảo trì', lost: 'Bị mất',
};
const EDITABLE = ['available', 'maintenance', 'lost'];

export default function AdminBookCopiesScreen({ route, navigation }) {
  const book = route?.params?.book;
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [copies, setCopies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadCopies = useCallback(async (refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const result = await apiRequest(`/book-copies?bookId=${encodeURIComponent(book._id)}`);
      setCopies(Array.isArray(result) ? result : []);
    } catch (e) {
      setError(e?.message || 'Không thể tải danh sách bản sao sách.');
    } finally { setLoading(false); setRefreshing(false); }
  }, [book?._id]);

  useEffect(() => { loadCopies(); }, [loadCopies]);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => loadCopies(true));
    return unsubscribe;
  }, [navigation, loadCopies]);

  const changeStatus = (copy) => {
    if (['borrowed', 'reserved'].includes(copy.status)) {
      Alert.alert('Không thể cập nhật', 'Bản sao đang được mượn hoặc đã đặt trước. Trạng thái này chỉ được thay đổi qua quy trình mượn/trả hoặc đặt trước.');
      return;
    }
    Alert.alert('Cập nhật tình trạng', `Chọn tình trạng mới cho ${copy.copyCode}:`, [
      ...EDITABLE.filter(s => s !== copy.status).map(status => ({
        text: STATUS[status], onPress: async () => {
          try {
            await apiRequest(`/book-copies/${copy._id}`, { method: 'PUT', body: JSON.stringify({ status }) });
            loadCopies(true);
          } catch (e) { Alert.alert('Không thể cập nhật', e?.message || 'Máy chủ từ chối yêu cầu.'); }
        },
      })),
    ]);
  };

  const deleteCopy = (copy) => Alert.alert('Xóa bản sao sách', `Bạn có chắc muốn xóa mã ${copy.copyCode}?`, [
    { text: 'Hủy', style: 'cancel' },
    { text: 'Xóa', style: 'destructive', onPress: async () => {
      try {
        await apiRequest(`/book-copies/${copy._id}`, { method: 'DELETE' });
        Alert.alert('Thành công', 'Đã xóa bản sao sách.');
        loadCopies(true);
      } catch (e) { Alert.alert('Không thể xóa', e?.message || 'Máy chủ từ chối yêu cầu.'); }
    } },
  ]);

  const renderCopy = ({ item }) => (
    <View style={styles.copyCard}>
      <View style={styles.copyTop}>
        <View style={styles.copyIcon}><Text style={styles.copyGlyph}>▤</Text></View>
        <View style={styles.copyInfo}>
          <Text style={styles.copyCode}>{item.copyCode || 'Không có mã'}</Text>
          <Text style={styles.copyMeta}>Mã bản sao • {item._id?.slice(-6)?.toUpperCase() || ''}</Text>
        </View>
        <View style={[styles.statusPill, item.status === 'available' ? styles.statusAvailable : item.status === 'borrowed' ? styles.statusBorrowed : item.status === 'reserved' ? styles.statusReserved : styles.statusOther]}>
          <Text style={styles.statusText}>{STATUS[item.status] || item.status}</Text>
        </View>
      </View>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.updateButton} onPress={() => changeStatus(item)} activeOpacity={0.8}>
          <Text style={styles.updateText}>CẬP NHẬT TÌNH TRẠNG</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.deleteButton} onPress={() => deleteCopy(item)} activeOpacity={0.8}>
          <Text style={styles.deleteText}>XÓA</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={styles.screen}>
      <FlatList
        data={copies}
        keyExtractor={(item, index) => item._id || String(index)}
        renderItem={renderCopy}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadCopies(true)} tintColor={colors.primary} />}
        ListHeaderComponent={
          <>
            <View style={styles.hero}>
              <Text style={styles.eyebrow}>ADMINISTRATION • INVENTORY</Text>
              <Text style={styles.heroTitle}>QUẢN LÝ BẢN SAO SÁCH</Text>
              <Text style={styles.bookTitle}>{book?.title || 'Đầu sách'}</Text>
              <Text style={styles.heroSub}>Theo dõi từng bản sách thuộc đầu sách này.</Text>
              <View style={styles.heroBottom}><Text style={styles.heroTag}>BOOK COPIES</Text><Text style={styles.total}>{copies.length} BẢN SAO</Text></View>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AdminBookCopyForm', { book })} activeOpacity={0.82}>
              <Text style={styles.addText}>＋  THÊM BẢN SAO</Text>
            </TouchableOpacity>
            {loading ? <View style={styles.state}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.stateText}>Đang tải bản sao...</Text></View> : null}
            {!loading && error ? <View style={styles.state}><Text style={styles.error}>{error}</Text><TouchableOpacity onPress={() => loadCopies()}><Text style={styles.retry}>THỬ LẠI</Text></TouchableOpacity></View> : null}
          </>
        }
        ListEmptyComponent={!loading && !error ? <View style={styles.empty}><Text style={styles.emptyTitle}>CHƯA CÓ BẢN SAO</Text><Text style={styles.stateText}>Thêm bản sao đầu tiên cho đầu sách này.</Text></View> : null}
        ListFooterComponent={<Text style={styles.footer}>LIBRARY SERVICE • INVENTORY MANAGEMENT</Text>}
      />
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 16, paddingBottom: 30 },
    hero: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.primary, borderRadius: 18, padding: 18, marginBottom: 15 },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.6 }, heroTitle: { color: c.text, fontSize: 20, fontWeight: '900', marginTop: 10 },
    bookTitle: { color: c.primary, fontSize: 14, fontWeight: '800', marginTop: 9 }, heroSub: { color: c.textSecondary, fontSize: 11, marginTop: 6, lineHeight: 17 },
    heroBottom: { borderTopWidth: 1, borderTopColor: c.border, marginTop: 14, paddingTop: 11, flexDirection: 'row', justifyContent: 'space-between' },
    heroTag: { color: c.textSecondary, fontSize: 8, fontWeight: '800', letterSpacing: 1.2 }, total: { color: c.primary, fontSize: 10, fontWeight: '900' },
    addButton: { backgroundColor: c.primary, borderRadius: 10, minHeight: 46, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
    addText: { color: '#17130b', fontSize: 10, fontWeight: '900', letterSpacing: 0.7 },
    copyCard: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 13, padding: 13, marginBottom: 10 },
    copyTop: { flexDirection: 'row', alignItems: 'center' }, copyIcon: { width: 39, height: 45, borderRadius: 7, backgroundColor: c.cardAccent, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: c.border },
    copyGlyph: { color: c.primary, fontSize: 21 }, copyInfo: { flex: 1, marginLeft: 11 }, copyCode: { color: c.text, fontSize: 13, fontWeight: '900' }, copyMeta: { color: c.textSecondary, fontSize: 9, marginTop: 4 },
    statusPill: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 7, marginLeft: 7 }, statusAvailable: { backgroundColor: '#237A4B22' }, statusBorrowed: { backgroundColor: '#B83D3D22' }, statusReserved: { backgroundColor: '#94620D22' }, statusOther: { backgroundColor: c.cardAccent },
    statusText: { color: c.text, fontSize: 8, fontWeight: '800' }, actions: { flexDirection: 'row', marginTop: 12, gap: 8 },
    updateButton: { flex: 1, borderWidth: 1, borderColor: c.primary, borderRadius: 8, paddingVertical: 9, alignItems: 'center' }, updateText: { color: c.primary, fontSize: 8, fontWeight: '900' },
    deleteButton: { borderWidth: 1, borderColor: '#b85c4c', borderRadius: 8, paddingHorizontal: 15, justifyContent: 'center' }, deleteText: { color: '#d97868', fontSize: 8, fontWeight: '900' },
    state: { padding: 22, alignItems: 'center' }, stateText: { color: c.textSecondary, fontSize: 11, textAlign: 'center', marginTop: 8, lineHeight: 17 }, error: { color: c.danger || '#d97868', textAlign: 'center', fontSize: 11 }, retry: { color: c.primary, fontSize: 10, fontWeight: '900', marginTop: 12 },
    empty: { alignItems: 'center', paddingVertical: 30 }, emptyTitle: { color: c.text, fontSize: 12, fontWeight: '900' }, footer: { color: c.textSecondary, fontSize: 8, textAlign: 'center', marginTop: 18, letterSpacing: 1 },
  });
}
