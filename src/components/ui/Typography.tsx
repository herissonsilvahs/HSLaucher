import { Text, TextStyle, StyleSheet } from 'react-native';
import { colors, typography } from '../../theme';

interface TypographyProps {
  children: React.ReactNode;
  variant?: keyof typeof typography;
  color?: keyof typeof colors.text;
  align?: 'left' | 'center' | 'right';
  numberOfLines?: number;
  style?: TextStyle;
}

export function Typography({
  children,
  variant = 'body',
  color = 'primary',
  align = 'left',
  numberOfLines,
  style,
}: TypographyProps) {
  return (
    <Text
      style={[
        typography[variant],
        { color: colors.text[color], textAlign: align },
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

export function H1(props: Omit<TypographyProps, 'variant'>) {
  return <Typography {...props} variant="h1" />;
}

export function H2(props: Omit<TypographyProps, 'variant'>) {
  return <Typography {...props} variant="h2" />;
}

export function H3(props: Omit<TypographyProps, 'variant'>) {
  return <Typography {...props} variant="h3" />;
}

export function Body(props: Omit<TypographyProps, 'variant'>) {
  return <Typography {...props} variant="body" />;
}

export function Caption(props: Omit<TypographyProps, 'variant'>) {
  return <Typography {...props} variant="caption" />;
}

export function Label(props: Omit<TypographyProps, 'variant'>) {
  return <Typography {...props} variant="label" />;
}



