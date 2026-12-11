import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';

import { getBooks } from '../services/api';
import { COLORS } from '../constants/theme';

const BooksScreen = ({ navigation }) => {
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

  const renderBook = ({ item }) => (
    <TouchableOpacity
      style={styles.bookCard}
      onPress={() => navigation.navigate('BookDetail', { book: item })}
      activeOpacity={0.8}
    >
      <View style={styles.bookIcon}>
        <Text style={styles.iconText}>▤</Text>
      </View>

      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle}>{item.title}</Text>
        <Text style={styles.bookAuthor}>
          Tác giả: {item.author}
        </Text>
        <Text style={styles.bookCategory}>
          {item.category || 'Chưa phân loại'}
        </Text>
      </View>

      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <Text style={styles.title}>KHO SÁCH</Text>
        <Text style={styles.subtitle}>
          Khám phá sách trong thư viện
        </Text>
      </View>

      <View style={styles.searchBox}>
        <TextInput
          style={styles.searchInput}
          value={search}
          onChangeText={setSearch}
          placeholder="Nhập tên sách hoặc tác giả..."
          placeholderTextColor={COLORS.textSecondary}
          onSubmitEditing={() => loadBooks(search.trim())}
          returnKeyType="search"
        />

        <TouchableOpacity
          style={styles.searchButton}
          onPress={() => loadBooks(search.trim())}
        >
          <Text style={styles.searchButtonText}>TÌM</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.count}>
        {books.length} kết quả
      </Text>

      {loading ? (
        <ActivityIndicator
          size="large"
          color={COLORS.primary}
          style={styles.loader}
        />
      ) : error ? (
        <View style={styles.empty}>
          <Text style={styles.error}>{error}</Text>
          <TouchableOpacity onPress={() => loadBooks(search.trim())}>
            <Text style={styles.retry}>THỬ LẠI</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={books}
          keyExtractor={(item) => item._id}
          renderItem={renderBook}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Không tìm thấy sách phù hợp.
            </Text>
          }
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 18,
  },
  heading: {
    marginBottom: 20,
  },
  title: {
    color: COLORS.primary,
    fontSize: 23,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  searchBox: {
    flexDirection: 'row',
    marginBottom: 14,
  },
  searchInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    color: COLORS.text,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 6,
    paddingHorizontal: 12,
    fontSize: 13,
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 18,
    justifyContent: 'center',
    marginLeft: 8,
    borderRadius: 6,
  },
  searchButtonText: {
    color: '#17130b',
    fontWeight: 'bold',
    fontSize: 12,
  },
  count: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginBottom: 12,
  },
  list: {
    paddingBottom: 25,
  },
  bookCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 7,
    padding: 14,
    marginBottom: 12,
  },
  bookIcon: {
    width: 48,
    height: 58,
    backgroundColor: '#29251d',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 5,
  },
  iconText: {
    color: COLORS.primary,
    fontSize: 27,
  },
  bookInfo: {
    flex: 1,
    marginLeft: 13,
  },
  bookTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
  bookAuthor: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 6,
  },
  bookCategory: {
    color: COLORS.primary,
    fontSize: 11,
    marginTop: 5,
  },
  arrow: {
    color: COLORS.primary,
    fontSize: 27,
  },
  loader: {
    marginTop: 50,
  },
  empty: {
    alignItems: 'center',
    marginTop: 45,
  },
  error: {
    color: COLORS.danger,
    textAlign: 'center',
  },
  retry: {
    color: COLORS.primary,
    marginTop: 15,
    fontWeight: 'bold',
  },
  emptyText: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: 45,
  },
});

export default BooksScreen;
