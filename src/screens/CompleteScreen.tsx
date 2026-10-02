import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';

import { PrimaryButton } from '@/components/Buttons';
import { GradientBackground } from '@/components/GradientBackground';
import { Txt } from '@/components/Txt';
import { minutesLogged, streakLine } from '@/domain/config';
import { currentStreak } from '@/domain/stats';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';
import { color } from '@/theme/theme';

export function CompleteScreen() {
  // Read once: See journal clears the run while this screen is still fading out.
  const [logged] = useState(() => useRunStore.getState().run?.logged ?? 0);
  const streak = useAppStore(s => currentStreak(s.sessions, new Date()));

  const seeJournal = useCallback(() => {
    useRunStore.getState().clear();
    router.dismissAll();
    router.navigate('/journal');
  }, []);

  useFocusEffect(
    useCallback(() => {
      const sub = BackHandler.addEventListener('hardwareBackPress', () => {
        seeJournal();
        return true;
      });
      return () => sub.remove();
    }, [seeJournal]),
  );

  return (
    <View style={styles.screen}>
      <GradientBackground variant="session" />
      <Txt variant="phaseCaps" style={styles.streak} testID="complete-streak">{streakLine(streak)}</Txt>
      <Txt variant="display" style={styles.center}>Well done.</Txt>
      <Txt variant="bodyS" style={styles.logged} testID="complete-logged">{minutesLogged(logged)}</Txt>
      <PrimaryButton label="See journal" onPress={seeJournal} style={styles.button} testID="see-journal" />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 10, paddingHorizontal: 36, paddingBottom: 80 },
  streak: { fontSize: 14, lineHeight: 20, letterSpacing: 1.96, color: color.accent.default, textAlign: 'center' },
  center: { textAlign: 'center' },
  logged: { fontSize: 16, lineHeight: 22, textAlign: 'center' },
  button: { marginTop: 30, paddingHorizontal: 32 },
});
