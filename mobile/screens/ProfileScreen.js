import React, { useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert, Platform,
  ScrollView, Animated, Easing,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

const ProfileScreen = () => {
  const { user, signOut } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();

  const intro = useRef(new Animated.Value(0)).current;
  const avatarScale = useRef(new Animated.Value(0.82)).current;
  const settingsAnim = useRef(new Animated.Value(0)).current;
  const infoAnim = useRef(new Animated.Value(0)).current;
  const footerAnim = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const themePress = useRef(new Animated.Value(1)).current;
  const logoutPress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    const entrance = Animated.sequence([
      Animated.parallel([
        Animated.timing(intro, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.spring(avatarScale, { toValue: 1, friction: 6, tension: 75, useNativeDriver: true }),
      ]),
      Animated.stagger(150, [settingsAnim, infoAnim, footerAnim].map(value =>
        Animated.timing(value, { toValue: 1, duration: 520, easing: Easing.out(Easing.cubic), useNativeDriver: true })
      )),
    ]);
    entrance.start();

    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 1900, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    glowLoop.start();
    return () => { entrance.stop(); glowLoop.stop(); };
  }, []);

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (globalThis.confirm('Bạn có chắc chắn muốn đăng xuất?')) signOut();
      return;
    }
    Alert.alert('Đăng xuất', 'Bạn có chắc chắn muốn đăng xuất?', [
      { text: 'Ở lại', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: signOut },
    ]);
  };

  const pressIn = value => Animated.spring(value, { toValue: 0.96, useNativeDriver: true, speed: 25, bounciness: 5 }).start();
  const pressOut = value => Animated.spring(value, { toValue: 1, useNativeDriver: true, speed: 20, bounciness: 7 }).start();
  const entranceStyle = value => ({ opacity: value, transform: [{ translateY: value.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }] });
  const goldGlowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.42] });
  const goldGlowScale = glow.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.08] });

  const infoRows = [
    ['Họ và tên', user?.name],
    ['Email', user?.email],
    ['Số điện thoại', user?.phone],
    ['Địa chỉ', user?.address],
  ];

  return (
    <ScrollView style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <Animated.View style={[styles.profileHeader, entranceStyle(intro)]}>
        <Animated.View style={[styles.avatarGlow, { backgroundColor: colors.primary, opacity: goldGlowOpacity, transform: [{ scale: goldGlowScale }] }]} />
        <Animated.View style={[styles.avatar, { backgroundColor: colors.cardAccent || colors.surfaceLight || colors.surface, borderColor: colors.primary, transform: [{ scale: avatarScale }] }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>{user?.name?.charAt(0)?.toUpperCase() || 'Đ'}</Text>
        </Animated.View>
        <Text style={[styles.name, { color: colors.text }]}>{user?.name || 'Độc giả'}</Text>
        <View style={[styles.rolePill, { borderColor: colors.primary, backgroundColor: colors.surface }]}>
          <Text style={[styles.role, { color: colors.primary }]}>✦  THÀNH VIÊN THƯ VIỆN  ✦</Text>
        </View>
      </Animated.View>

      <Animated.View style={[styles.card, entranceStyle(settingsAnim), { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.headingRow}>
          <Text style={[styles.headingIcon, { color: colors.primary }]}>◐</Text>
          <Text style={[styles.heading, { color: colors.primary }]}>CÀI ĐẶT GIAO DIỆN</Text>
        </View>
        <Text style={[styles.settingDescription, { color: colors.textSecondary }]}>Chọn chế độ hiển thị cho ứng dụng</Text>
        <Animated.View style={{ transform: [{ scale: themePress }] }}>
          <TouchableOpacity
            onPress={toggleTheme}
            onPressIn={() => pressIn(themePress)}
            onPressOut={() => pressOut(themePress)}
            activeOpacity={1}
            style={[styles.themeButton, { backgroundColor: colors.cardAccent || colors.surfaceLight || colors.background, borderColor: colors.primary }]}
          >
            <Text style={[styles.themeButtonText, { color: colors.primary }]}>{mode === 'dark' ? '☀  Chuyển sang Light Mode' : '☾  Chuyển sang Dark Mode'}</Text>
          </TouchableOpacity>
        </Animated.View>
        <Text style={[styles.modeLabel, { color: colors.textSecondary }]}>Đang sử dụng: {mode === 'dark' ? 'Dark Gold' : 'Light Gold'}</Text>
      </Animated.View>

      <Animated.View style={[styles.card, entranceStyle(infoAnim), { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.headingRow}>
          <Text style={[styles.headingIcon, { color: colors.primary }]}>▤</Text>
          <Text style={[styles.heading, { color: colors.primary }]}>THÔNG TIN CÁ NHÂN</Text>
        </View>
        {infoRows.map(([label, value], index) => (
          <View key={label} style={[styles.infoRow, { borderBottomColor: colors.border, borderBottomWidth: index === infoRows.length - 1 ? 0 : 1 }]}>
            <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>
            <Text style={[styles.value, { color: colors.text }]}>{value || 'Chưa cập nhật'}</Text>
          </View>
        ))}
      </Animated.View>

      <Animated.View style={[styles.logoutWrap, entranceStyle(footerAnim), { transform: [{ scale: logoutPress }] }]}>
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          onPressIn={() => pressIn(logoutPress)}
          onPressOut={() => pressOut(logoutPress)}
          activeOpacity={1}
        >
          <Text style={styles.logoutText}>↪  ĐĂNG XUẤT</Text>
        </TouchableOpacity>
      </Animated.View>
      <Animated.Text style={[styles.footer, { color: colors.textSecondary }, entranceStyle(footerAnim)]}>LIBRARY SERVICE  •  © 2026</Animated.Text>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingTop: 24, paddingBottom: 34, alignItems: 'center' },
  profileHeader: { width: '100%', alignItems: 'center', paddingTop: 8, paddingBottom: 6 },
  avatarGlow: { position: 'absolute', top: 0, width: 112, height: 112, borderRadius: 56 },
  avatar: { width: 92, height: 92, borderRadius: 46, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginTop: 10, elevation: 8, shadowColor: '#d6a84b', shadowOpacity: 0.28, shadowRadius: 15, shadowOffset: { width: 0, height: 0 } },
  avatarText: { fontSize: 38, fontWeight: '900' },
  name: { fontSize: 23, fontWeight: '800', marginTop: 16, letterSpacing: 0.3 },
  rolePill: { marginTop: 9, borderWidth: 1, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 7 },
  role: { fontSize: 9, letterSpacing: 1.5, fontWeight: '800' },
  card: { width: '100%', borderWidth: 1, borderRadius: 16, padding: 18, marginTop: 20, overflow: 'hidden', elevation: 4, shadowColor: '#000', shadowOpacity: 0.16, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  headingRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 11 },
  headingIcon: { fontSize: 19, marginRight: 9 },
  heading: { fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  settingDescription: { fontSize: 12, marginBottom: 15 },
  themeButton: { paddingVertical: 14, paddingHorizontal: 12, borderRadius: 11, borderWidth: 1, alignItems: 'center' },
  themeButtonText: { fontSize: 13, fontWeight: '800' },
  modeLabel: { fontSize: 11, marginTop: 11, letterSpacing: 0.2 },
  infoRow: { paddingVertical: 13 },
  label: { fontSize: 10, marginBottom: 6, letterSpacing: 0.6, textTransform: 'uppercase' },
  value: { fontSize: 13, fontWeight: '600' },
  logoutWrap: { width: '100%', marginTop: 24 },
  logoutButton: { backgroundColor: '#963d3d', padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#bd6262' },
  logoutText: { color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 1 },
  footer: { fontSize: 9, marginTop: 25, letterSpacing: 1.5 },
});

export default ProfileScreen;
