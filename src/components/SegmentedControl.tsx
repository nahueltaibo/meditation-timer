import { Pressable, StyleSheet, View } from 'react-native';

import { color, radius, size } from '@/theme/theme';
import { Txt } from './Txt';

type Props<T extends string> = { label: string; options: readonly T[]; value: T; onChange: (v: T) => void };

export function SegmentedControl<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <View style={styles.group}>
      <Txt variant="caption" style={styles.label}>{label}</Txt>
      <View style={styles.track} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {options.map(o => {
          const on = o === value;
          return (
            <Pressable
              key={o}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${label}: ${o}`}
              testID={`${label}-${o}`}
              onPress={() => onChange(o)}
              style={[styles.segment, on && { backgroundColor: color.accent.default }]}
            >
              <Txt variant="chip" style={{ fontFamily: 'Outfit_400Regular', color: on ? color.text.onAccent : color.text.primary }}>{o}</Txt>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  group: { marginBottom: 16 },
  label: { letterSpacing: 0, marginBottom: 8 },
  track: { flexDirection: 'row', gap: 4, padding: 4, borderRadius: radius.segmentTrack, backgroundColor: color.bg.base },
  segment: { flex: 1, height: size.segment, borderRadius: radius.segment, alignItems: 'center', justifyContent: 'center' },
});
