import { Pressable, type StyleProp, StyleSheet, type ViewStyle } from 'react-native';

import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

type Size = 'begin' | 'large' | 'sheet' | 'small';
const HEIGHT: Record<Size, number> = { begin: size.buttonBegin, large: size.buttonLarge, sheet: size.buttonSheet, small: 40 };

type Props = { label: string; onPress: () => void; size?: Size; style?: StyleProp<ViewStyle>; testID?: string };

export function PrimaryButton({ label, onPress, size: s = 'large', style, testID }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        { height: HEIGHT[s], backgroundColor: pressed ? color.accent.pressed : color.accent.default },
        s === 'begin' && styles.glow,
        style,
      ]}
    >
      <Txt variant={s === 'begin' ? 'buttonL' : 'button'}>{label}</Txt>
    </Pressable>
  );
}

export function SecondaryButton({ label, onPress, size: s = 'large', style, testID }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.base, styles.outline, { height: HEIGHT[s] }, pressed && styles.pressed, style]}
    >
      <Txt variant={s === 'small' ? 'chip' : 'buttonSecondary'}>{label}</Txt>
    </Pressable>
  );
}

export function StarButton({ starred, onPress }: { starred: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Star this configuration"
      accessibilityState={{ selected: starred }}
      testID="star"
      onPress={onPress}
      style={({ pressed }) => [styles.star, styles.outline, pressed && styles.pressed]}
    >
      <Txt style={{ fontSize: 20, lineHeight: 24, color: starred ? color.accent.default : color.text.secondary }}>
        {starred ? '★' : '☆'}
      </Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: { borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  outline: { borderWidth: 1, borderColor: color.line.default },
  pressed: { backgroundColor: color.bg.hover },
  glow: { boxShadow: `0 8px 30px ${color.accent.glow}` },
  star: { width: size.iconButton, height: size.iconButton, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
});
