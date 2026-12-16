import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator,
  Animated, Easing, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { apiRequest } from '../services/api';
import { useTheme } from '../context/ThemeContext';

export default function AdminBookCopyFormScreen({ route, navigation }) {
  const book = route?.params?.book;
  const { colors } = useTheme();
  const styles = makeStyles(colors);
  const [copyCode, setCopyCode] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const entrance = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(entrance, { toValue: 1, duration: 620, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [entrance]);

  const save = async () => {
    if (!book?._id) { setError('Không xác định được đầu sách. Vui lòng quay lại và chọn đầu sách.'); return; }
    if (!copyCode.trim()) { setError('Vui lòng nhập mã bản sao.'); return; }
    setSaving(true); setError('');
    try {
      await apiRequest('/book-copies', {
        method: 'POST', body: JSON.stringify({ bookId: book._id, copyCode: copyCode.trim() }),
      });
      Alert.alert('Thành công', 'Đã thêm bản sao sách.');
      navigation.goBack();
    } catch (e) { setError(e?.message || 'Không thể thêm bản sao sách.'); }
    finally { setSaving(false); }
  };

  const translateY = entrance.interpolate({ inputRange: [0, 1], outputRange: [16, 0] });
  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Animated.View style={[styles.content, { opacity: entrance, transform: [{ translateY }] }]}>
        <View style={styles.hero}>
          <Text style={styles.eyebrow}>ADMINISTRATION • INVENTORY</Text>
          <Text style={styles.title}>THÊM BẢN SAO SÁCH</Text>
          <Text style={styles.book}>{book?.title || 'Đầu sách chưa xác định'}</Text>
          <Text style={styles.subtitle}>Mỗi bản sao cần một mã riêng biệt trong toàn bộ thư viện.</Text>
        </View>
        <View style={styles.card}>
          <Text style={styles.label}>MÃ ĐẦU SÁCH</Text>
          <Text style={styles.readOnly}>{book?._id || 'Không có ID'}</Text>
          <Text style={[styles.label, { marginTop: 18 }]}>MÃ BẢN SAO *</Text>
          <TextInput value={copyCode} onChangeText={setCopyCode} placeholder="Ví dụ: BOOK-001-COPY-02"
            placeholderTextColor={colors.textSecondary} style={styles.input} autoCapitalize="characters" />
          <Text style={styles.hint}>Mã bản sao không được trùng với bất kỳ bản sao nào khác.</Text>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          <TouchableOpacity style={[styles.saveButton, saving && styles.disabled]} onPress={save} disabled={saving} activeOpacity={0.82}>
            {saving ? <ActivityIndicator color="#17130b" /> : <Text style={styles.saveText}>TẠO BẢN SAO</Text>}
          </TouchableOpacity>
          <TouchableOpacity style={styles.cancelButton} onPress={() => navigation.goBack()} disabled={saving}>
            <Text style={styles.cancelText}>QUAY LẠI</Text>
          </TouchableOpacity>
        </View>
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    screen: { flex: 1, backgroundColor: c.background }, content: { padding: 16, paddingTop: 18 },
    hero: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.primary, borderRadius: 17, padding: 18, marginBottom: 15 },
    eyebrow: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1.5 }, title: { color: c.text, fontSize: 19, fontWeight: '900', marginTop: 10 },
    book: { color: c.primary, fontSize: 13, fontWeight: '800', marginTop: 9 }, subtitle: { color: c.textSecondary, fontSize: 11, lineHeight: 17, marginTop: 7 },
    card: { backgroundColor: c.surface, borderWidth: 1, borderColor: c.border, borderRadius: 15, padding: 15 },
    label: { color: c.primary, fontSize: 9, fontWeight: '900', letterSpacing: 1 }, readOnly: { color: c.textSecondary, fontSize: 10, marginTop: 8 },
    input: { minHeight: 46, borderWidth: 1, borderColor: c.border, borderRadius: 9, backgroundColor: c.background, color: c.text, paddingHorizontal: 12, fontSize: 12, marginTop: 8 },
    hint: { color: c.textSecondary, fontSize: 9, lineHeight: 15, marginTop: 7 }, error: { color: c.danger || '#d97868', fontSize: 11, lineHeight: 17, marginTop: 12 },
    saveButton: { minHeight: 47, backgroundColor: c.primary, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 20 }, disabled: { opacity: 0.55 },
    saveText: { color: '#17130b', fontSize: 10, fontWeight: '900', letterSpacing: 0.8 }, cancelButton: { minHeight: 42, borderWidth: 1, borderColor: c.border, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 9 },
    cancelText: { color: c.textSecondary, fontSize: 10, fontWeight: '800' },
  });
}
