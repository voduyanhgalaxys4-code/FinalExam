import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView,
  Animated, Easing, Pressable, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CustomInput from '../components/CustomInput';

const LoginScreen = () => {
  const { signIn } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const intro = useRef(new Animated.Value(0)).current;
  const cardIn = useRef(new Animated.Value(0)).current;
  const glow = useRef(new Animated.Value(0)).current;
  const buttonScale = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.stagger(150, [
      Animated.timing(intro, { toValue: 1, duration: 750, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      Animated.spring(cardIn, { toValue: 1, speed: 1.1, bounciness: 4, useNativeDriver: true }),
    ]).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        Animated.timing(glow, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [intro, cardIn, glow]);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setError('Vui lòng nhập email và mật khẩu.');
      return;
    }
    try {
      setLoading(true);
      setError('');
      await signIn(email.trim(), password);
    } catch (err) {
      setError(err.message || 'Đăng nhập thất bại.');
    } finally {
      setLoading(false);
    }
  };

  const pressIn = () => Animated.spring(buttonScale, { toValue: 0.975, useNativeDriver: true }).start();
  const pressOut = () => Animated.spring(buttonScale, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  const translateY = intro.interpolate({ inputRange: [0, 1], outputRange: [24, 0] });
  const cardTranslateY = cardIn.interpolate({ inputRange: [0, 1], outputRange: [34, 0] });
  const glowOpacity = glow.interpolate({ inputRange: [0, 1], outputRange: [0.12, 0.38] });
  const glowScale = glow.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1.12] });

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable onPress={toggleTheme} style={[styles.themeToggle, { borderColor: colors.border, backgroundColor: colors.surface }]}>
          <Text style={[styles.themeToggleText, { color: colors.primary }]}>{isDark ? '☀  LIGHT MODE' : '☾  DARK MODE'}</Text>
        </Pressable>

        <Animated.View style={[styles.brand, { opacity: intro, transform: [{ translateY }] }]}>
          <View style={styles.logoWrap}>
            <Animated.View style={[styles.logoGlow, { backgroundColor: colors.primary, opacity: glowOpacity, transform: [{ scale: glowScale }] }]} />
            <Text style={[styles.logoIcon, { color: colors.primary }]}>▤</Text>
          </View>
          <Text style={[styles.brandName, { color: colors.primary }]}>LIBRARY SERVICE</Text>
          <Text style={[styles.brandSub, { color: colors.textSecondary }]}>DIGITAL LIBRARY · THƯ VIỆN SỐ</Text>
          <View style={[styles.goldLine, { backgroundColor: colors.primary }]} />
        </Animated.View>

        <Animated.View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, opacity: cardIn, transform: [{ translateY: cardTranslateY }, { scale: cardIn.interpolate({ inputRange: [0, 1], outputRange: [0.97, 1] }) }] }]}>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>WELCOME BACK</Text>
          <Text style={[styles.heading, { color: colors.text }]}>ĐĂNG NHẬP</Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>Đăng nhập để tiếp tục hành trình khám phá tri thức.</Text>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <CustomInput label="EMAIL" value={email} onChangeText={(value) => { setEmail(value); if (error) setError(''); }} placeholder="Nhập email của bạn" keyboardType="email-address" />
          <CustomInput label="MẬT KHẨU" value={password} onChangeText={(value) => { setPassword(value); if (error) setError(''); }} placeholder="Nhập mật khẩu" secureTextEntry />

          {!!error && <View style={[styles.errorBox, { borderColor: colors.danger, backgroundColor: colors.danger + '12' }]}><Text style={[styles.error, { color: colors.danger }]}>{error}</Text></View>}

          <Animated.View style={{ transform: [{ scale: buttonScale }] }}>
            <Pressable onPress={handleLogin} onPressIn={pressIn} onPressOut={pressOut} disabled={loading} style={[styles.loginButton, { backgroundColor: colors.primary, opacity: loading ? 0.7 : 1 }]}>
              {loading ? <ActivityIndicator color="#17130b" /> : <Text style={styles.loginButtonText}>ĐĂNG NHẬP  →</Text>}
            </Pressable>
          </Animated.View>
          <Text style={[styles.secureNote, { color: colors.textSecondary }]}>✦  HỆ THỐNG THƯ VIỆN SỐ AN TOÀN</Text>
        </Animated.View>

        <Animated.Text style={[styles.footer, { color: colors.textSecondary, opacity: intro }]}>LIBRARY SERVICE © 2026</Animated.Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 42, width: '100%', maxWidth: 520, alignSelf: 'center' },
  themeToggle: { alignSelf: 'flex-end', borderWidth: 1, borderRadius: 20, paddingHorizontal: 13, paddingVertical: 8, marginBottom: 18 },
  themeToggleText: { fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  brand: { alignItems: 'center', marginBottom: 28 },
  logoWrap: { width: 86, height: 86, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  logoGlow: { position: 'absolute', width: 76, height: 76, borderRadius: 38 },
  logoIcon: { fontSize: 58, fontWeight: '300' },
  brandName: { fontSize: 22, fontWeight: '900', letterSpacing: 2.4 },
  brandSub: { fontSize: 9, letterSpacing: 2.2, marginTop: 8 },
  goldLine: { width: 54, height: 2, marginTop: 17, borderRadius: 2 },
  card: { borderWidth: 1, borderRadius: 20, padding: 24, overflow: 'hidden', shadowColor: '#D6A84B', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.12, shadowRadius: 22, elevation: 8 },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 2, marginBottom: 8 },
  heading: { fontSize: 25, fontWeight: '900', letterSpacing: 1.3 },
  description: { fontSize: 13, lineHeight: 20, marginTop: 8, marginBottom: 18 },
  divider: { height: 1, marginBottom: 22 },
  errorBox: { borderWidth: 1, borderRadius: 9, padding: 11, marginBottom: 14 },
  error: { fontSize: 12, lineHeight: 18 },
  loginButton: { minHeight: 52, borderRadius: 10, justifyContent: 'center', alignItems: 'center', marginTop: 2 },
  loginButtonText: { color: '#17130b', fontSize: 13, fontWeight: '900', letterSpacing: 1.2 },
  secureNote: { textAlign: 'center', fontSize: 9, letterSpacing: 1.1, marginTop: 19 },
  footer: { textAlign: 'center', fontSize: 10, marginTop: 27, letterSpacing: 1.5 },
});

export default LoginScreen;
