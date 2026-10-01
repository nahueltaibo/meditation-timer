import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ensurePermission } from '@/audio/notifications';
import { PrimaryButton, StarButton } from '@/components/Buttons';
import { GradientBackground } from '@/components/GradientBackground';
import { LengthStepper } from '@/components/LengthStepper';
import { OptionRow } from '@/components/OptionRow';
import { RecentRow } from '@/components/RecentRow';
import { SectionLabel } from '@/components/SectionLabel';
import { SegmentedControl } from '@/components/SegmentedControl';
import { SettingChip } from '@/components/SettingChip';
import { Sheet } from '@/components/Sheet';
import { Txt } from '@/components/Txt';
import {
  BELLS, INTERVALS, MUSIC, MUSIC_NOTES, WARMUPS, bellSummary, sameConfig, settleSummary, soundSummary,
} from '@/domain/config';
import { dateline, greeting } from '@/domain/dates';
import { isStarred } from '@/domain/recents';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';
import { space } from '@/theme/theme';

type SheetName = 'sound' | 'bells' | null;

export function SetupScreen() {
  const insets = useSafeAreaInsets();
  const { cfg, recents, setCfg, loadRecent, shorter, longer, toggleStar, noteBegin } = useAppStore();
  const start = useRunStore(s => s.start);
  const [sheet, setSheet] = useState<SheetName>(null);
  const now = new Date();

  const begin = () => {
    noteBegin();
    start(cfg);
    ensurePermission().catch(() => {});
    router.push('/session');
  };

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space[8] }]}>
      <GradientBackground variant="setup" />
      <Txt variant="caption">{dateline(now)}</Txt>
      <Txt variant="title">{greeting(now)}</Txt>

      <View style={styles.centre}>
        <LengthStepper value={cfg.len} onShorter={shorter} onLonger={longer} />
      </View>

      <View style={styles.chips}>
        <SettingChip label={soundSummary(cfg)} onPress={() => setSheet('sound')} testID="chip-sound" />
        <SettingChip label={bellSummary(cfg)} onPress={() => setSheet('bells')} testID="chip-bell" />
        <SettingChip label={settleSummary(cfg)} onPress={() => setSheet('bells')} testID="chip-settle" />
      </View>

      {recents.length > 0 && (
        <View style={styles.recents}>
          <SectionLabel>Recent</SectionLabel>
          {recents.map((r, i) => (
            <RecentRow key={i} index={i} recent={r} active={sameConfig(r, cfg)} onPress={() => loadRecent(r)} />
          ))}
        </View>
      )}

      <View style={styles.actions}>
        <StarButton starred={isStarred(recents, cfg)} onPress={toggleStar} />
        <PrimaryButton label="Begin" size="begin" onPress={begin} style={{ flex: 1 }} testID="begin" />
      </View>

      <Sheet open={sheet === 'sound'} onClose={() => setSheet(null)} title="Sound" testID="sheet-sound">
        {MUSIC.map(m => (
          <OptionRow key={m} label={m} note={MUSIC_NOTES[m]} selected={cfg.music === m} onPress={() => setCfg({ music: m })} />
        ))}
      </Sheet>

      <Sheet open={sheet === 'bells'} onClose={() => setSheet(null)} title="Bells" titleGap={16} testID="sheet-bells">
        <SegmentedControl label="Start bell" options={BELLS} value={cfg.start} onChange={v => setCfg({ start: v })} />
        <SegmentedControl label="End bell" options={BELLS} value={cfg.end} onChange={v => setCfg({ end: v })} />
        <SegmentedControl label="Interval bell" options={INTERVALS} value={cfg.interval} onChange={v => setCfg({ interval: v })} />
        <SegmentedControl label="Settle-in time" options={WARMUPS} value={cfg.warmup} onChange={v => setCfg({ warmup: v })} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 24, paddingBottom: 16 },
  centre: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 8, marginBottom: 26 },
  recents: { marginBottom: 20 },
  actions: { flexDirection: 'row', gap: 10 },
});
