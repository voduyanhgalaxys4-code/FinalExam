import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const CustomInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  error,
  helperText,
  editable = true,
  multiline = false,
  numberOfLines = 1,
  returnKeyType,
  onSubmitEditing,
  autoCorrect = false,
}) => {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const isPassword = secureTextEntry;

  return (
    <View style={styles.container}>
      {!!label && <Text style={[styles.label, { color: colors.textSecondary }]}>{label}</Text>}
      <View style={[
        styles.inputShell,
        { backgroundColor: colors.input || colors.surfaceLight, borderColor: error ? colors.danger : focused ? colors.primary : colors.border },
        focused && styles.focused,
        multiline && styles.multilineShell,
        !editable && styles.readOnly,
      ]}>
        <TextInput
          style={[styles.input, { color: colors.text }, multiline && styles.multilineInput]}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textSecondary}
          secureTextEntry={isPassword && !passwordVisible}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={autoCorrect}
          selectionColor={colors.primary}
          editable={editable}
          multiline={multiline}
          numberOfLines={numberOfLines}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          underlineColorAndroid="transparent"
          accessibilityLabel={label || placeholder}
        />
        {isPassword && (
          <Pressable
            onPress={() => setPasswordVisible((visible) => !visible)}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel={passwordVisible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          >
            <Text style={[styles.passwordToggle, { color: colors.primary }]}>{passwordVisible ? 'ẨN' : 'HIỆN'}</Text>
          </Pressable>
        )}
      </View>
      {!!error && <Text style={[styles.helper, { color: colors.danger }]}>{error}</Text>}
      {!error && !!helperText && <Text style={[styles.helper, { color: colors.textSecondary }]}>{helperText}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 18, width: '100%' },
  label: { fontSize: 12, fontWeight: '800', letterSpacing: 0.8, marginBottom: 8 },
  inputShell: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  focused: { borderWidth: 1.5 },
  readOnly: { opacity: 0.65 },
  input: { flex: 1, paddingVertical: 13, fontSize: 14, minWidth: 0 },
  multilineShell: { alignItems: 'flex-start', minHeight: 100 },
  multilineInput: { minHeight: 90, textAlignVertical: 'top' },
  passwordToggle: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5, paddingVertical: 8, paddingLeft: 10 },
  helper: { fontSize: 11, lineHeight: 16, marginTop: 6 },
});

export default CustomInput;
