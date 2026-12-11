import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../screens/HomeScreen';
import BooksScreen from '../screens/BooksScreen';
import BookDetailScreen from '../screens/BookDetailScreen';
import MyBorrowsScreen from '../screens/MyBorrowsScreen';
import MyReservationsScreen from '../screens/MyReservationsScreen';
import ProfileScreen from '../screens/ProfileScreen';

import { COLORS } from '../constants/theme';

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
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: COLORS.surface,
        },
        headerTintColor: COLORS.primary,
        headerTitleStyle: {
          fontWeight: 'bold',
          fontSize: 15,
        },
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          height: 65,
          paddingBottom: 8,
          paddingTop: 7,
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: 'bold',
        },
        tabBarIcon: ({ color }) => (
          <Text style={{ color, fontSize: 20 }}>
            {tabItems[route.name].icon}
          </Text>
        ),
        tabBarLabel: tabItems[route.name].title,
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: 'TRANG CHỦ' }}
      />

      <Tab.Screen
        name="Books"
        component={BooksScreen}
        options={{ title: 'KHO SÁCH' }}
      />

      <Tab.Screen
        name="Reservations"
        component={MyReservationsScreen}
        options={{ title: 'ĐẶT TRƯỚC' }}
      />

      <Tab.Screen
        name="MyBorrows"
        component={MyBorrowsScreen}
        options={{ title: 'PHIẾU MƯỢN' }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ title: 'TÀI KHOẢN' }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: COLORS.surface,
          },
          headerTintColor: COLORS.primary,
          headerTitleStyle: {
            fontWeight: 'bold',
          },
          contentStyle: {
            backgroundColor: COLORS.background,
          },
        }}
      >
        <Stack.Screen
          name="MainTabs"
          component={MainTabs}
          options={{ headerShown: false }}
        />

        <Stack.Screen
          name="BookDetail"
          component={BookDetailScreen}
          options={{ title: 'CHI TIẾT SÁCH' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
