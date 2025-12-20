import {
  TouchableOpacity,
  Text,
  StyleSheet,
  ViewStyle,
} from 'react-native';
import { colors, borderRadius, spacing } from '../../theme';

interface IconButtonProps {
  icon: string;
  onPress: () => void;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'filled' | 'accent';
  disabled?: boolean;
  style?: ViewStyle;
}

const SIZES = {
  sm: { button: 32, icon: 14 },
  md: { button: 40, icon: 18 },
  lg: { button: 48, icon: 22 },
};

export function IconButton({
  icon,
  onPress,
  size = 'md',
  variant = 'default',
  disabled = false,
  style,
}: IconButtonProps) {
  const sizeConfig = SIZES[size];

  return (
    <TouchableOpacity
      style={[
        styles.base,
        styles[variant],
        {
          width: sizeConfig.button,
          height: sizeConfig.button,
          borderRadius: sizeConfig.button / 2,
        },
        disabled && styles.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={[styles.icon, { fontSize: sizeConfig.icon }, styles[`icon_${variant}`]]}>
        {icon}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  default: {
    backgroundColor: colors.background.tertiary,
  },
  filled: {
    backgroundColor: colors.background.card,
    borderWidth: 1,
    borderColor: colors.border.primary,
  },
  accent: {
    backgroundColor: colors.accent.muted,
  },
  disabled: {
    opacity: 0.5,
  },
  icon: {
    textAlign: 'center',
  },
  icon_default: {
    color: colors.text.secondary,
  },
  icon_filled: {
    color: colors.text.secondary,
  },
  icon_accent: {
    color: colors.accent.primary,
  },
});



