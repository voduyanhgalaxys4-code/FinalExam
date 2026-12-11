import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/theme';

const ProfileScreen = () => {
  const { user, signOut } = useAuth();

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      const confirmed = globalThis.confirm(
        'Bạn có chắc chắn muốn đăng xuất?'
      );

      if (confirmed) {
        signOut();
      }

      return;
    }

    Alert.alert(
      'Đăng xuất',
      'Bạn có chắc chắn muốn đăng xuất?',
      [
        { text: 'Ở lại', style: 'cancel' },
        {
          text: 'Đăng xuất',
          style: 'destructive',
          onPress: signOut,
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>
          {user?.name?.charAt(0)?.toUpperCase() || 'Đ'}
        </Text>
      </View>

      <Text style={styles.name}>{user?.name || 'Độc giả'}</Text>
      <Text style={styles.role}>THÀNH VIÊN THƯ VIỆN</Text>

      <View style={styles.card}>
        <Text style={styles.heading}>THÔNG TIN CÁ NHÂN</Text>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Họ và tên</Text>
          <Text style={styles.value}>{user?.name || 'Chưa cập nhật'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Email</Text>
          <Text style={styles.value}>{user?.email || 'Chưa cập nhật'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Số điện thoại</Text>
          <Text style={styles.value}>{user?.phone || 'Chưa cập nhật'}</Text>
        </View>

        <View style={styles.infoRow}>
          <Text style={styles.label}>Địa chỉ</Text>
          <Text style={styles.value}>{user?.address || 'Chưa cập nhật'}</Text>
        </View>
      </View>

      <TouchableOpacity
        style={styles.logoutButton}
        onPress={handleLogout}
        activeOpacity={0.8}
      >
        <Text style={styles.logoutText}>ĐĂNG XUẤT</Text>
      </TouchableOpacity>

      <Text style={styles.footer}>LIBRARY SERVICE © 2026</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 22,
    alignItems: 'center',
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#29251d',
    borderWidth: 2,
    borderColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
  },
  avatarText: {
    color: COLORS.primary,
    fontSize: 38,
    fontWeight: 'bold',
  },
  name: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: 'bold',
    marginTop: 17,
  },
  role: {
    color: COLORS.primary,
    fontSize: 11,
    letterSpacing: 2,
    marginTop: 7,
  },
  card: {
    width: '100%',
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 18,
    marginTop: 30,
  },
  heading: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  infoRow: {
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  label: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginBottom: 6,
  },
  value: {
    color: COLORS.text,
    fontSize: 13,
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#963d3d',
    padding: 15,
    borderRadius: 6,
    alignItems: 'center',
    marginTop: 25,
  },
  logoutText: {
    color: '#fff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  footer: {
    color: COLORS.textSecondary,
    fontSize: 10,
    marginTop: 30,
    letterSpacing: 1,
  },
});

export default ProfileScreen;
