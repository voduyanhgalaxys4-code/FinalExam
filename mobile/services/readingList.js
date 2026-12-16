import AsyncStorage from '@react-native-async-storage/async-storage';

const READING_LIST_KEY = '@library_service_reading_list';

export const getReadingList = async () => {
  try {
    const raw = await AsyncStorage.getItem(READING_LIST_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
};

export const isBookSaved = async (bookId) => {
  const books = await getReadingList();
  return books.some((book) => String(book._id) === String(bookId));
};

export const saveBook = async (book) => {
  if (!book?._id) throw new Error('Không xác định được sách cần lưu.');
  const books = await getReadingList();
  const exists = books.some((item) => String(item._id) === String(book._id));
  if (exists) return books;
  const updated = [book, ...books];
  await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(updated));
  return updated;
};

export const removeBook = async (bookId) => {
  const books = await getReadingList();
  const updated = books.filter((book) => String(book._id) !== String(bookId));
  await AsyncStorage.setItem(READING_LIST_KEY, JSON.stringify(updated));
  return updated;
};
