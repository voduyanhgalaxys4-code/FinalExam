import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet,
  ActivityIndicator, Animated, Easing, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

const EMPTY = { title: '', author: '', category: '', publisher: '', publishYear: '', description: '', coverImage: '' };

export default function AdminBookFormScreen({ route, navigation }) {
  const existingBook = route?.params?.book || null;
  const isEditing = Boolean(existingBook?._id);
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [form, setForm] = useState({ ...EMPTY, ...(existingBook || {}), publishYear: existingBook?.publishYear == null ? '' : String(existingBook.publishYear) });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 650, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [entrance]);

  const update = (key, value) => setForm(prev => ({ ...prev, [key]: value }));
  const save = async () => {
    if (!form.title.trim() || !form.author.trim() || !form.category.trim()) {
      setError('Vui lòng nhập đầy đủ Tên sách, Tác giả và Thể loại.');
      return;
    }
    if (form.publishYear.trim() && (!/^\d{1,4}$/.test(form.publishYear.trim()) || Number(form.publishYear) > new Date().getFullYear())) {
      setError('Năm xuất bản không hợp lệ.');
      return;
    }
    const payload = {
      title: form.title.trim(), author: form.author.trim(), category: form.category.trim(),
      publisher: form.publisher.trim(), publishYear: form.publishYear.trim() ? Number(form.publishYear) : null,
      description: form.description.trim(), coverImage: form.coverImage.trim(),
    };
    setSaving(true); setError('');
    try {
      await apiRequest(isEditing ? `/books/${existingBook._id}` : '/books', {
        method: isEditing ? 'PUT' : 'POST', body: JSON.stringify(payload),
      });
      Alert.alert('Thành công', isEditing ? 'Đã cập nhật thông tin sách.' : 'Đã thêm đầu sách mới.');
      navigation.goBack();
    } catch (e) {
      setError(e?.message || 'Không thể lưu thông tin sách.');
    } finally { setSaving(false); }
  };

  const fields = [
    ['title', 'TÊN SÁCH *', 'Nhập tên sách'], ['author', 'TÁC GIẢ *', 'Nhập tên tác giả'],
    ['category', 'THỂ LOẠI *', 'Ví dụ: Văn học, Công nghệ'], ['publisher', 'NHÀ XUẤT BẢN', 'Nhập nhà xuất bản'],
    ['publishYear', 'NĂM XUẤT BẢN', 'Ví dụ: 2024'], ['coverImage', 'ĐƯỜNG DẪN ẢNH BÌA', 'URL ảnh bìa (nếu có)'],
  ];
  const translateY = entrance.interpolate({ inputRange: [0, 1], outputRange: [18, 0] });

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Animated.View style={[styles.hero, { opacity: entrance, transform: [{ translateY }] }]}>
          <Text style={styles.eyebrow}>ADMINISTRATION • COLLECTION</Text>
          <Text style={styles.heroTitle}>{isEditing ? 'CHỈNH SỬA ĐẦU SÁCH' : 'THÊM ĐẦU SÁCH MỚI'}</Text>
          <Text style={styles.heroSub}>Các trường có dấu * là bắt buộc.</Text>
          <Text style={styles.heroFoot}>LIBRARY SERVICE  •  BOOK MANAGEMENT</Text>
        </Animated.View>

        <View style={styles.formCard}>
          {fields.map(([key, label, placeholder]) => (
            <View key={key} style={styles.field}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                value={form[key] == null ? '' : String(form[key])}
                onChangeText={value => update(key, value)}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                style={styles.input}
                keyboardType={key === 'publishYear' ? 'number-pad' : 'default'}
                autoCapitalize={key === 'coverImage' ? 'none' : 'sentences'}
                multiline={false}
              />
            </View>
          ))}
          <View style={styles.field}>
            <Text style={styles.label}>MÔ TẢ SÁCH</Text>
            <TextInput value={form.description || ''} onChangeText={value => update('description', value)}
              placeholder="Nhập mô tả nội dung sách..." placeholderTextColor={colors.textSecondary}
              style={[styles.input, styles.textArea]} multiline textAlignVertical="top" />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity style={[styles.saveButton, saving && styles.disabled]} onPress={save} disabled={saving} activeOpacity={0.82}>
            {saving ? <ActivityIndicator color="#17130b" /> : <Text style={styles.saveText}>{isEditing ? 'LƯU THAY ĐỔI' : 'TẠO ĐẦU SÁCH'}</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()} disabled={saving}>
            <Text style={styles.cancelText}>QUAY LẠI</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.footer}>LIBRARY SERVICE  •  ADMIN PORTAL</Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 16, paddingBottom: 32 },
    hero: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.primary, borderRadius: 17, padding: 18, marginBottom: 16 },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.7 }, heroTitle: { color: c.text, fontSize: 20, fontWeight: '900', marginTop: 10, letterSpacing: 0.5 },
    heroSub: { color: c.textSecondary, fontSize: 11, marginTop: 7 }, heroFoot: { color: c.primary, fontSize: 8, fontWeight: '800', letterSpacing: 1.1, marginTop: 16 },
    formCard: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 16, padding: 15 }, field: { marginBottom: 14 },
    label: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1, marginBottom: 7 },
    input: { minHeight: 45, borderWidth: 1, borderColor: c.border, borderRadius: 9, backgroundColor: c.background, color: c.text, paddingHorizontal: 12, fontSize: 12 },
    textArea: { minHeight: 110, paddingTop: 12 }, error: { color: '#d97868', fontSize: 11, lineHeight: 17, marginBottom: 12 },
    saveButton: { minHeight: 47, backgroundColor: c.primary, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 3 },
    disabled: { opacity: 0.55 }, saveText: { color: '#17130b', fontSize: 11, fontWeight: '900', letterSpacing: 0.8 },
    cancelButton: { minHeight: 43, borderWidth: 1, borderColor: c.border, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 9 },
    cancelText: { color: c.textSecondary, fontSize: 10, fontWeight: '800' }, footer: { color: c.textSecondary, fontSize: 8, textAlign: 'center', letterSpacing: 1.1, marginTop: 22 },
  });
}
