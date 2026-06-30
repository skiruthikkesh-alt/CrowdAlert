import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { Colors, BorderRadius, Spacing } from '../theme';

type AppButtonProps = {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'danger' | 'outline' | 'ghost' | 'safe';
  disabled?: boolean;
  loading?: boolean;
  style?: object;
  textStyle?: object;
  fullWidth?: boolean;
  icon?: string;
};

const VARIANT_MAP = {
  primary: {
    bg: Colors.primary,
    text: Colors.white,
    border: 'transparent',
    shadow: { shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 16, elevation: 10 },
  },
  danger: {
    bg: Colors.danger,
    text: Colors.white,
    border: 'transparent',
    shadow: { shadowColor: Colors.danger, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 20, elevation: 14 },
  },
  safe: {
    bg: Colors.safe,
    text: Colors.background,
    border: 'transparent',
    shadow: { shadowColor: Colors.safe, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14, elevation: 8 },
  },
  outline: {
    bg: 'rgba(0, 229, 255, 0.06)',
    text: Colors.primaryLight,
    border: Colors.primaryLight,
    shadow: {},
  },
  ghost: {
    bg: 'transparent',
    text: Colors.textSecondary,
    border: 'transparent',
    shadow: {},
  },
};

const AppButton: React.FC<AppButtonProps> = ({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  style,
  textStyle,
  fullWidth = false,
  icon,
}) => {
  const v = VARIANT_MAP[variant];

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={onPress}
      disabled={disabled || loading}
      style={[
        styles.base,
        { backgroundColor: v.bg },
        v.border !== 'transparent' && { borderWidth: 1.5, borderColor: v.border },
        v.shadow,
        fullWidth && styles.fullWidth,
        (disabled || loading) && styles.disabled,
        style,
      ]}>
      <View style={styles.row}>
        {loading ? (
          <Text style={[styles.label, { color: v.text }]}>...</Text>
        ) : (
          <>
            {icon && (
              <Icon name={icon} size={18} color={v.text} style={{ marginRight: 8 }} />
            )}
            <Text style={[styles.label, { color: v.text }, textStyle]}>{label}</Text>
          </>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    paddingVertical: 15,
    paddingHorizontal: 28,
    borderRadius: BorderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 130,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  fullWidth: { width: '100%' },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  label: {
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 2,
  },
  disabled: { opacity: 0.45 },
});

export default AppButton;
