import { useKeepAwake } from 'expo-keep-awake';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';

import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { GradientBackground } from '@/components/GradientBackground';
import { TimerRing } from '@/components/TimerRing';
import { Txt } from '@/components/Txt';
import { runFooter } from '@/domain/config';
import { isPaused } from '@/domain/timer';
import { useSessionEngine } from '@/session/useSessionEngine';
import { useRunStore } from '@/store/useRunStore';
import { color, motion, size } from '@/theme/theme';

export function SessionScreen() {
  useKeepAwake();
  const { run, view, finishEarly } = useSessionEngine(() => router.replace('/complete'));
  const togglePause = useRunStore(s => s.togglePause);
  const toggleControls = useRunStore(s => s.toggleControls);

  // The sit ends only through Finish or the timer; hardware back does nothing.
  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
      return () => sub.remove();
    }, []),
  );

  useEffect(() => {
    if (!run) router.replace('/');
  }, [run]);

  if (!run || !view) return null;
  const paused = isPaused(run);
  const showControls = run.controls || paused;

  return (
    <View style={styles.screen}>
      <GradientBackground variant="session" />
      <TimerRing {...view} onPress={toggleControls} controlsVisible={showControls} />
      <View style={styles.controls}>
        {showControls && (
          <Animated.View
            style={styles.controlRow}
            entering={FadeIn.duration(motion.fade.duration)}
            exiting={FadeOut.duration(motion.fade.duration)}
          >
            <SecondaryButton label={paused ? 'Resume' : 'Pause'} onPress={() => togglePause()} style={styles.control} testID="pause" />
            <PrimaryButton label="Finish" onPress={finishEarly} style={styles.control} testID="finish" />
          </Animated.View>
        )}
      </View>
      <Txt variant="bodyS" style={styles.footer}>{runFooter(run.cfg)}</Txt>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 40, paddingHorizontal: 30, paddingBottom: 60 },
  controls: { height: size.buttonLarge },
  controlRow: { flexDirection: 'row', gap: 10 },
  control: { width: 130 },
  footer: { position: 'absolute', bottom: 44, left: 0, right: 0, textAlign: 'center', fontSize: 13, lineHeight: 18, color: color.text.tertiary },
});
