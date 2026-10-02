import { Pressable, StyleSheet } from 'react-native';

import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

export function OptionRow({ label, note, selected, onPress }: { label: string; note?: string; selected: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: selected }}
      testID={`option-${label}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.bg.hover }]}
    >
      <Txt variant="body">{label}</Txt>
      <Txt variant="bodyS" style={styles.note} numberOfLines={1}>{note}</Txt>
      {selected && <Txt style={styles.check}>✓</Txt>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: size.rowOption, flexDirection: 'row', alignItems: 'center', gap: 12,
    borderBottomWidth: 1, borderBottomColor: color.line.sheet,
  },
  note: { flex: 1 },
  check: { fontSize: 18, lineHeight: 22, color: color.accent.default },
});
