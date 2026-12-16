import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../screens/HomeScreen';
import BooksScreen from '../screens/BooksScreen';
import BookDetailScreen from '../screens/BookDetailScreen';
import MyBorrowsScreen from '../screens/MyBorrowsScreen';
import MyReservationsScreen from '../screens/MyReservationsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ReaderActivityScreen from '../screens/ReaderActivityScreen';
import ReadingListScreen from '../screens/ReadingListScreen';
import { useTheme } from '../context/ThemeContext';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const tabItems = {
  Home: { title: 'Trang chủ', icon: '⌂' },
  Books: { title: 'Kho sách', icon: '▤' },
  Reservations: { title: 'Đặt trước', icon: '▣' },
  MyBorrows: { title: 'Phiếu mượn', icon: '◷' },
  Profile: { title: 'Tài khoản', icon: '●' },
};

const MainTabs = () => {
  const { colors } = useTheme();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: { backgroundColor: colors.surface },
        headerTintColor: colors.primary,
        headerTitleStyle: { fontWeight: 'bold', fontSize: 15 },
        tabBarStyle: { backgroundColor: colors.tabBar || colors.surface, borderTopColor: colors.border, height: 65, paddingBottom: 8, paddingTop: 7 },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarLabelStyle: { fontSize: 10, fontWeight: 'bold' },
        tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>{tabItems[route.name].icon}</Text>,
        tabBarLabel: tabItems[route.name].title,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ title: 'TRANG CHỦ' }} />
      <Tab.Screen name="Books" component={BooksScreen} options={{ title: 'KHO SÁCH' }} />
      <Tab.Screen name="Reservations" component={MyReservationsScreen} options={{ title: 'ĐẶT TRƯỚC' }} />
      <Tab.Screen name="MyBorrows" component={MyBorrowsScreen} options={{ title: 'PHIẾU MƯỢN' }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ title: 'TÀI KHOẢN' }} />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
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
        headerTitleStyle: { fontWeight: 'bold' },
        contentStyle: { backgroundColor: colors.background },
      }}>
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="BookDetail" component={BookDetailScreen} options={{ title: 'CHI TIẾT SÁCH' }} />
        <Stack.Screen name="ReaderActivity" component={ReaderActivityScreen} options={{ title: 'HOẠT ĐỘNG CỦA TÔI' }} />
        <Stack.Screen name="ReadingList" component={ReadingListScreen} options={{ title: 'TỦ SÁCH CỦA TÔI' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
export default AppNavigator;
