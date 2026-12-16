import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  ActivityIndicator, RefreshControl, Alert,
} from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';
import { useAuth } from '../context/AuthContext';

const ROLE_LABELS = { admin: 'ADMIN', librarian: 'THỦ THƯ', reader: 'ĐỘC GIẢ' };

export default function AdminUsersScreen({ navigation }) {
  const { colors } = useTheme();
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadUsers = useCallback(async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError('');
    try {
      const result = await apiRequest('/users');
      setUsers(Array.isArray(result) ? result : result.users || []);
    } catch (e) { setError(e.message || 'Không thể tải danh sách người dùng.'); }
    finally { setLoading(false); setRefreshing(false); }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => loadUsers(true));
    return unsubscribe;
  }, [navigation, loadUsers]);

  const filtered = useMemo(() => users.filter(item => {
    const term = search.trim().toLowerCase();
    const matches = !term || [item.name, item.email, item.phone].some(v => String(v || '').toLowerCase().includes(term));
    return matches && (role === 'all' || item.role === role);
  }), [users, search, role]);

  const removeUser = (item) => {
    if (String(item._id) === String(currentUser?._id || currentUser?.id)) {
      Alert.alert('Không thể xóa', 'Bạn không thể xóa tài khoản đang đăng nhập.');
      return;
    }
    Alert.alert('Xóa tài khoản?', `Bạn có chắc muốn xóa ${item.name}? Backend sẽ từ chối nếu tài khoản có lịch sử mượn, đặt trước hoặc gia hạn.`, [
      { text: 'Hủy', style: 'cancel' },
      { text: 'Xóa', style: 'destructive', onPress: async () => {
        try { await apiRequest(`/users/${item._id}`, { method: 'DELETE' }); Alert.alert('Thành công', 'Đã xóa tài khoản.'); loadUsers(true); }
        catch (e) { Alert.alert('Không thể xóa', e.message || 'Yêu cầu bị từ chối.'); }
      } },
    ]);
  };

  const s = makeStyles(colors);
  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadUsers(true)} tintColor={colors.primary} />}>
      <View style={s.hero}>
        <Text style={s.kicker}>ADMIN CONTROL CENTER</Text>
        <Text style={s.title}>QUẢN LÝ NGƯỜI DÙNG</Text>
        <Text style={s.subtitle}>Quản lý tài khoản Admin, Thủ thư và Độc giả.</Text>
        <View style={s.countRow}><Text style={s.count}>{users.length}</Text><Text style={s.countLabel}>TÀI KHOẢN TRONG HỆ THỐNG</Text></View>
      </View>
      <TouchableOpacity style={s.addButton} onPress={() => navigation.navigate('AdminUserForm', { mode: 'create' })}>
        <Text style={s.addText}>＋  TẠO TÀI KHOẢN MỚI</Text>
      </TouchableOpacity>
      <TextInput value={search} onChangeText={setSearch} placeholder="Tìm theo tên, email hoặc số điện thoại..." placeholderTextColor={colors.textSecondary} style={s.search} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.filters}>
        {[['all','TẤT CẢ'],['admin','ADMIN'],['librarian','THỦ THƯ'],['reader','ĐỘC GIẢ']].map(([key,label]) => <TouchableOpacity key={key} onPress={() => setRole(key)} style={[s.filter, role === key && s.filterActive]}><Text style={[s.filterText, role === key && s.filterTextActive]}>{label}</Text></TouchableOpacity>)}
      </ScrollView>
      {loading ? <View style={s.state}><ActivityIndicator size="large" color={colors.primary}/><Text style={s.muted}>Đang tải tài khoản...</Text></View> : error ? <View style={s.state}><Text style={s.error}>{error}</Text><TouchableOpacity onPress={() => loadUsers()} style={s.retry}><Text style={s.retryText}>THỬ LẠI</Text></TouchableOpacity></View> : filtered.length === 0 ? <View style={s.state}><Text style={s.muted}>Không tìm thấy tài khoản phù hợp.</Text></View> : filtered.map(item => (
        <View key={item._id} style={s.userCard}>
          <View style={s.cardTop}><View style={s.avatar}><Text style={s.avatarText}>{String(item.name || '?').trim().charAt(0).toUpperCase()}</Text></View><View style={s.identity}><Text style={s.name}>{item.name}</Text><Text style={s.email}>{item.email}</Text></View><Text style={s.role}>{ROLE_LABELS[item.role] || item.role}</Text></View>
          <View style={s.details}><Text style={s.detail}>☎  {item.phone || 'Chưa cập nhật số điện thoại'}</Text><Text style={s.detail}>⌖  {item.address || 'Chưa cập nhật địa chỉ'}</Text></View>
          <View style={s.actions}><TouchableOpacity style={s.editButton} onPress={() => navigation.navigate('AdminUserForm', { mode: 'edit', user: item })}><Text style={s.editText}>CHỈNH SỬA</Text></TouchableOpacity><TouchableOpacity style={s.deleteButton} onPress={() => removeUser(item)}><Text style={s.deleteText}>XÓA</Text></TouchableOpacity></View>
        </View>
      ))}
      <Text style={s.footer}>LIBRARY SERVICE • USER DIRECTORY</Text>
    </ScrollView>
  );
}

function makeStyles(c) { return StyleSheet.create({
  screen:{flex:1,backgroundColor:c.background},content:{padding:17,paddingBottom:35},hero:{backgroundColor:c.surface,borderWidth:1,borderColor:c.primary,borderRadius:18,padding:19,marginBottom:14},kicker:{color:c.primary,fontSize:9,fontWeight:'900',letterSpacing:1.8},title:{color:c.text,fontSize:21,fontWeight:'900',letterSpacing:.6,marginTop:9},subtitle:{color:c.textSecondary,fontSize:12,marginTop:7},countRow:{flexDirection:'row',alignItems:'baseline',gap:9,marginTop:16},count:{color:c.primary,fontSize:30,fontWeight:'900'},countLabel:{color:c.textSecondary,fontSize:9,fontWeight:'800',letterSpacing:1},addButton:{backgroundColor:c.primary,borderRadius:11,padding:14,alignItems:'center',marginBottom:13},addText:{color:'#17130b',fontSize:11,fontWeight:'900',letterSpacing:.7},search:{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:11,paddingHorizontal:13,paddingVertical:12,color:c.text,fontSize:12},filters:{gap:8,paddingVertical:13},filter:{borderWidth:1,borderColor:c.border,borderRadius:20,paddingHorizontal:13,paddingVertical:8},filterActive:{borderColor:c.primary,backgroundColor:c.surface},filterText:{color:c.textSecondary,fontSize:9,fontWeight:'800'},filterTextActive:{color:c.primary},userCard:{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:15,padding:14,marginBottom:11},cardTop:{flexDirection:'row',alignItems:'center',gap:10},avatar:{width:39,height:39,borderRadius:20,backgroundColor:c.background,borderWidth:1,borderColor:c.primary,alignItems:'center',justifyContent:'center'},avatarText:{color:c.primary,fontWeight:'900',fontSize:17},identity:{flex:1},name:{color:c.text,fontSize:13,fontWeight:'900'},email:{color:c.textSecondary,fontSize:10,marginTop:3},role:{color:c.primary,borderWidth:1,borderColor:c.primary,borderRadius:20,overflow:'hidden',paddingHorizontal:8,paddingVertical:5,fontSize:8,fontWeight:'900'},details:{borderTopWidth:1,borderTopColor:c.border,marginTop:12,paddingTop:9,gap:5},detail:{color:c.textSecondary,fontSize:10},actions:{flexDirection:'row',gap:8,marginTop:12},editButton:{flex:1,borderWidth:1,borderColor:c.primary,borderRadius:9,padding:10,alignItems:'center'},editText:{color:c.primary,fontSize:9,fontWeight:'900'},deleteButton:{borderWidth:1,borderColor:'#b85c4c',borderRadius:9,paddingHorizontal:18,paddingVertical:10},deleteText:{color:'#d97868',fontSize:9,fontWeight:'900'},state:{alignItems:'center',padding:28,backgroundColor:c.surface,borderRadius:14,borderWidth:1,borderColor:c.border},muted:{color:c.textSecondary,fontSize:12,marginTop:9},error:{color:'#d97868',fontSize:12,textAlign:'center'},retry:{marginTop:12,padding:10,borderWidth:1,borderColor:c.primary,borderRadius:8},retryText:{color:c.primary,fontWeight:'900',fontSize:10},footer:{color:c.textSecondary,textAlign:'center',fontSize:9,letterSpacing:1.2,marginTop:22}
}); }
