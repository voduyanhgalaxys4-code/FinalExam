import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Android/iOS: lưu trong Keystore/Keychain (mã hóa) bằng expo-secure-store.
// Web (Expo Web): SecureStore không hỗ trợ nên dùng AsyncStorage để chạy thử.
const isNative = Platform.OS !== 'web';

export const storage = {
  async getItem(key) {
    return isNative
      ? SecureStore.getItemAsync(key)
      : AsyncStorage.getItem(key);
  },

  async setItem(key, value) {
    return isNative
      ? SecureStore.setItemAsync(key, value)
      : AsyncStorage.setItem(key, value);
  },

  async removeItem(key) {
    return isNative
      ? SecureStore.deleteItemAsync(key)
      : AsyncStorage.removeItem(key);
  },
};
