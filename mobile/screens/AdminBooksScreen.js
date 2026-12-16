import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  View, Text, TextInput, FlatList, TouchableOpacity, StyleSheet,
  ActivityIndicator, Animated, Easing, RefreshControl, Alert,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function AdminBooksScreen({ navigation }) {
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Tất cả');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const entrance = useRef(new Animated.Value(0)).current;

  const loadBooks = useCallback(async (keyword = '', refresh = false) => {
    if (refresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const query = keyword.trim() ? `?search=${encodeURIComponent(keyword.trim())}` : '';
      const result = await apiRequest(`/books${query}`);
      setBooks(Array.isArray(result) ? result : []);
      setActiveCategory('Tất cả');
    } catch (e) {
      setError(e?.message || 'Không thể tải danh sách sách.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadBooks(); }, [loadBooks]);
  useEffect(() => {
    entrance.setValue(0);
    Animated.timing(entrance, {
      toValue: 1, duration: 760, easing: Easing.out(Easing.cubic), useNativeDriver: true,
    }).start();
  }, [entrance]);

  const categories = useMemo(() => ['Tất cả', ...new Set(books.map(b => b.category).filter(Boolean))], [books]);
  const visibleBooks = useMemo(() => activeCategory === 'Tất cả'
    ? books : books.filter(book => book.category === activeCategory), [books, activeCategory]);
  const translateY = entrance.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  const confirmDelete = (book) => {
    Alert.alert('Xóa đầu sách', `Bạn có chắc muốn xóa “${book.title || 'đầu sách này'}”?`, [
      { text: 'HỦY', style: 'cancel' },
      { text: 'XÓA', style: 'destructive', onPress: async () => {
        try { await apiRequest(`/books/${book._id}`, { method: 'DELETE' }); Alert.alert('Thành công', 'Đã xóa đầu sách.'); loadBooks(search, true); }
        catch (e) { Alert.alert('Không thể xóa', e?.message || 'Máy chủ từ chối yêu cầu xóa.'); }
      } },
    ]);
  };

  const renderBook = ({ item, index }) => {
    const opacity = entrance.interpolate({
      inputRange: [0, Math.min(0.95, 0.18 + index * 0.08), 1],
      outputRange: [0, 0, 1],
    });
    const rise = entrance.interpolate({ inputRange: [0, 1], outputRange: [15, 0] });
    return (
      <Animated.View style={{ opacity, transform: [{ translateY: rise }] }}>
        <View style={styles.bookCard}>
          <View style={styles.cover}>
            <Text style={styles.coverGlyph}>▤</Text>
            <View style={styles.coverLine} />
            <Text style={styles.coverCaption}>LIBRARY</Text>
          </View>
          <View style={styles.bookInfo}>
            <Text style={styles.bookTitle}>{item.title || 'Chưa có tên sách'}</Text>
            <Text style={styles.bookAuthor}>Tác giả: {item.author || 'Chưa cập nhật'}</Text>
            <View style={styles.metaRow}>
              <Text style={styles.categoryPill}>{item.category || 'Chưa phân loại'}</Text>
              {item.publishYear ? <Text style={styles.year}>NĂM {item.publishYear}</Text> : null}
            </View>
            {item.publisher ? <Text style={styles.publisher}>NXB: {item.publisher}</Text> : null}
            <View style={styles.actionsRow}>
              <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('AdminBookForm', { book: item })} activeOpacity={0.8}><Text style={styles.editText}>SỬA</Text></TouchableOpacity>
              <TouchableOpacity style={styles.editButton} onPress={() => navigation.navigate('AdminBookCopies', { book: item })} activeOpacity={0.8}><Text style={styles.editText}>BẢN SAO</Text></TouchableOpacity>
              <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(item)} activeOpacity={0.8}><Text style={styles.deleteText}>XÓA</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      </Animated.View>
    );
  };

  return (
    <View style={styles.screen}>
      <FlatList
        data={visibleBooks}
        keyExtractor={(item, index) => item._id || String(index)}
        renderItem={renderBook}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadBooks(search, true)} tintColor={colors.primary} />}
        ListHeaderComponent={
          <>
            <Animated.View style={[styles.hero, { opacity: entrance, transform: [{ translateY }] }]}>
              <Text style={styles.eyebrow}>ADMINISTRATION • COLLECTION</Text>
              <Text style={styles.heroTitle}>QUẢN LÝ KHO SÁCH</Text>
              <Text style={styles.heroSubtitle}>Theo dõi và tra cứu toàn bộ đầu sách trong thư viện.</Text>
              <View style={styles.heroBottom}>
                <Text style={styles.heroTag}>LIBRARY SERVICE</Text>
                <Text style={styles.total}>{books.length} ĐẦU SÁCH</Text>
              </View>
            </Animated.View>
            <View style={styles.searchRow}>
              <TextInput
                style={styles.searchInput}
                value={search}
                onChangeText={setSearch}
                placeholder="Tìm theo tên sách hoặc tác giả..."
                placeholderTextColor={colors.textSecondary}
                returnKeyType="search"
                onSubmitEditing={() => loadBooks(search)}
              />
              <TouchableOpacity style={styles.searchButton} onPress={() => loadBooks(search)} activeOpacity={0.8}>
                <Text style={styles.searchButtonText}>TÌM</Text>
              </TouchableOpacity>
            </View>
            <TouchableOpacity style={styles.addButton} onPress={() => navigation.navigate('AdminBookForm')} activeOpacity={0.82}>
              <Text style={styles.addButtonText}>＋  THÊM ĐẦU SÁCH MỚI</Text>
            </TouchableOpacity>
            <View style={styles.sectionHeader}>
              <View><Text style={styles.sectionEyebrow}>COLLECTION INDEX</Text><Text style={styles.sectionTitle}>DANH SÁCH ĐẦU SÁCH</Text></View>
              <Text style={styles.resultCount}>{visibleBooks.length} KẾT QUẢ</Text>
            </View>
            <FlatList
              horizontal
              data={categories}
              keyExtractor={item => item}
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filters}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => setActiveCategory(item)} activeOpacity={0.8}
                  style={[styles.filterChip, activeCategory === item && styles.filterChipActive]}>
                  <Text style={[styles.filterText, activeCategory === item && styles.filterTextActive]}>{item}</Text>
                </TouchableOpacity>
              )}
            />
            {loading ? <View style={styles.state}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.stateText}>Đang tải danh sách sách...</Text></View> : null}
            {!loading && error ? <View style={styles.state}><Text style={styles.errorText}>{error}</Text><TouchableOpacity onPress={() => loadBooks(search)} style={styles.retry}><Text style={styles.retryText}>THỬ LẠI</Text></TouchableOpacity></View> : null}
          </>
        }
        ListEmptyComponent={!loading && !error ? <View style={styles.empty}><Text style={styles.emptyIcon}>▤</Text><Text style={styles.emptyTitle}>CHƯA CÓ ĐẦU SÁCH</Text><Text style={styles.stateText}>Không tìm thấy sách phù hợp với điều kiện hiện tại.</Text></View> : null}
        ListFooterComponent={<Text style={styles.footer}>LIBRARY SERVICE  •  ADMIN COLLECTION</Text>}
      />
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, listContent: { padding: 16, paddingBottom: 30 },
    hero: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.primary, borderRadius: 18, padding: 18, marginBottom: 17, overflow: 'hidden' },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.8 }, heroTitle: { color: c.text, fontSize: 21, fontWeight: '900', letterSpacing: 0.6, marginTop: 10 },
    heroSubtitle: { color: c.textSecondary, fontSize: 12, lineHeight: 19, marginTop: 7 }, heroBottom: { borderTopWidth: 1, borderTopColor: c.border, marginTop: 15, paddingTop: 12, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    heroTag: { color: c.textSecondary, fontSize: 8, letterSpacing: 1.2, fontWeight: '800' }, total: { color: c.primary, fontSize: 10, fontWeight: '900' },
    searchRow: { flexDirection: 'row', marginBottom: 19 }, searchInput: { flex: 1, minHeight: 46, borderRadius: 10, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, color: c.text, paddingHorizontal: 13, fontSize: 12 },
    searchButton: { marginLeft: 8, backgroundColor: c.primary, borderRadius: 10, minWidth: 62, alignItems: 'center', justifyContent: 'center' }, searchButtonText: { color: '#17130b', fontSize: 11, fontWeight: '900' },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 10 }, sectionEyebrow: { color: c.primary, fontSize: 8, fontWeight: '900', letterSpacing: 1.5 }, sectionTitle: { color: c.text, fontSize: 15, fontWeight: '900', marginTop: 4 }, resultCount: { color: c.textSecondary, fontSize: 9, fontWeight: '800' },
    filters: { paddingBottom: 14, gap: 7 }, filterChip: { borderWidth: 1, borderColor: c.border, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8, backgroundColor: c.surface }, filterChipActive: { borderColor: c.primary, backgroundColor: c.cardAccent }, filterText: { color: c.textSecondary, fontSize: 10, fontWeight: '700' }, filterTextActive: { color: c.primary, fontWeight: '900' },
    bookCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 14, padding: 12, marginBottom: 11 },
    cover: { width: 57, height: 76, borderRadius: 7, backgroundColor: c.cardAccent, borderWidth: 1, borderColor: c.primary, alignItems: 'center', justifyContent: 'center' }, coverGlyph: { color: c.primary, fontSize: 27 }, coverLine: { height: 1, width: 27, backgroundColor: c.primary, marginTop: 3 }, coverCaption: { color: c.primary, fontSize: 6, fontWeight: '900', letterSpacing: 1, marginTop: 4 },
    bookInfo: { flex: 1, marginLeft: 12 }, bookTitle: { color: c.text, fontSize: 13, lineHeight: 18, fontWeight: '900' }, bookAuthor: { color: c.textSecondary, fontSize: 10, marginTop: 5 }, metaRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginTop: 7 }, categoryPill: { color: c.primary, fontSize: 8, fontWeight: '900', borderWidth: 1, borderColor: c.primary, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3, overflow: 'hidden' }, year: { color: c.textSecondary, fontSize: 8, marginLeft: 7, fontWeight: '800' }, publisher: { color: c.textSecondary, fontSize: 9, marginTop: 5 }, chevron: { color: c.primary, fontSize: 26, marginLeft: 5 },
    addButton: { minHeight: 45, backgroundColor: c.primary, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }, addButtonText: { color: '#17130b', fontSize: 11, fontWeight: '900', letterSpacing: 0.7 },
    actionsRow: { flexDirection: 'row', gap: 7, marginTop: 9 }, editButton: { borderWidth: 1, borderColor: c.primary, borderRadius: 7, paddingHorizontal: 12, paddingVertical: 6 }, editText: { color: c.primary, fontSize: 8, fontWeight: '900' }, deleteButton: { borderWidth: 1, borderColor: '#b85c4c', borderRadius: 7, paddingHorizontal: 12, paddingVertical: 6 }, deleteText: { color: '#d97868', fontSize: 8, fontWeight: '900' },
    state: { padding: 24, alignItems: 'center' }, stateText: { color: c.textSecondary, fontSize: 11, textAlign: 'center', lineHeight: 18, marginTop: 9 }, errorText: { color: c.danger || '#d97868', textAlign: 'center', fontSize: 12 }, retry: { marginTop: 12, borderWidth: 1, borderColor: c.primary, borderRadius: 8, paddingHorizontal: 18, paddingVertical: 9 }, retryText: { color: c.primary, fontSize: 10, fontWeight: '900' },
    empty: { alignItems: 'center', paddingVertical: 35, paddingHorizontal: 18 }, emptyIcon: { color: c.primary, fontSize: 35 }, emptyTitle: { color: c.text, fontSize: 12, fontWeight: '900', marginTop: 10 }, footer: { color: c.textSecondary, textAlign: 'center', fontSize: 8, letterSpacing: 1.1, marginTop: 20 },
  });
}
