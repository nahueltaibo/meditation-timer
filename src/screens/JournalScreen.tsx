import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { SecondaryButton } from '@/components/Buttons';
import { Heatmap } from '@/components/Heatmap';
import { SessionRow, StatTriple, StreakHeadline } from '@/components/JournalParts';
import { SectionLabel } from '@/components/SectionLabel';
import { Txt } from '@/components/Txt';
import { currentStreak, heatmap, longestStreak, recentSessions, totals } from '@/domain/stats';
import { useAppStore } from '@/store/useAppStore';
import { AddSessionSheet } from './AddSessionSheet';

export function JournalScreen() {
  const insets = useSafeAreaInsets();
  const sessions = useAppStore(s => s.sessions);
  const [adding, setAdding] = useState(false);

  const stats = useMemo(() => {
    const now = new Date();
    return {
      current: currentStreak(sessions, now),
      longest: longestStreak(sessions),
      totals: totals(sessions, now),
      weeks: heatmap(sessions, now),
      recent: recentSessions(sessions),
    };
  }, [sessions]);
  const t = stats.totals;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + 18 }]} testID="journal">
        <View style={styles.header}>
          <Txt variant="title" accessibilityRole="header">Journal</Txt>
          <SecondaryButton label="+ Add session" size="small" onPress={() => setAdding(true)} testID="add-session" />
        </View>

        <StreakHeadline current={stats.current} longest={stats.longest} />
        <StatTriple items={[['Total', t.totalText], ['Sessions', String(t.count)], ['Average', `${t.average} min`]]} />

        <View style={styles.heatHeader}>
          <Txt variant="labelCaps">Last 16 weeks</Txt>
          <Txt variant="bodyS" style={{ fontSize: 13 }}>{t.monthHours} h this month</Txt>
        </View>
        <Heatmap weeks={stats.weeks} />

        <SectionLabel>Recent sessions</SectionLabel>
        {stats.recent.map(r => <SessionRow key={r.id} row={r} />)}
      </ScrollView>
      <AddSessionSheet open={adding} onClose={() => setAdding(false)} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingHorizontal: 24, paddingBottom: 26 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 26 },
  heatHeader: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 10 },
});
