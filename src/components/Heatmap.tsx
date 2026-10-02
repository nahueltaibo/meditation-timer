import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { HeatWeek } from '@/domain/stats';
import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

const GAP = size.heatGap;

export function Heatmap({ weeks }: { weeks: HeatWeek[] }) {
  // Dots stay 16 on the 390 design width and shrink on narrower screens so 16 weeks always fit.
  const [dot, setDot] = useState<number>(size.heatDot);
  return (
    <View>
      <View
        style={styles.grid}
        onLayout={e => setDot(Math.min(size.heatDot, Math.floor((e.nativeEvent.layout.width - GAP * (weeks.length - 1)) / weeks.length)))}
      >
        {weeks.map(w => (
          <View key={w.days[0].key} style={[styles.col, { width: dot }]}>
            <Txt variant="micro" numberOfLines={1} style={styles.month}>{w.month}</Txt>
            {w.days.map(d => (
              <View
                key={d.key}
                accessible={!d.future}
                accessibilityLabel={d.label}
                style={{ width: dot, height: dot, borderRadius: dot / 2, backgroundColor: d.future ? 'transparent' : color.heat[d.level] }}
              />
            ))}
          </View>
        ))}
      </View>
      <View style={styles.legend} accessible accessibilityLabel="Less to more">
        <Txt variant="micro" style={{ marginRight: 3 }}>Less</Txt>
        {color.heat.map(c => <View key={c} style={[styles.legendDot, { backgroundColor: c }]} />)}
        <Txt variant="micro" style={{ marginLeft: 3 }}>More</Txt>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', gap: GAP },
  col: { gap: GAP },
  month: { height: 14, fontSize: 10, lineHeight: 14, width: 40, overflow: 'visible' },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 12, marginBottom: 34 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
});
