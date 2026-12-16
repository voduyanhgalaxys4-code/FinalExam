import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CustomButton from '../components/CustomButton';

const ROLE_LABELS = {
  admin: 'QUẢN TRỊ VIÊN',
  librarian: 'THỦ THƯ',
};

const RoleAccessScreen = () => {
  const { user, signOut } = useAuth();
  const { colors } = useTheme();
  const roleLabel = ROLE_LABELS[user?.role] || 'TÀI KHOẢN';

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.logo, { color: colors.primary }]}>▤</Text>
      <Text style={[styles.title, { color: colors.primary }]}>LIBRARY SERVICE</Text>
      <Text style={[styles.role, { color: colors.text }]}>{roleLabel}</Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>Đăng nhập thành công{user?.name ? `, ${user.name}` : ''}.</Text>
      <Text style={[styles.note, { color: colors.textSecondary }]}>Khu vực quản lý dành cho vai trò này sẽ được hoàn thiện ở giai đoạn tiếp theo.</Text>
      <View style={styles.button}>
        <CustomButton title="ĐĂNG XUẤT" onPress={signOut} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  logo: { fontSize: 58, marginBottom: 8 },
  title: { fontSize: 22, fontWeight: 'bold', letterSpacing: 2 },
  role: { fontSize: 18, fontWeight: 'bold', marginTop: 32 },
  message: { fontSize: 15, marginTop: 14, textAlign: 'center' },
  note: { fontSize: 13, marginTop: 12, textAlign: 'center', lineHeight: 20 },
  button: { width: '100%', maxWidth: 320, marginTop: 30 },
});

export default RoleAccessScreen;
