import { storage } from './storage';

// Mặc định gọi server đã deploy (HTTPS). Muốn chạy local thì đặt
// EXPO_PUBLIC_API_URL trong mobile/.env (xem .env.example).
// Không dùng localhost làm mặc định: trên điện thoại, localhost là chính điện thoại,
// và Android chặn địa chỉ http:// không mã hóa.
const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  'https://library-service-api-i422.onrender.com/api';

export const apiRequest = async (endpoint, options = {}) => {
  const token = await storage.getItem('token');

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch (error) {
    // fetch chỉ ném lỗi khi không kết nối được (mất mạng, server không phản hồi)
    throw new Error(
      'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.'
    );
  }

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

  await storage.setItem('token', result.token);
  await storage.setItem('user', JSON.stringify(result.user));

  return result.user;
};

export const logout = async () => {
  await storage.removeItem('token');
  await storage.removeItem('user');
};

export const getBooks = async (search = '') => {
  const query = search ? `?search=${encodeURIComponent(search)}` : '';
  return apiRequest(`/books${query}`);
};
