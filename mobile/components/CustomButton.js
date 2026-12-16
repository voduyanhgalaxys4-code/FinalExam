import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator, StyleSheet, Platform } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const CustomButton = ({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  size = 'large',
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const { colors } = useTheme();
  const palette = {
    primary: { backgroundColor: colors.primary, borderColor: colors.primary, textColor: colors.background },
    secondary: { backgroundColor: colors.surfaceLight, borderColor: colors.border, textColor: colors.text },
    outline: { backgroundColor: 'transparent', borderColor: colors.primary, textColor: colors.primary },
    danger: { backgroundColor: colors.danger, borderColor: colors.danger, textColor: '#FFFFFF' },
  }[variant] || { backgroundColor: colors.primary, borderColor: colors.primary, textColor: colors.background };
  const compact = size === 'small';

  return (
    <TouchableOpacity
      style={[
        styles.button,
        compact ? styles.smallButton : styles.largeButton,
        { backgroundColor: palette.backgroundColor, borderColor: palette.borderColor },
        (disabled || loading) && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.78}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      android_ripple={Platform.OS === 'android' ? { color: `${palette.textColor}22` } : undefined}
    >
      {loading
        ? <ActivityIndicator color={palette.textColor} />
        : <Text style={[styles.text, compact && styles.smallText, { color: palette.textColor }, textStyle]}>{title}</Text>}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    minHeight: 48,
    paddingHorizontal: 20,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 7,
    elevation: 2,
  },
  largeButton: { minHeight: 50 },
  smallButton: { minHeight: 38, paddingHorizontal: 14, borderRadius: 9 },
  text: { fontSize: 14, fontWeight: '800', letterSpacing: 0.7 },
  smallText: { fontSize: 12, letterSpacing: 0.4 },
  disabled: { opacity: 0.48, elevation: 0, shadowOpacity: 0 },
});

export default CustomButton;
