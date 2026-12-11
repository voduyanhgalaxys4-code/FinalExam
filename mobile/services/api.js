import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiRequest = async (endpoint, options = {}) => {
  const token = await AsyncStorage.getItem('token');

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Không thể kết nối đến máy chủ.');
  }

  return data;
};

export const login = async (email, password) => {
  const result = await apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  if (!result.token || !result.user) {
    throw new Error('Dữ liệu đăng nhập không hợp lệ.');
  }

  await AsyncStorage.setItem('token', result.token);
  await AsyncStorage.setItem('user', JSON.stringify(result.user));

  return result.user;
};

export const logout = async () => {
  await AsyncStorage.multiRemove(['token', 'user']);
};

export const getBooks = async (search = '') => {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  return apiRequest(`/books${query}`);
};
