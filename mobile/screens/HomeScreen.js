import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import { COLORS } from '../constants/theme';

const HomeScreen = ({ navigation }) => {
  const { user } = useAuth();

  const features = [
    {
      icon: '⌕',
      title: 'TÌM KIẾM SÁCH',
      description: 'Khám phá kho sách thư viện',
      screen: 'Books',
    },
    {
      icon: '▣',
      title: 'ĐẶT TRƯỚC SÁCH',
      description: 'Đặt trước sách bạn yêu thích',
      screen: 'Books',
    },
    {
      icon: '▤',
      title: 'PHIẾU MƯỢN',
      description: 'Theo dõi sách đang mượn',
      screen: 'MyBorrows',
    },
    {
      icon: '◷',
      title: 'GIA HẠN SÁCH',
      description: 'Gửi yêu cầu gia hạn sách',
      screen: 'MyBorrows',
    },
  ];

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>LIBRARY SERVICE</Text>
          <Text style={styles.subtitle}>THƯ VIỆN SỐ</Text>
        </View>
        <Text style={styles.icon}>▤</Text>
      </View>

      <View style={styles.welcome}>
        <Text style={styles.greeting}>XIN CHÀO,</Text>
        <Text style={styles.name}>{user?.name || 'Độc giả'}</Text>
        <Text style={styles.welcomeText}>
          Chúc bạn có những trải nghiệm đọc sách thú vị!
        </Text>
      </View>

      <Text style={styles.sectionTitle}>KHÁM PHÁ THƯ VIỆN</Text>

      <View style={styles.grid}>
        {features.map((item) => (
          <TouchableOpacity
            key={item.title}
            style={styles.feature}
            onPress={() => navigation.navigate(item.screen)}
            activeOpacity={0.8}
          >
            <Text style={styles.featureIcon}>{item.icon}</Text>
            <Text style={styles.featureTitle}>{item.title}</Text>
            <Text style={styles.featureDescription}>
              {item.description}
            </Text>
            <Text style={styles.arrow}>KHÁM PHÁ →</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>THÔNG TIN</Text>
        <Text style={styles.noticeText}>
          Hãy kiểm tra hạn trả sách để tránh phát sinh quá hạn.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    padding: 22,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  brand: {
    color: COLORS.primary,
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 10,
    letterSpacing: 3,
    marginTop: 5,
  },
  icon: {
    color: COLORS.primary,
    fontSize: 32,
  },
  welcome: {
    margin: 20,
    padding: 25,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },
  greeting: {
    color: COLORS.textSecondary,
    fontSize: 13,
    letterSpacing: 2,
  },
  name: {
    color: COLORS.primary,
    fontSize: 27,
    fontWeight: 'bold',
    marginTop: 8,
  },
  welcomeText: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 12,
    lineHeight: 21,
  },
  sectionTitle: {
    color: COLORS.primary,
    fontSize: 15,
    fontWeight: 'bold',
    marginHorizontal: 20,
    marginBottom: 15,
    letterSpacing: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 12,
  },
  feature: {
    width: '46%',
    margin: '2%',
    padding: 17,
    minHeight: 175,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
  },
  featureIcon: {
    color: COLORS.primary,
    fontSize: 30,
    marginBottom: 12,
  },
  featureTitle: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: 'bold',
  },
  featureDescription: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginTop: 8,
    lineHeight: 17,
  },
  arrow: {
    color: COLORS.primary,
    fontSize: 10,
    fontWeight: 'bold',
    marginTop: 14,
  },
  notice: {
    margin: 20,
    marginTop: 10,
    padding: 18,
    backgroundColor: '#29251d',
    borderRadius: 8,
  },
  noticeTitle: {
    color: COLORS.primary,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  noticeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
    lineHeight: 19,
  },
});

export default HomeScreen;
