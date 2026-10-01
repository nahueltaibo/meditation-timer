import { StyleSheet, View } from 'react-native';

import type { SessionRowView } from '@/domain/stats';
import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

export function StreakHeadline({ current, longest }: { current: number; longest: number }) {
  return (
    <View>
      <View style={styles.streak} accessible accessibilityLabel={`${current} day streak`}>
        <Txt variant="numeralL" testID="streak">{current}</Txt>
        <Txt variant="unit" style={styles.streakUnit}>day streak</Txt>
      </View>
      <Txt variant="bodyS" style={styles.longest}>Longest {longest} {longest === 1 ? 'day' : 'days'}</Txt>
    </View>
  );
}

export function StatTriple({ items }: { items: [string, string][] }) {
  return (
    <View style={styles.triple}>
      {items.map(([label, value]) => (
        <View key={label} style={styles.stat} accessible accessibilityLabel={`${label} ${value}`}>
          <Txt variant="stat" testID={`stat-${label}`}>{value}</Txt>
          <Txt variant="statLabel">{label}</Txt>
        </View>
      ))}
    </View>
  );
}

export function SessionRow({ row }: { row: SessionRowView }) {
  return (
    <View style={styles.row} accessible accessibilityLabel={`${row.when}, ${row.what}, ${row.min}`} testID="session-row">
      <Txt variant="bodyS" style={styles.when}>{row.when}</Txt>
      <Txt variant="bodyS" numberOfLines={1} style={styles.what}>{row.what}</Txt>
      <Txt variant="bodyS" style={styles.min}>{row.min}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  streak: { flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
  streakUnit: { color: color.text.primary, marginBottom: 10 },
  longest: { marginTop: 8, marginBottom: 30 },
  triple: { flexDirection: 'row', gap: 10, marginBottom: 34 },
  stat: { flex: 1 },
  row: {
    height: size.rowSession, flexDirection: 'row', alignItems: 'center', gap: 12,
    borderBottomWidth: 1, borderBottomColor: color.line.subtle,
  },
  when: { width: 90, fontFamily: 'Outfit_400Regular', color: color.text.primary },
  what: { flex: 1 },
  min: { fontFamily: 'Outfit_400Regular', color: color.text.primary },
});
