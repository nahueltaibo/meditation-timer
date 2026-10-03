import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Alert, AppState, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { deviceStatus, openSettings, previewBell } from '@/audio/alarms';
import { previewAmbient, stopAmbient } from '@/audio/player';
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
  BELLS, type Config, INTERVALS, MUSIC, type Music, MUSIC_NOTES, WARMUPS, bellSummary, sameConfig, settleSummary, soundSummary,
} from '@/domain/config';
import { dateline, greeting } from '@/domain/dates';
import { WARNING_COPY, warningsFor } from '@/domain/preflight';
import { isStarred } from '@/domain/recents';
import { bellFor } from '@/domain/timer';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';
import { space } from '@/theme/theme';

type SheetName = 'sound' | 'bells' | null;

export function SetupScreen() {
  const insets = useSafeAreaInsets();
  const { cfg, recents, dismissedWarnings, setCfg, loadRecent, shorter, longer, toggleStar, noteBegin, dismissWarning } = useAppStore();
  const start = useRunStore(s => s.start);
  const [sheet, setSheet] = useState<SheetName>(null);
  const now = new Date();

  // Choosing a sound plays it at sit volume, so the user can check the level before sitting.
  const pickMusic = (music: Music) => {
    setCfg({ music });
    previewAmbient(music);
  };
  const pickBell = (patch: Partial<Config>) => {
    setCfg(patch);
    const next = { ...cfg, ...patch };
    const bell = patch.start ?? patch.end ?? (patch.interval && patch.interval !== 'Off' ? bellFor(next, 'interval') : null);
    if (bell) previewBell(bell).catch(() => {});
  };
  const closeSound = () => {
    stopAmbient();
    setSheet(null);
  };

  // Ambient audio is allowed in the background, so a preview would otherwise follow the user out of the app.
  useEffect(() => {
    if (sheet !== 'sound') return;
    const sub = AppState.addEventListener('change', s => s !== 'active' && stopAmbient(0));
    return () => sub.remove();
  }, [sheet]);

  const go = () => {
    noteBegin();
    start(cfg);
    router.push('/session');
  };

  // Check what could silence the bells before the clock starts, so a permission prompt doesn't eat into the sit.
  const checking = useRef(false);
  const begin = async () => {
    if (checking.current) return;
    checking.current = true;
    const status = await deviceStatus().catch(() => null);
    checking.current = false;
    const warning = status && warningsFor(status, cfg, dismissedWarnings)[0];
    if (!warning) return go();
    const { title, body } = WARNING_COPY[warning];
    Alert.alert(title, body, [
      { text: 'Begin anyway', style: 'cancel', onPress: () => { dismissWarning(warning); go(); } },
      { text: 'Open settings', onPress: () => openSettings(warning) },
    ]);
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

      <Sheet open={sheet === 'sound'} onClose={closeSound} title="Sound" testID="sheet-sound">
        {MUSIC.map(m => (
          <OptionRow key={m} label={m} note={MUSIC_NOTES[m]} selected={cfg.music === m} onPress={() => pickMusic(m)} />
        ))}
      </Sheet>

      <Sheet open={sheet === 'bells'} onClose={() => setSheet(null)} title="Bells" titleGap={16} testID="sheet-bells">
        <SegmentedControl label="Start bell" options={BELLS} value={cfg.start} onChange={v => pickBell({ start: v })} />
        <SegmentedControl label="End bell" options={BELLS} value={cfg.end} onChange={v => pickBell({ end: v })} />
        <SegmentedControl label="Interval bell" options={INTERVALS} value={cfg.interval} onChange={v => pickBell({ interval: v })} />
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
