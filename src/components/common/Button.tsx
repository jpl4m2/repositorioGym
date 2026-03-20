import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';

interface Props {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
  fullWidth?: boolean;
}

export function Button({ title, onPress, variant = 'primary', disabled, loading, style, textStyle, fullWidth }: Props) {
  const btnStyle = [
    styles.base,
    styles[variant],
    fullWidth && styles.fullWidth,
    (disabled || loading) && styles.disabled,
    style,
  ];

  return (
    <TouchableOpacity style={btnStyle} onPress={onPress} disabled={disabled || loading} activeOpacity={0.8}>
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={[styles.text, styles[`${variant}Text` as keyof typeof styles], textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 46,
  },
  fullWidth: { width: '100%' },
  primary: { backgroundColor: '#e74c3c' },
  secondary: { backgroundColor: '#2c3e50' },
  danger: { backgroundColor: '#c0392b' },
  success: { backgroundColor: '#27ae60' },
  outline: { backgroundColor: 'transparent', borderWidth: 2, borderColor: '#e74c3c' },
  disabled: { opacity: 0.5 },
  text: { fontWeight: '700', fontSize: 15, color: '#fff' },
  primaryText: { color: '#fff' },
  secondaryText: { color: '#fff' },
  dangerText: { color: '#fff' },
  successText: { color: '#fff' },
  outlineText: { color: '#e74c3c' },
});
