import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import AdminDashboardScreen from '../screens/AdminDashboardScreen';
import AdminBooksScreen from '../screens/AdminBooksScreen';
import AdminBookFormScreen from '../screens/AdminBookFormScreen';
import AdminBookCopiesScreen from '../screens/AdminBookCopiesScreen';
import AdminBookCopyFormScreen from '../screens/AdminBookCopyFormScreen';
import AdminUsersScreen from '../screens/AdminUsersScreen';
import AdminUserFormScreen from '../screens/AdminUserFormScreen';
import AdminBorrowRecordsScreen from '../screens/AdminBorrowRecordsScreen';
import AdminReservationsScreen from '../screens/AdminReservationsScreen';
import AdminRenewalsScreen from '../screens/AdminRenewalsScreen';
import AdminReportsScreen from '../screens/AdminReportsScreen';

const Stack = createNativeStackNavigator();

export default function AdminNavigator() {
  const { colors, mode } = useTheme();
  return (
    <NavigationContainer theme={{
      dark: mode === 'dark',
      fonts: DefaultTheme.fonts,
      colors: {
        primary: colors.primary,
        background: colors.background,
        card: colors.surface,
        text: colors.text,
        border: colors.border,
        notification: colors.primary,
      },
    }}>
      <Stack.Navigator screenOptions={{
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: '900', letterSpacing: 0.5 },
        contentStyle: { backgroundColor: colors.background },
      }}>
        <Stack.Screen name="AdminDashboard" component={AdminDashboardScreen} options={{ headerShown: false }} />
        <Stack.Screen name="AdminBooks" component={AdminBooksScreen} options={{ title: 'QUẢN LÝ SÁCH' }} />
        <Stack.Screen name="AdminBookForm" component={AdminBookFormScreen} options={{ title: 'THÔNG TIN ĐẦU SÁCH' }} />
        <Stack.Screen name="AdminBookCopies" component={AdminBookCopiesScreen} options={{ title: 'QUẢN LÝ BẢN SAO' }} />
        <Stack.Screen name="AdminBookCopyForm" component={AdminBookCopyFormScreen} options={{ title: 'THÊM BẢN SAO' }} />
        <Stack.Screen name="AdminUsers" component={AdminUsersScreen} options={{ title: 'QUẢN LÝ NGƯỜI DÙNG' }} />
        <Stack.Screen name="AdminUserForm" component={AdminUserFormScreen} options={{ title: 'THÔNG TIN TÀI KHOẢN' }} />
        <Stack.Screen name="AdminBorrowRecords" component={AdminBorrowRecordsScreen} options={{ title: 'LỊCH SỬ MƯỢN & TRẢ' }} />
        <Stack.Screen name="AdminReservations" component={AdminReservationsScreen} options={{ title: 'QUẢN LÝ ĐẶT TRƯỚC' }} />
        <Stack.Screen name="AdminRenewals" component={AdminRenewalsScreen} options={{ title: 'QUẢN LÝ GIA HẠN' }} />
        <Stack.Screen name="AdminReports" component={AdminReportsScreen} options={{ title: 'BÁO CÁO THỐNG KÊ' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
