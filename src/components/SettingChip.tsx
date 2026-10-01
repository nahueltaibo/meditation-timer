import { Pressable, StyleSheet } from 'react-native';

import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

export function SettingChip({ label, onPress, testID }: { label: string; onPress: () => void; testID?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      testID={testID}
      onPress={onPress}
      style={({ pressed }) => [styles.chip, pressed && { backgroundColor: color.bg.hover }]}
    >
      <Txt variant="chip">{label}</Txt>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: size.chip, paddingHorizontal: 16, borderRadius: 999, borderWidth: 1, borderColor: color.line.default,
    justifyContent: 'center',
  },
});
