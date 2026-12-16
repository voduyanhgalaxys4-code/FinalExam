import React, { useEffect, useRef, useState } from 'react';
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

import { getBooks } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const AnimatedBookCard = ({ item, index, styles, colors, onPress }) => {
  const progress = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.timing(progress, {
      toValue: 1,
      duration: 420,
      delay: Math.min(index * 65, 390),
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [index, progress]);

  return (
    <Animated.View
      style={{
        opacity: progress,
        transform: [{ translateY: progress.interpolate({ inputRange: [0, 1], outputRange: [18, 0] }) }],
      }}
    >
      <TouchableOpacity
        style={styles.bookCard}
        onPress={onPress}
        activeOpacity={0.82}
      >
        <View style={styles.coverFrame}>
          <View style={styles.coverShine} />
          <Text style={styles.bookIcon}>▤</Text>
          <Text style={styles.coverCaption}>LIBRARY</Text>
        </View>

        <View style={styles.bookInfo}>
          <Text style={styles.bookEyebrow}>TỦ SÁCH SỐ</Text>
          <Text style={styles.bookTitle} numberOfLines={2}>{item.title || 'Chưa có tên sách'}</Text>
          <Text style={styles.bookAuthor} numberOfLines={1}>
            {item.author ? `Tác giả: ${item.author}` : 'Chưa cập nhật tác giả'}
          </Text>
          <View style={styles.categoryPill}>
            <Text style={styles.bookCategory} numberOfLines={1}>
              {item.category || 'Chưa phân loại'}
            </Text>
          </View>
        </View>

        <View style={styles.arrowWrap}>
          <Text style={styles.arrow}>›</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const BooksScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const headingAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(headingAnim, {
      toValue: 1,
      duration: 550,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [headingAnim]);

  const loadBooks = async (keyword = '') => {
    try {
      setLoading(true);
      setError('');
      const result = await getBooks(keyword);
      setBooks(Array.isArray(result) ? result : []);
    } catch (err) {
      setError(err.message || 'Không thể tải danh sách sách.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks();
  }, []);

  const renderBook = ({ item, index }) => (
    <AnimatedBookCard
      item={item}
      index={index}
      styles={styles}
      colors={colors}
      onPress={() => navigation.navigate('BookDetail', { book: item })}
    />
  );

  return (
    <View style={styles.container}>
      <Animated.View
        style={[
          styles.heading,
          {
            opacity: headingAnim,
            transform: [{ translateY: headingAnim.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }],
          },
        ]}
      >
        <View style={styles.kickerRow}>
          <View style={styles.kickerLine} />
          <Text style={styles.kicker}>LIBRARY COLLECTION</Text>
        </View>
        <Text style={styles.title}>KHO SÁCH</Text>
        <Text style={styles.subtitle}>Khám phá tri thức, mở ra thế giới mới.</Text>
      </Animated.View>

      <View style={styles.searchBox}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Tên sách hoặc tác giả..."
          placeholderTextColor={colors.textSecondary}
          onSubmitEditing={() => loadBooks(search.trim())}
          returnKeyType="search"
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => { setSearch(''); loadBooks(''); }} style={styles.clearButton}>
            <Text style={styles.clearText}>×</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => loadBooks(search.trim())}
          activeOpacity={0.8}
        >
          <Text style={styles.searchButtonText}>TÌM</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsRow}>
        <Text style={styles.sectionLabel}>DANH MỤC SÁCH</Text>
        <Text style={styles.count}>{books.length} kết quả</Text>
      </View>

      {loading ? (
        <View style={styles.stateBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.stateText}>Đang tải kho sách...</Text>
        </View>
      ) : error ? (
        <View style={styles.stateBox}>
          <Text style={styles.stateIcon}>!</Text>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={() => loadBooks(search.trim())}>
            <Text style={styles.retry}>THỬ LẠI</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item, index) => item._id || String(index)}
          renderItem={renderBook}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.stateBox}>
              <Text style={styles.stateIcon}>⌕</Text>
              <Text style={styles.emptyTitle}>Chưa tìm thấy sách</Text>
              <Text style={styles.stateText}>Thử từ khóa khác hoặc xóa nội dung tìm kiếm.</Text>
            </View>
          }
        />
      )}
    </View>
  );
};

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, paddingHorizontal: 18, paddingTop: 18 },
  heading: { marginBottom: 18 },
  kickerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  kickerLine: { width: 24, height: 2, backgroundColor: colors.primary, marginRight: 8 },
  kicker: { color: colors.primary, fontSize: 9, fontWeight: 'bold', letterSpacing: 2 },
  title: { color: colors.primary, fontSize: 25, fontWeight: '900', letterSpacing: 1.5 },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 6 },
  searchBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 12, minHeight: 52, paddingLeft: 12, marginBottom: 18 },
  searchIcon: { color: colors.primary, fontSize: 25, marginRight: 7 },
  searchInput: { flex: 1, color: colors.text, fontSize: 13, paddingVertical: 10 },
  clearButton: { paddingHorizontal: 8, paddingVertical: 4 },
  clearText: { color: colors.textSecondary, fontSize: 22 },
  searchButton: { backgroundColor: colors.primary, alignSelf: 'stretch', justifyContent: 'center', paddingHorizontal: 17, borderTopRightRadius: 11, borderBottomRightRadius: 11 },
  searchButtonText: { color: '#17130b', fontWeight: '900', fontSize: 11, letterSpacing: 1 },
  resultsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  sectionLabel: { color: colors.text, fontSize: 11, fontWeight: 'bold', letterSpacing: 1.1 },
  count: { color: colors.textSecondary, fontSize: 11 },
  list: { paddingBottom: 28 },
  bookCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, borderRadius: 13, padding: 12, marginBottom: 12, overflow: 'hidden' },
  coverFrame: { width: 66, height: 86, backgroundColor: colors.cardAccent, borderRadius: 7, borderWidth: 1, borderColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  coverShine: { position: 'absolute', top: 0, left: 0, right: 0, height: 4, backgroundColor: colors.primary },
  bookIcon: { color: colors.primary, fontSize: 31 },
  coverCaption: { color: colors.primary, fontSize: 7, fontWeight: 'bold', letterSpacing: 1.2, marginTop: 5 },
  bookInfo: { flex: 1, marginLeft: 13, paddingVertical: 2 },
  bookEyebrow: { color: colors.primary, fontSize: 8, fontWeight: 'bold', letterSpacing: 1.4, marginBottom: 5 },
  bookTitle: { color: colors.text, fontSize: 14, fontWeight: 'bold', lineHeight: 19 },
  bookAuthor: { color: colors.textSecondary, fontSize: 11, marginTop: 6 },
  categoryPill: { alignSelf: 'flex-start', backgroundColor: colors.cardAccent, borderRadius: 20, paddingHorizontal: 9, paddingVertical: 4, marginTop: 7, maxWidth: '100%' },
  bookCategory: { color: colors.primary, fontSize: 9, fontWeight: '600' },
  arrowWrap: { width: 25, height: 25, borderRadius: 13, backgroundColor: colors.cardAccent, alignItems: 'center', justifyContent: 'center', marginLeft: 5 },
  arrow: { color: colors.primary, fontSize: 22, lineHeight: 24 },
  stateBox: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24 },
  stateIcon: { color: colors.primary, fontSize: 34, fontWeight: 'bold', marginBottom: 8 },
  stateText: { color: colors.textSecondary, fontSize: 12, textAlign: 'center', marginTop: 10, lineHeight: 18 },
  emptyTitle: { color: colors.text, fontSize: 15, fontWeight: 'bold' },
  error: { color: colors.danger, textAlign: 'center', fontSize: 12, lineHeight: 19 },
  retryButton: { marginTop: 15, borderWidth: 1, borderColor: colors.primary, borderRadius: 8, paddingHorizontal: 18, paddingVertical: 9 },
  retry: { color: colors.primary, fontWeight: 'bold', fontSize: 11, letterSpacing: 1 },
});

export default BooksScreen;
