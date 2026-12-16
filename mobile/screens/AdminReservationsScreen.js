import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, RefreshControl, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const FILTERS = [
  { key: 'all', label: 'TẤT CẢ' }, { key: 'pending', label: 'CHỜ DUYỆT' },
  { key: 'approved', label: 'ĐÃ DUYỆT' }, { key: 'fulfilled', label: 'ĐÃ BÀN GIAO' },
  { key: 'rejected', label: 'TỪ CHỐI' }, { key: 'cancelled', label: 'ĐÃ HỦY' },
];
const STATUS = { pending: 'Chờ duyệt', approved: 'Đã duyệt', fulfilled: 'Đã bàn giao', rejected: 'Từ chối', cancelled: 'Đã hủy' };
const dateText = value => value ? new Date(value).toLocaleDateString('vi-VN') : '—';

export default function AdminReservationsScreen() {
  const { colors } = useTheme();
  const [items, setItems] = useState([]); const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState(''); const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false); const [busyId, setBusyId] = useState(''); const [error, setError] = useState('');
  const load = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true); setError('');
    try { const data = await apiRequest('/reservations'); setItems(Array.isArray(data) ? data : []); }
    catch (e) { setError(e.message || 'Không thể tải danh sách đặt trước.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  useFocusEffect(useCallback(() => { load(true); }, [load]));
  const visible = useMemo(() => items.filter(x => (filter === 'all' || x.status === filter) &&
    `${x.userId?.name || ''} ${x.userId?.email || ''} ${x.bookId?.title || ''} ${x.bookId?.author || ''} ${x.bookCopyId?.copyCode || ''}`.toLowerCase().includes(search.toLowerCase())), [items, filter, search]);
  const update = (item, status) => Alert.alert('Xác nhận thao tác', status === 'fulfilled' ? 'Xác nhận bàn giao sách và tạo phiếu mượn với hạn trả mặc định 14 ngày?' : `Bạn muốn ${status === 'approved' ? 'duyệt' : 'từ chối'} yêu cầu này?`, [
    { text: 'Hủy', style: 'cancel' }, { text: 'Xác nhận', onPress: async () => {
      setBusyId(item._id);
      try { await apiRequest(`/reservations/${item._id}`, { method: 'PUT', body: JSON.stringify({ status }) }); await load(true); }
      catch (e) { Alert.alert('Không thể cập nhật', e.message || 'Vui lòng thử lại.'); }
      finally { setBusyId(''); }
    } },
  ]);
  const s = makeStyles(colors);
  return <ScrollView style={s.screen} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} tintColor={colors.primary} />}>
    <Text style={s.eyebrow}>ADMIN • REQUEST CONTROL</Text><Text style={s.title}>QUẢN LÝ ĐẶT TRƯỚC</Text>
    <Text style={s.desc}>Theo dõi yêu cầu đặt trước và xử lý theo trạng thái hiện tại.</Text>
    <View style={s.stats}><View style={s.stat}><Text style={s.statNum}>{items.length}</Text><Text style={s.statLabel}>TỔNG YÊU CẦU</Text></View><View style={s.stat}><Text style={s.statNum}>{items.filter(x => x.status === 'pending').length}</Text><Text style={s.statLabel}>CHỜ DUYỆT</Text></View><View style={s.stat}><Text style={s.statNum}>{items.filter(x => x.status === 'approved').length}</Text><Text style={s.statLabel}>ĐÃ DUYỆT</Text></View></View>
    <TextInput value={search} onChangeText={setSearch} placeholder="Tìm sách, độc giả, email, mã bản sao..." placeholderTextColor={colors.textSecondary} style={s.search}/>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>{FILTERS.map(f => <TouchableOpacity key={f.key} onPress={() => setFilter(f.key)} style={[s.filter, filter === f.key && s.filterActive]}><Text style={[s.filterText, filter === f.key && s.filterTextActive]}>{f.label}</Text></TouchableOpacity>)}</ScrollView>
    {loading ? <View style={s.state}><ActivityIndicator color={colors.primary}/><Text style={s.muted}>Đang tải yêu cầu...</Text></View> : error ? <View style={s.state}><Text style={s.error}>{error}</Text><TouchableOpacity onPress={() => load()} style={s.retry}><Text style={s.actionText}>THỬ LẠI</Text></TouchableOpacity></View> : visible.length === 0 ? <View style={s.state}><Text style={s.empty}>KHÔNG CÓ YÊU CẦU</Text><Text style={s.muted}>Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm.</Text></View> : visible.map(item => <View key={item._id} style={s.card}>
      <View style={s.cardTop}><Text style={s.book}>{item.bookId?.title || 'Sách không còn khả dụng'}</Text><Text style={s.status}>{STATUS[item.status] || item.status}</Text></View>
      <Text style={s.sub}>{item.bookId?.author || 'Chưa có tác giả'}{item.bookCopyId?.copyCode ? ` • ${item.bookCopyId.copyCode}` : ''}</Text>
      <View style={s.rule}/><Text style={s.label}>ĐỘC GIẢ</Text><Text style={s.value}>{item.userId?.name || 'Không xác định'}</Text><Text style={s.sub}>{item.userId?.email || '—'}</Text>
      <Text style={s.meta}>Ngày tạo: {dateText(item.createdAt)}{item.processedAt ? `  •  Xử lý: ${dateText(item.processedAt)}` : ''}</Text>
      {item.status === 'pending' && <View style={s.actions}><TouchableOpacity disabled={!!busyId} onPress={() => update(item, 'approved')} style={s.primary}><Text style={s.primaryText}>{busyId === item._id ? 'ĐANG XỬ LÝ...' : 'DUYỆT'}</Text></TouchableOpacity><TouchableOpacity disabled={!!busyId} onPress={() => update(item, 'rejected')} style={s.secondary}><Text style={s.secondaryText}>TỪ CHỐI</Text></TouchableOpacity></View>}
      {item.status === 'approved' && <TouchableOpacity disabled={!!busyId} onPress={() => update(item, 'fulfilled')} style={s.primary}><Text style={s.primaryText}>{busyId === item._id ? 'ĐANG XỬ LÝ...' : 'XÁC NHẬN BÀN GIAO & TẠO PHIẾU MƯỢN'}</Text></TouchableOpacity>}
    </View>)}
    <Text style={s.footer}>LIBRARY SERVICE • RESERVATION MANAGEMENT</Text>
  </ScrollView>;
}
function makeStyles(c) { return StyleSheet.create({ screen:{flex:1,backgroundColor:c.background},content:{padding:16,paddingBottom:35},eyebrow:{color:c.primary,fontSize:9,fontWeight:'900',letterSpacing:1.8},title:{color:c.text,fontSize:22,fontWeight:'900',marginTop:7},desc:{color:c.textSecondary,fontSize:12,lineHeight:19,marginTop:7,marginBottom:15},stats:{flexDirection:'row',gap:8,marginBottom:13},stat:{flex:1,backgroundColor:c.surface,borderColor:c.border,borderWidth:1,borderRadius:12,padding:12},statNum:{color:c.primary,fontSize:23,fontWeight:'900'},statLabel:{color:c.textSecondary,fontSize:8,fontWeight:'900',marginTop:4},search:{color:c.text,backgroundColor:c.input,borderColor:c.border,borderWidth:1,borderRadius:10,padding:12,fontSize:12},filters:{gap:7,paddingVertical:13},filter:{borderWidth:1,borderColor:c.border,backgroundColor:c.surface,borderRadius:20,paddingHorizontal:12,paddingVertical:8},filterActive:{borderColor:c.primary,backgroundColor:c.cardAccent},filterText:{color:c.textSecondary,fontSize:9,fontWeight:'900'},filterTextActive:{color:c.primary},state:{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:13,padding:23,alignItems:'center'},muted:{color:c.textSecondary,fontSize:11,textAlign:'center',marginTop:8},error:{color:c.danger,fontSize:12,textAlign:'center'},retry:{borderWidth:1,borderColor:c.primary,borderRadius:8,padding:10,marginTop:12},actionText:{color:c.primary,fontSize:10,fontWeight:'900'},empty:{color:c.primary,fontWeight:'900',fontSize:12},card:{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:14,padding:14,marginBottom:10},cardTop:{flexDirection:'row',justifyContent:'space-between',gap:8},book:{color:c.text,fontSize:14,fontWeight:'900',flex:1,lineHeight:20},status:{color:c.primary,fontSize:9,fontWeight:'900'},sub:{color:c.textSecondary,fontSize:10,marginTop:5},rule:{height:1,backgroundColor:c.border,marginVertical:10},label:{color:c.textSecondary,fontSize:8,fontWeight:'900',letterSpacing:1},value:{color:c.text,fontSize:12,fontWeight:'800',marginTop:4},meta:{color:c.textSecondary,fontSize:9,marginTop:12},actions:{flexDirection:'row',gap:8,marginTop:13},primary:{backgroundColor:c.primary,borderRadius:9,padding:11,alignItems:'center',marginTop:12,flex:1},primaryText:{color:'#17130b',fontSize:9,fontWeight:'900',textAlign:'center'},secondary:{borderWidth:1,borderColor:c.danger,borderRadius:9,padding:11,alignItems:'center',marginTop:12,flex:1},secondaryText:{color:c.danger,fontSize:9,fontWeight:'900'},footer:{color:c.textSecondary,textAlign:'center',fontSize:8,letterSpacing:1,marginTop:18}}); }
