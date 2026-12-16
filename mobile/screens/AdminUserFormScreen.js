import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { apiRequest } from '../services/api';

const ROLES = [{ value:'reader', label:'ĐỘC GIẢ' },{ value:'librarian', label:'THỦ THƯ' },{ value:'admin', label:'QUẢN TRỊ VIÊN' }];

export default function AdminUserFormScreen({ route, navigation }) {
  const { colors } = useTheme();
  const editing = route.params?.mode === 'edit';
  const item = route.params?.user || {};
  const [name,setName] = useState(item.name || '');
  const [email,setEmail] = useState(item.email || '');
  const [password,setPassword] = useState('');
  const [phone,setPhone] = useState(item.phone || '');
  const [address,setAddress] = useState(item.address || '');
  const [role,setRole] = useState(item.role || 'reader');
  const [saving,setSaving] = useState(false);
  const [error,setError] = useState('');

  const submit = async () => {
    setError('');
    if (!name.trim() || !email.trim()) return setError('Vui lòng nhập họ tên và email.');
    if (!editing && password.length < 6) return setError('Mật khẩu phải có ít nhất 6 ký tự.');
    setSaving(true);
    try {
      const payload = { name:name.trim(), email:email.trim().toLowerCase(), role, phone:phone.trim(), address:address.trim() };
      if (!editing) payload.password = password;
      await apiRequest(editing ? `/users/${item._id}` : '/users', { method: editing ? 'PUT' : 'POST', body: JSON.stringify(payload) });
      Alert.alert('Thành công', editing ? 'Đã cập nhật tài khoản.' : 'Đã tạo tài khoản mới.', [{ text:'OK', onPress:() => navigation.goBack() }]);
    } catch(e) { setError(e.message || 'Không thể lưu tài khoản.'); }
    finally { setSaving(false); }
  };

  const s = makeStyles(colors);
  const field = (label,value,setValue,placeholder,extra={}) => <View style={s.field}><Text style={s.label}>{label}</Text><TextInput value={value} onChangeText={setValue} placeholder={placeholder} placeholderTextColor={colors.textSecondary} style={[s.input,extra.multiline && s.multiline]} multiline={!!extra.multiline} keyboardType={extra.keyboardType || 'default'} autoCapitalize={extra.autoCapitalize || 'sentences'} secureTextEntry={!!extra.secureTextEntry}/></View>;
  return <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
    <View style={s.hero}><Text style={s.kicker}>LIBRARY SERVICE • ADMIN</Text><Text style={s.title}>{editing ? 'CẬP NHẬT TÀI KHOẢN' : 'TẠO TÀI KHOẢN'}</Text><Text style={s.subtitle}>Thông tin được lưu qua API quản lý người dùng hiện tại.</Text></View>
    {field('HỌ VÀ TÊN',name,setName,'Nhập họ và tên')}
    {field('EMAIL',email,setEmail,'name@example.com',{keyboardType:'email-address',autoCapitalize:'none'})}
    {!editing && field('MẬT KHẨU',password,setPassword,'Tối thiểu 6 ký tự',{secureTextEntry:true,autoCapitalize:'none'})}
    {field('SỐ ĐIỆN THOẠI',phone,setPhone,'Nhập số điện thoại',{keyboardType:'phone-pad'})}
    {field('ĐỊA CHỈ',address,setAddress,'Nhập địa chỉ',{multiline:true})}
    <Text style={s.label}>VAI TRÒ TÀI KHOẢN</Text>
    <View style={s.roles}>{ROLES.map(r => <TouchableOpacity key={r.value} onPress={() => setRole(r.value)} style={[s.role,role===r.value && s.roleActive]}><Text style={[s.roleText,role===r.value && s.roleTextActive]}>{r.label}</Text></TouchableOpacity>)}</View>
    {error ? <Text style={s.error}>{error}</Text> : null}
    <TouchableOpacity style={[s.save,saving && {opacity:.65}]} disabled={saving} onPress={submit}>{saving ? <ActivityIndicator color="#17130b"/> : <Text style={s.saveText}>{editing ? 'LƯU THAY ĐỔI' : 'TẠO TÀI KHOẢN'}</Text>}</TouchableOpacity>
    <Text style={s.note}>Lưu ý: Backend hiện tại không hỗ trợ đổi mật khẩu trong chức năng cập nhật tài khoản. Khi chỉnh sửa, mật khẩu hiện tại được giữ nguyên.</Text>
  </ScrollView>;
}
function makeStyles(c){return StyleSheet.create({screen:{flex:1,backgroundColor:c.background},content:{padding:18,paddingBottom:35},hero:{backgroundColor:c.surface,borderWidth:1,borderColor:c.primary,borderRadius:16,padding:17,marginBottom:20},kicker:{color:c.primary,fontSize:9,fontWeight:'900',letterSpacing:1.5},title:{color:c.text,fontSize:20,fontWeight:'900',marginTop:8},subtitle:{color:c.textSecondary,fontSize:11,marginTop:6,lineHeight:17},field:{marginBottom:14},label:{color:c.primary,fontSize:10,fontWeight:'900',letterSpacing:1,marginBottom:7},input:{backgroundColor:c.surface,borderWidth:1,borderColor:c.border,borderRadius:10,paddingHorizontal:13,paddingVertical:12,color:c.text,fontSize:13},multiline:{minHeight:82,textAlignVertical:'top'},roles:{gap:8,marginTop:10,marginBottom:18},role:{borderWidth:1,borderColor:c.border,borderRadius:10,padding:12},roleActive:{borderColor:c.primary,backgroundColor:c.surface},roleText:{color:c.textSecondary,fontSize:10,fontWeight:'800'},roleTextActive:{color:c.primary},error:{color:'#d97868',fontSize:12,marginBottom:12,lineHeight:18},save:{backgroundColor:c.primary,borderRadius:11,padding:15,alignItems:'center'},saveText:{color:'#17130b',fontWeight:'900',fontSize:11,letterSpacing:.8},note:{color:c.textSecondary,fontSize:10,lineHeight:16,marginTop:13}})}
