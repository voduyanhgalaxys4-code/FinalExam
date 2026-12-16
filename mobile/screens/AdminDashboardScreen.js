import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  ActivityIndicator, Animated, Easing, RefreshControl,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';

const STAT_ITEMS = [
  { key: 'totalUsers', label: 'TỔNG NGƯỜI DÙNG', icon: '♙', group: 'USERS' },
  { key: 'totalReaders', label: 'ĐỘC GIẢ', icon: '♧', group: 'USERS' },
  { key: 'totalBooks', label: 'ĐẦU SÁCH', icon: '▤', group: 'BOOKS' },
  { key: 'totalCopies', label: 'TỔNG BẢN SÁCH', icon: '▥', group: 'BOOKS' },
  { key: 'availableCopies', label: 'SÁCH CÓ SẴN', icon: '✓', group: 'BOOKS' },
  { key: 'borrowedCopies', label: 'SÁCH ĐANG MƯỢN', icon: '↗', group: 'BORROWS' },
  { key: 'activeBorrows', label: 'PHIẾU ĐANG MƯỢN', icon: '◷', group: 'BORROWS' },
  { key: 'overdueBorrows', label: 'PHIẾU QUÁ HẠN', icon: '!', group: 'BORROWS', alert: true },
  { key: 'pendingReservations', label: 'ĐẶT TRƯỚC CHỜ DUYỆT', icon: '▣', group: 'REQUESTS' },
  { key: 'pendingRenewals', label: 'GIA HẠN CHỜ DUYỆT', icon: '⟳', group: 'REQUESTS' },
];

export default function AdminDashboardScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const entrance = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true); else setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/dashboard');
      setStatistics(result?.statistics || null);
      if (!result?.statistics) setError('Máy chủ chưa trả về dữ liệu thống kê hợp lệ.');
    } catch (e) {
      setError(e?.message || 'Không thể tải dữ liệu Dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadDashboard(); }, [loadDashboard]);
  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 850, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
    const loop = Animated.loop(Animated.sequence([
      Animated.timing(glow, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      Animated.timing(glow, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
    ]));
    loop.start();
    return () => loop.stop();
  }, [entrance, glow]);

  const styles = makeStyles(colors);
  const translateY = entrance.interpolate({ inputRange: [0, 1], outputRange: [22, 0] });
  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.48] });
  const groups = [
    { id: 'USERS', title: 'NGƯỜI DÙNG' },
    { id: 'BOOKS', title: 'KHO SÁCH' },
    { id: 'BORROWS', title: 'MƯỢN & TRẢ' },
    { id: 'REQUESTS', title: 'YÊU CẦU ĐANG CHỜ' },
  ];

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadDashboard(true)} tintColor={colors.primary} />}>
      <View style={styles.topbar}>
        <View style={styles.brandRow}>
          <View style={styles.logo}><Text style={styles.logoText}>▤</Text></View>
          <View><Text style={styles.brand}>LIBRARY SERVICE</Text><Text style={styles.brandSub}>ADMIN CONTROL CENTER</Text></View>
        </View>
        <TouchableOpacity onPress={toggleTheme} style={styles.themeButton} activeOpacity={0.75}>
          <Text style={styles.themeButtonText}>{mode === 'dark' ? '☀' : '☾'}</Text>
        </TouchableOpacity>
      </View>

      <Animated.View style={[styles.hero, { opacity: entrance, transform: [{ translateY }] }]}>
        <Animated.View pointerEvents="none" style={[styles.heroGlow, { opacity: glowOpacity }]} />
        <Text style={styles.eyebrow}>SYSTEM OVERVIEW • ADMINISTRATOR</Text>
        <Text style={styles.heroTitle}>BẢNG ĐIỀU KHIỂN</Text>
        <Text style={styles.heroName}>Xin chào, {user?.name || 'Quản trị viên'}</Text>
        <View style={styles.goldRule} />
        <Text style={styles.heroDescription}>Theo dõi tình hình hoạt động và các chỉ số của thư viện.</Text>
        <View style={styles.heroFooter}><Text style={styles.heroFooterText}>KNOWLEDGE • STORIES • DISCOVERY</Text><Text style={styles.adminPill}>ADMIN</Text></View>
      </Animated.View>

      <View style={styles.sectionHeading}><Text style={styles.sectionEyebrow}>LIVE LIBRARY DATA</Text><Text style={styles.sectionTitle}>THỐNG KÊ TỔNG QUAN</Text></View>

      {loading ? (
        <View style={styles.stateBox}><ActivityIndicator size="large" color={colors.primary} /><Text style={styles.stateText}>Đang tải dữ liệu thống kê...</Text></View>
      ) : error ? (
        <View style={styles.stateBox}><Text style={styles.errorTitle}>CHƯA TẢI ĐƯỢC DỮ LIỆU</Text><Text style={styles.stateText}>{error}</Text><TouchableOpacity style={styles.retryButton} onPress={() => loadDashboard()}><Text style={styles.retryText}>THỬ LẠI</Text></TouchableOpacity></View>
      ) : (
        groups.map((group, groupIndex) => (
          <View key={group.id} style={styles.group}>
            <Text style={styles.groupTitle}>{group.title}</Text>
            <View style={styles.grid}>
              {STAT_ITEMS.filter(item => item.group === group.id).map((item, index) => {
                const itemIndex = STAT_ITEMS.indexOf(item);
                const delay = itemIndex * 85;
                const itemOpacity = entrance.interpolate({ inputRange: [0, Math.min(0.99, delay / 1800 + 0.01), 1], outputRange: [0, 0, 1] });
                const itemY = entrance.interpolate({ inputRange: [0, 1], outputRange: [18 + (index % 2) * 5, 0] });
                const value = statistics?.[item.key];
                return (
                  <Animated.View key={item.key} style={[styles.statCard, item.alert && Number(value) > 0 ? styles.alertCard : null, { opacity: itemOpacity, transform: [{ translateY: itemY }] }]}>
                    <View style={styles.statTop}><Text style={styles.statIcon}>{item.icon}</Text><View style={styles.statDot} /></View>
                    <Text style={[styles.statValue, item.alert && Number(value) > 0 ? styles.alertValue : null]}>{Number.isFinite(Number(value)) ? Number(value).toLocaleString('vi-VN') : '—'}</Text>
                    <Text style={styles.statLabel}>{item.label}</Text>
                  </Animated.View>
                );
              })}
            </View>
          </View>
        ))
      )}

      <View style={styles.bottomActions}>
        <TouchableOpacity style={styles.manageBooksAction} onPress={() => navigation.navigate('AdminBooks')} activeOpacity={0.82}>
          <Text style={styles.manageBooksText}>▤  QUẢN LÝ KHO SÁCH</Text>
          <Text style={styles.manageBooksHint}>Xem danh sách, tìm kiếm và lọc đầu sách</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.manageBooksAction} onPress={() => navigation.navigate('AdminUsers')} activeOpacity={0.82}>
          <Text style={styles.manageBooksText}>♙  QUẢN LÝ NGƯỜI DÙNG</Text>
          <Text style={styles.manageBooksHint}>Tạo, cập nhật và quản lý tài khoản theo vai trò</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.manageBooksAction} onPress={() => navigation.navigate('AdminBorrowRecords')} activeOpacity={0.82}>
          <Text style={styles.manageBooksText}>↗  LỊCH SỬ MƯỢN & TRẢ</Text>
          <Text style={styles.manageBooksHint}>Theo dõi phiếu mượn, độc giả và sách quá hạn</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.manageBooksAction} onPress={() => navigation.navigate('AdminReservations')} activeOpacity={0.82}>
          <Text style={styles.manageBooksText}>▣  QUẢN LÝ ĐẶT TRƯỚC</Text>
          <Text style={styles.manageBooksHint}>Theo dõi, duyệt và xác nhận bàn giao sách đặt trước</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.manageBooksAction} onPress={() => navigation.navigate('AdminRenewals')} activeOpacity={0.82}>
          <Text style={styles.manageBooksText}>⟳  QUẢN LÝ GIA HẠN</Text>
          <Text style={styles.manageBooksHint}>Xem xét và xử lý yêu cầu thay đổi hạn trả</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.manageBooksAction} onPress={() => navigation.navigate('AdminReports')} activeOpacity={0.82}>
          <Text style={styles.manageBooksText}>▥  BÁO CÁO & THỐNG KÊ</Text>
          <Text style={styles.manageBooksHint}>Tổng hợp tình hình mượn trả, đầu sách phổ biến và hoạt động thư viện</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.refreshAction} onPress={() => loadDashboard(true)} activeOpacity={0.8}><Text style={styles.actionText}>⟳  LÀM MỚI THỐNG KÊ</Text></TouchableOpacity>
        <TouchableOpacity style={styles.logoutAction} onPress={signOut} activeOpacity={0.8}><Text style={styles.logoutText}>ĐĂNG XUẤT</Text></TouchableOpacity>
      </View>
      <Text style={styles.footer}>LIBRARY SERVICE  •  ADMIN PORTAL</Text>
    </ScrollView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 18, paddingBottom: 36 },
    topbar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }, brandRow: { flexDirection: 'row', alignItems: 'center', gap: 11 },
    logo: { width: 43, height: 43, borderRadius: 12, borderWidth: 1, borderColor: c.primary, backgroundColor: c.surface, alignItems: 'center', justifyContent: 'center' }, logoText: { color: c.primary, fontSize: 25 },
    brand: { color: c.primary, fontSize: 15, fontWeight: '900', letterSpacing: 1.8 }, brandSub: { color: c.textSecondary, fontSize: 9, letterSpacing: 1.5, marginTop: 3 },
    themeButton: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, borderColor: c.border, alignItems: 'center', justifyContent: 'center', backgroundColor: c.surface }, themeButtonText: { color: c.primary, fontSize: 21 },
    hero: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.primary, borderRadius: 20, padding: 20, overflow: 'hidden', marginBottom: 26 }, heroGlow: { position: 'absolute', width: 180, height: 180, borderRadius: 90, backgroundColor: c.primary, right: -75, top: -90 },
    eyebrow: { color: c.primary, fontSize: 9, letterSpacing: 2, fontWeight: '800' }, heroTitle: { color: c.text, fontSize: 25, fontWeight: '900', letterSpacing: 1.2, marginTop: 13 }, heroName: { color: c.primary, fontSize: 17, fontWeight: '800', marginTop: 8 }, goldRule: { width: 62, height: 3, backgroundColor: c.primary, borderRadius: 3, marginVertical: 15 }, heroDescription: { color: c.textSecondary, fontSize: 13, lineHeight: 20 }, heroFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 20 }, heroFooterText: { color: c.textSecondary, fontSize: 8, letterSpacing: 1.2 }, adminPill: { color: c.primary, borderColor: c.primary, borderWidth: 1, borderRadius: 20, paddingHorizontal: 11, paddingVertical: 5, fontSize: 9, fontWeight: '900', overflow: 'hidden' },
    sectionHeading: { marginBottom: 15 }, sectionEyebrow: { color: c.primary, fontSize: 9, letterSpacing: 2, fontWeight: '800' }, sectionTitle: { color: c.text, fontSize: 18, fontWeight: '900', marginTop: 5, letterSpacing: 0.5 },
    group: { marginBottom: 19 }, groupTitle: { color: c.textSecondary, fontSize: 10, fontWeight: '800', letterSpacing: 1.7, marginBottom: 9 }, grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    statCard: { width: '48%', flexGrow: 1, minHeight: 125, backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 15, padding: 13 }, alertCard: { borderColor: '#b85c4c' }, statTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }, statIcon: { color: c.primary, fontSize: 20, fontWeight: '700' }, statDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: c.primary, opacity: 0.8 }, statValue: { color: c.primary, fontSize: 27, fontWeight: '900', marginTop: 10 }, alertValue: { color: '#e17a68' }, statLabel: { color: c.textSecondary, fontSize: 9, fontWeight: '800', letterSpacing: 0.5, marginTop: 4, lineHeight: 14 },
    stateBox: { backgroundColor: c.surface, borderRadius: 15, borderWidth: 1, borderColor: c.border, padding: 24, alignItems: 'center', marginBottom: 18 }, stateText: { color: c.textSecondary, textAlign: 'center', fontSize: 12, lineHeight: 19, marginTop: 10 }, errorTitle: { color: '#d97868', fontSize: 12, fontWeight: '900', letterSpacing: 1 }, retryButton: { marginTop: 16, borderWidth: 1, borderColor: c.primary, borderRadius: 9, paddingHorizontal: 22, paddingVertical: 10 }, retryText: { color: c.primary, fontSize: 11, fontWeight: '900' },
    bottomActions: { gap: 10, marginTop: 7 }, manageBooksAction: { borderRadius: 13, borderWidth: 1, borderColor: c.primary, backgroundColor: c.surface, padding: 15 }, manageBooksText: { color: c.primary, fontSize: 12, fontWeight: '900', letterSpacing: 0.8 }, manageBooksHint: { color: c.textSecondary, fontSize: 10, marginTop: 5 }, refreshAction: { borderRadius: 11, borderWidth: 1, borderColor: c.primary, padding: 14, alignItems: 'center' }, actionText: { color: c.primary, fontSize: 11, fontWeight: '900', letterSpacing: 0.7 }, logoutAction: { borderRadius: 11, backgroundColor: c.primary, padding: 14, alignItems: 'center' }, logoutText: { color: '#17130b', fontSize: 11, fontWeight: '900', letterSpacing: 1 }, footer: { color: c.textSecondary, textAlign: 'center', fontSize: 9, letterSpacing: 1.3, marginTop: 22 },
  });
}
