import { StyleSheet, Text, View } from 'react-native';

import { createShellSessionSnapshot } from '../../domain/session';
import { bellAssetModules } from '../../platform/bell/bellAssets';
import { ScreenContainer } from '../../ui/components/ScreenContainer';
import { timerAutomationIds } from './automationIds';

const shellSession = createShellSessionSnapshot();

const bundledBellCount = Object.keys(bellAssetModules).length;

export function TimerShellScreen() {
  return (
    <ScreenContainer testID={timerAutomationIds.screen}>
      <View style={styles.header}>
        <Text
          accessibilityRole="header"
          style={styles.eyebrow}
          testID={timerAutomationIds.subtitle}
        >
          Android-first Expo shell
        </Text>
        <Text style={styles.title} testID={timerAutomationIds.title}>
          Meditation Timer
        </Text>
        <Text style={styles.subtitle}>
          Single-screen shell with stable automation hooks and bundled bell assets.
        </Text>
      </View>

      <View style={styles.card} testID={timerAutomationIds.statusCard}>
        <Text style={styles.cardLabel}>Status</Text>
        <Text style={styles.cardValue}>{shellSession.status}</Text>
      </View>

      <View style={styles.card} testID={timerAutomationIds.bellAssetSummary}>
        <Text style={styles.cardLabel}>Bundled bells</Text>
        <Text style={styles.cardValue}>{bundledBellCount} assets wired for future playback</Text>
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 12,
    marginTop: 32,
    marginBottom: 32,
  },
  eyebrow: {
    color: '#7A5C3E',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  title: {
    color: '#1E1B16',
    fontSize: 36,
    fontWeight: '700',
  },
  subtitle: {
    color: '#54493D',
    fontSize: 16,
    lineHeight: 24,
  },
  card: {
    backgroundColor: '#FFFCF7',
    borderColor: '#D9CCBA',
    borderRadius: 20,
    borderWidth: 1,
    gap: 6,
    marginBottom: 16,
    padding: 20,
  },
  cardLabel: {
    color: '#7A5C3E',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  cardValue: {
    color: '#1E1B16',
    fontSize: 18,
    fontWeight: '600',
  },
});