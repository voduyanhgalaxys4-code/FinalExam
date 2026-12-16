import React from 'react';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useTheme } from '../context/ThemeContext';
import LibrarianDashboardScreen from '../screens/LibrarianDashboardScreen';
import LibrarianReservationsScreen from '../screens/LibrarianReservationsScreen';
import LibrarianBorrowsScreen from '../screens/LibrarianBorrowsScreen';
import LibrarianRenewalsScreen from '../screens/LibrarianRenewalsScreen';

const Stack = createNativeStackNavigator();

export default function LibrarianNavigator() {
  const { colors, mode } = useTheme();
  return (
    <NavigationContainer theme={{
      dark: mode === 'dark', fonts: DefaultTheme.fonts,
      colors: { primary: colors.primary, background: colors.background, card: colors.surface, text: colors.text, border: colors.border, notification: colors.primary },
    }}>
      <Stack.Navigator screenOptions={{
        headerStyle: { backgroundColor: colors.surface }, headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: '900', letterSpacing: 0.5 }, contentStyle: { backgroundColor: colors.background },
      }}>
        <Stack.Screen name="LibrarianDashboard" component={LibrarianDashboardScreen} options={{ headerShown: false }} />
        <Stack.Screen name="LibrarianReservations" component={LibrarianReservationsScreen} options={{ title: 'XỬ LÝ ĐẶT TRƯỚC' }} />
        <Stack.Screen name="LibrarianBorrows" component={LibrarianBorrowsScreen} options={{ title: 'MƯỢN & TRẢ SÁCH' }} />
        <Stack.Screen name="LibrarianRenewals" component={LibrarianRenewalsScreen} options={{ title: 'YÊU CẦU GIA HẠN' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
