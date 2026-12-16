import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import AppNavigator from './navigation/AppNavigator';
import AdminNavigator from './navigation/AdminNavigator';
import LibrarianNavigator from './navigation/LibrarianNavigator';
import LoginScreen from './screens/LoginScreen';
import RoleAccessScreen from './screens/RoleAccessScreen';
import { StatusBar } from 'expo-status-bar';

const Root = () => {
  const { user, isLoading } = useAuth();
  const { colors, isDark } = useTheme();
  if (isLoading) return (
    <>
    <StatusBar style={isDark ? 'light' : 'dark'} />
    <View style={[styles.loading, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
      <View style={[styles.loadingMark, { borderColor: colors.border }]}>
        <Text style={[styles.brandMark, { color: colors.primary }]}>▤</Text>
      </View>
      <Text style={[styles.brandTitle, { color: colors.primary }]}>LIBRARY SERVICE</Text>
      <Text style={[styles.loadingText, { color: colors.textSecondary }]}>Đang chuẩn bị không gian thư viện...</Text>
    </View>
    </>
  );
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {!user ? <LoginScreen /> : user.role === 'reader' ? <AppNavigator /> : user.role === 'admin' ? <AdminNavigator /> : user.role === 'librarian' ? <LibrarianNavigator /> : <RoleAccessScreen />}
    </>
  );
};

export default function App() {
  return <ThemeProvider><AuthProvider><Root /></AuthProvider></ThemeProvider>;
}

const styles = StyleSheet.create({
  loading: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 28 },
  loadingMark: { width: 76, height: 76, borderWidth: 1, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginBottom: 18 },
  brandMark: { fontSize: 42 },
  brandTitle: { fontSize: 18, fontWeight: '900', letterSpacing: 2 },
  loadingText: { marginTop: 10, fontSize: 12, textAlign: 'center' },
});
