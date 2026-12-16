import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator, StyleSheet } from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';

const LINKS = [
  { route: 'LibrarianReservations', icon: '▣', title: 'ĐẶT TRƯỚC', hint: 'Duyệt, từ chối và bàn giao sách', key: 'reservations' },
  { route: 'LibrarianBorrows', icon: '⇄', title: 'MƯỢN & TRẢ', hint: 'Lập phiếu mượn và xác nhận trả sách', key: 'borrows' },
  { route: 'LibrarianRenewals', icon: '⟳', title: 'GIA HẠN', hint: 'Xử lý yêu cầu gia hạn của độc giả', key: 'renewals' },
];

export default function LibrarianDashboardScreen({ navigation }) {
  const { user, signOut } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();
  const [counts, setCounts] = useState({ reservations: 0, borrows: 0, renewals: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true); setError('');
    try {
      const [r, b, n] = await Promise.all([apiRequest('/reservations?status=pending'), apiRequest('/borrow-records?status=active'), apiRequest('/renewals?status=pending')]);
      setCounts({ reservations: Array.isArray(r) ? r.length : 0, borrows: Array.isArray(b) ? b.length : 0, renewals: Array.isArray(n) ? n.length : 0 });
    } catch (e) { setError(e.message || 'Không thể tải dữ liệu.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { const unsub = navigation.addListener('focus', () => load(true)); load(); return unsub; }, [navigation, load]);
  const s = styles(colors);
  return <ScrollView style={s.screen} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}>
    <View style={s.top}><View style={s.brandRow}><View style={s.logo}><Text style={s.logoText}>▤</Text></View><View><Text style={s.brand}>LIBRARY SERVICE</Text><Text style={s.sub}>LIBRARIAN WORKSPACE</Text></View></View><TouchableOpacity style={s.theme} onPress={toggleTheme}><Text style={s.themeText}>{mode === 'dark' ? '☀' : '☾'}</Text></TouchableOpacity></View>
    <View style={s.hero}><Text style={s.eyebrow}>STAFF PORTAL • LIBRARY OPERATIONS</Text><Text style={s.title}>TRUNG TÂM THỦ THƯ</Text><Text style={s.name}>Xin chào, {user?.name || 'Thủ thư'}</Text><View style={s.rule}/><Text style={s.desc}>Quản lý hoạt động mượn trả và hỗ trợ độc giả tại thư viện.</Text><View style={s.pill}><Text style={s.pillText}>LIBRARIAN</Text></View></View>
    <Text style={s.section}>TỔNG QUAN CÔNG VIỆC</Text>
    {loading ? <View style={s.state}><ActivityIndicator color={colors.primary}/><Text style={s.hint}>Đang tải dữ liệu...</Text></View> : error ? <TouchableOpacity style={s.state} onPress={() => load()}><Text style={s.error}>{error}</Text><Text style={s.hint}>Chạm để thử lại</Text></TouchableOpacity> : <View style={s.stats}>{LINKS.map(x => <View key={x.key} style={s.stat}><Text style={s.statIcon}>{x.icon}</Text><Text style={s.statValue}>{counts[x.key]}</Text><Text style={s.statLabel}>{x.title} CHỜ XỬ LÝ</Text></View>)}</View>}
    <Text style={s.section}>NGHIỆP VỤ THƯ VIỆN</Text>
    {LINKS.map(x => <TouchableOpacity key={x.route} style={s.link} onPress={() => navigation.navigate(x.route)} activeOpacity={0.82}><View style={s.linkIcon}><Text style={s.linkIconText}>{x.icon}</Text></View><View style={{flex:1}}><Text style={s.linkTitle}>{x.title}</Text><Text style={s.linkHint}>{x.hint}</Text></View><Text style={s.arrow}>›</Text></TouchableOpacity>)}
    <TouchableOpacity style={s.refresh} onPress={() => load(true)}><Text style={s.refreshText}>⟳  LÀM MỚI DỮ LIỆU</Text></TouchableOpacity><TouchableOpacity style={s.logout} onPress={signOut}><Text style={s.logoutText}>ĐĂNG XUẤT</Text></TouchableOpacity><Text style={s.footer}>LIBRARY SERVICE • LIBRARIAN PORTAL</Text>
  </ScrollView>;
}
function styles(c) { return StyleSheet.create({ screen:{flex:1,backgroundColor:c.background},content:{padding:18,paddingBottom:35},top:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',marginBottom:20},brandRow:{flexDirection:'row',alignItems:'center',gap:11},logo:{width:43,height:43,borderRadius:12,borderWidth:1,borderColor:c.primary,backgroundColor:c.surface,alignItems:'center',justifyContent:'center'},logoText:{color:c.primary,fontSize:25},brand:{color:c.primary,fontSize:15,fontWeight:'900',letterSpacing:1.8},sub:{color:c.textSecondary,fontSize:9,letterSpacing:1.5,marginTop:3},theme:{width:42,height:42,borderRadius:21,borderWidth:1,borderColor:c.border,alignItems:'center',justifyContent:'center',backgroundColor:c.surface},themeText:{color:c.primary,fontSize:21},hero:{backgroundColor:c.surface,borderWidth:1,borderColor:c.primary,borderRadius:20,padding:20,marginBottom:25},eyebrow:{color:c.primary,fontSize:9,letterSpacing:1.7,fontWeight:'800'},title:{color:c.text,fontSize:24,fontWeight:'900',letterSpacing:1,marginTop:14},name:{color:c.primary,fontSize:17,fontWeight:'800',marginTop:8},rule:{width:60,height:3,backgroundColor:c.primary,marginVertical:14,borderRadius:3},desc:{color:c.textSecondary,fontSize:13,lineHeight:20},pill:{alignSelf:'flex-start',borderWidth:1,borderColor:c.primary,borderRadius:20,paddingHorizontal:11,paddingVertical:5,marginTop:16},pillText:{color:c.primary,fontSize:9,fontWeight:'900',letterSpacing:1},section:{color:c.text,fontSize:15,fontWeight:'900',letterSpacing:1,marginBottom:12,marginTop:5},stats:{flexDirection:'row',gap:8,marginBottom:24},stat:{flex:1,minHeight:105,backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:14,padding:11},statIcon:{color:c.primary,fontSize:18},statValue:{color:c.primary,fontSize:25,fontWeight:'900',marginTop:5},statLabel:{color:c.textSecondary,fontSize:8,fontWeight:'800',marginTop:4},state:{padding:22,backgroundColor:c.surface,borderRadius:14,alignItems:'center',marginBottom:22},hint:{color:c.textSecondary,fontSize:12,marginTop:8},error:{color:c.danger,textAlign:'center'},link:{flexDirection:'row',alignItems:'center',gap:13,backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:15,padding:14,marginBottom:10},linkIcon:{width:43,height:43,borderRadius:12,backgroundColor:c.cardAccent,alignItems:'center',justifyContent:'center'},linkIconText:{color:c.primary,fontSize:22},linkTitle:{color:c.primary,fontSize:12,fontWeight:'900',letterSpacing:0.8},linkHint:{color:c.textSecondary,fontSize:10,marginTop:5},arrow:{color:c.primary,fontSize:26},refresh:{borderWidth:1,borderColor:c.primary,borderRadius:11,padding:14,alignItems:'center',marginTop:8},refreshText:{color:c.primary,fontSize:11,fontWeight:'900'},logout:{backgroundColor:c.primary,borderRadius:11,padding:14,alignItems:'center',marginTop:10},logoutText:{color:'#17130b',fontSize:11,fontWeight:'900',letterSpacing:1},footer:{color:c.textSecondary,textAlign:'center',fontSize:9,letterSpacing:1.2,marginTop:20}}); }
