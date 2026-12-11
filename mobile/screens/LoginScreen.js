import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import CustomInput from '../components/CustomInput';
import CustomButton from '../components/CustomButton';
import { COLORS } from '../constants/theme';

const LoginScreen = () => {
  const { signIn } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.');
      return;
    }

    try {
      setLoading(true);
      setError('');
      const user = await signIn(email.trim(), password);

      if (user.role !== 'reader') {
        await signOutIfNeeded();
        setError('Ứng dụng dành cho độc giả. Vui lòng dùng tài khoản độc giả.');
      }
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const signOutIfNeeded = async () => {
    const { logout } = await import('../services/api');
    await logout();
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.logo}>
          <Text style={styles.logoIcon}>▤</Text>
          <Text style={styles.logoText}>LIBRARY SERVICE</Text>
          <Text style={styles.subtitle}>THƯ VIỆN SỐ</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.heading}>ĐĂNG NHẬP</Text>
          <Text style={styles.description}>
            Chào mừng bạn quay trở lại!
          </Text>

          <CustomInput
            label="EMAIL"
            value={email}
            onChangeText={setEmail}
            placeholder="Nhập email của bạn"
            keyboardType="email-address"
          />

          <CustomInput
            label="MẬT KHẨU"
            value={password}
            onChangeText={setPassword}
            placeholder="Nhập mật khẩu"
            secureTextEntry
          />

          {!!error && <Text style={styles.error}>{error}</Text>}

          <CustomButton
            title="ĐĂNG NHẬP"
            onPress={handleLogin}
            loading={loading}
            disabled={loading}
          />
        </View>

        <Text style={styles.footer}>
          LIBRARY SERVICE © 2026
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  logo: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logoIcon: {
    color: COLORS.primary,
    fontSize: 58,
    marginBottom: 8,
  },
  logoText: {
    color: COLORS.primary,
    fontSize: 23,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 12,
    letterSpacing: 4,
    marginTop: 8,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 25,
  },
  heading: {
    color: COLORS.primary,
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  description: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginBottom: 25,
  },
  error: {
    color: COLORS.danger,
    fontSize: 13,
    marginBottom: 15,
  },
  footer: {
    color: COLORS.textSecondary,
    textAlign: 'center',
    fontSize: 11,
    marginTop: 30,
    letterSpacing: 1,
  },
});

export default LoginScreen;
