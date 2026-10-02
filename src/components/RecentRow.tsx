import { Pressable, StyleSheet, View } from 'react-native';

import { type Recent, recentMeta } from '@/domain/config';
import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

export function RecentRow({ recent, active, onPress, index }: { recent: Recent; active: boolean; onPress: () => void; index: number }) {
  const meta = recentMeta(recent);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${recent.len} min, ${meta}${recent.star ? ', starred' : ''}`}
      accessibilityState={{ selected: active }}
      testID={`recent-${index}`}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: color.bg.hover }]}
    >
      <View style={[styles.dot, { backgroundColor: active ? color.accent.default : color.bg.hover }]} />
      <Txt variant="bodyM" style={styles.len}>{recent.len} min</Txt>
      <Txt variant="bodyS" numberOfLines={1} style={styles.meta}>{meta}</Txt>
      {recent.star && <Txt style={styles.star}>★</Txt>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    height: size.rowRecent, flexDirection: 'row', alignItems: 'center', gap: 14,
    borderBottomWidth: 1, borderBottomColor: color.line.subtle,
  },
  dot: { width: 10, height: 10, borderRadius: 5, borderWidth: 1, borderColor: color.line.dot },
  len: { width: 56 },
  meta: { flex: 1 },
  star: { fontSize: 13, lineHeight: 18, color: color.accent.default },
});
