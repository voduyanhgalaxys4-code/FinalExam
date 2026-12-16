import React, { useCallback, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getReadingList, removeBook } from '../services/readingList';
import { useTheme } from '../context/ThemeContext';

const ReadingListScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = createStyles(colors);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    const result = await getReadingList();
    setBooks(result);
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { loadBooks(); }, [loadBooks]));

  const handleRemove = (book) => {
    Alert.alert('Bỏ khỏi danh sách', `Bạn muốn bỏ “${book.title}” khỏi danh sách đọc?`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Bỏ lưu', style: 'destructive', onPress: async () => setBooks(await removeBook(book._id)) },
    ]);
  };

  const renderBook = ({ item }) => (
    <View style={styles.card}>
      <TouchableOpacity style={styles.bookMain} onPress={() => navigation.navigate('BookDetail', { book: item })} activeOpacity={0.8}>
        <View style={styles.cover}><Text style={styles.coverIcon}>▤</Text></View>
        <View style={styles.info}>
          <Text style={styles.bookTitle}>{item.title || 'Chưa có tên sách'}</Text>
          <Text style={styles.author}>Tác giả: {item.author || 'Chưa cập nhật'}</Text>
          <Text style={styles.category}>{item.category || 'Chưa phân loại'}</Text>
          <Text style={styles.open}>XEM CHI TIẾT →</Text>
        </View>
      </TouchableOpacity>
      <TouchableOpacity style={styles.removeButton} onPress={() => handleRemove(item)}>
        <Text style={styles.removeText}>BỎ LƯU</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>TỦ SÁCH CỦA TÔI</Text>
        <Text style={styles.subtitle}>Lưu lại những cuốn sách bạn muốn đọc</Text>
        <Text style={styles.count}>{books.length} CUỐN SÁCH ĐÃ LƯU</Text>
      </View>
      {loading ? <ActivityIndicator size="large" color={colors.primary} style={styles.loader} /> : (
        <FlatList
          data={books}
          keyExtractor={(item, index) => String(item._id || index)}
          renderItem={renderBook}
          contentContainerStyle={styles.list}
          ListEmptyComponent={<View style={styles.empty}><Text style={styles.emptyIcon}>☆</Text><Text style={styles.emptyTitle}>TỦ SÁCH ĐANG TRỐNG</Text><Text style={styles.emptyText}>Mở kho sách và nhấn “LƯU VÀO TỦ SÁCH” ở trang chi tiết để thêm sách yêu thích.</Text><TouchableOpacity style={styles.exploreButton} onPress={() => navigation.navigate('MainTabs', { screen: 'Books' })}><Text style={styles.exploreText}>KHÁM PHÁ KHO SÁCH</Text></TouchableOpacity></View>}
        />
      )}
    </View>
  );
};

const createStyles = (colors) => StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background, padding: 18 },
  heading: { marginBottom: 16 },
  title: { color: colors.primary, fontSize: 22, fontWeight: 'bold', letterSpacing: 1 },
  subtitle: { color: colors.textSecondary, fontSize: 12, marginTop: 6 },
  count: { color: colors.primary, fontSize: 10, fontWeight: 'bold', letterSpacing: 1, marginTop: 14 },
  loader: { marginTop: 50 },
  list: { paddingBottom: 24 },
  card: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: 8, padding: 13, marginBottom: 12 },
  bookMain: { flexDirection: 'row', alignItems: 'center' },
  cover: { width: 54, height: 68, backgroundColor: colors.cardAccent, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  coverIcon: { color: colors.primary, fontSize: 30 },
  info: { flex: 1, marginLeft: 13 },
  bookTitle: { color: colors.text, fontSize: 14, fontWeight: 'bold' },
  author: { color: colors.textSecondary, fontSize: 11, marginTop: 6 },
  category: { color: colors.primary, fontSize: 10, marginTop: 5 },
  open: { color: colors.primary, fontSize: 9, fontWeight: 'bold', marginTop: 8 },
  removeButton: { alignSelf: 'flex-end', paddingHorizontal: 12, paddingVertical: 8, marginTop: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 5 },
  removeText: { color: colors.danger, fontSize: 9, fontWeight: 'bold' },
  empty: { alignItems: 'center', paddingHorizontal: 18, marginTop: 55 },
  emptyIcon: { color: colors.primary, fontSize: 48 },
  emptyTitle: { color: colors.primary, fontSize: 14, fontWeight: 'bold', marginTop: 12 },
  emptyText: { color: colors.textSecondary, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 10 },
  exploreButton: { backgroundColor: colors.primary, paddingHorizontal: 18, paddingVertical: 12, borderRadius: 6, marginTop: 20 },
  exploreText: { color: '#17130b', fontWeight: 'bold', fontSize: 10 },
});

export default ReadingListScreen;
