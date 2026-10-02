import { Platform, Text, type TextProps } from 'react-native';

import { type } from '@/theme/theme';

export type TextVariant = keyof typeof type;

// Big numerals are fixed-size by design; the flexible layout can't absorb them growing with Dynamic Type.
const FIXED: TextVariant[] = ['numeralXL', 'numeralL', 'timer', 'display'];

export function Txt({ variant = 'body', style, ...rest }: TextProps & { variant?: TextVariant }) {
  const fixed = FIXED.includes(variant);
  return (
    <Text
      allowFontScaling={!fixed}
      maxFontSizeMultiplier={1.3}
      {...rest}
      style={[type[variant], Platform.OS === 'android' && { includeFontPadding: false }, style]}
    />
  );
}
