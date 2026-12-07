import { Pressable, StyleSheet, View } from 'react-native';

import { useUpdateStore } from '@/updates/useUpdateStore';
import type { Updater } from '@/updates/updater';
import { color, radius, space } from '@/theme/theme';
import { Txt } from './Txt';

type Action = { label: string; onPress: () => void };

/** Shows an available GitHub update above the tab bar, and its download and install progress. */
export function UpdateBanner({ updater }: { updater: Pick<Updater, 'enabled' | 'update' | 'dismiss'> }) {
  const state = useUpdateStore(s => s.state);
  const dismissed = useUpdateStore(s => s.dismissed);
  if (!updater.enabled) return null;

  const update = () => void updater.update();
  let text: string;
  let action: Action | null = null;
  let tag: string | null = null;
  switch (state.kind) {
    case 'available':
      tag = state.release.tag;
      text = `Version ${state.release.versionName} is available`;
      action = { label: 'Update', onPress: update };
      break;
    case 'needsPermission':
      tag = state.release.tag;
      text = 'Allow installs from Meditate, then come back';
      action = { label: 'Retry', onPress: update };
      break;
    case 'downloading':
      text = state.progress === null ? 'Downloading update…' : `Downloading update… ${Math.round(state.progress * 100)}%`;
      break;
    case 'installing':
      text = 'Installing update…';
      break;
    case 'failed':
      // A failed background check with nothing to offer stays quiet.
      if (!state.release) return null;
      tag = state.release.tag;
      text = 'Update failed';
      action = { label: 'Retry', onPress: update };
      break;
    default:
      return null;
  }
  if (tag && tag === dismissed) return null;

  return (
    <View style={styles.banner} testID="update-banner" accessibilityLiveRegion="polite">
      <Txt variant="bodyS" style={styles.text} numberOfLines={2}>{text}</Txt>
      {action && (
        <Pressable accessibilityRole="button" testID="update-action" onPress={action.onPress} hitSlop={8}>
          <Txt variant="bodyM" style={styles.action}>{action.label}</Txt>
        </Pressable>
      )}
      {tag && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Dismiss update"
          testID="update-dismiss"
          onPress={() => updater.dismiss(tag)}
          hitSlop={8}
        >
          <Txt variant="bodyM" style={styles.close}>✕</Txt>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row', alignItems: 'center', gap: space[7],
    marginHorizontal: space[9], marginBottom: space[3], paddingVertical: space[5], paddingHorizontal: space[7],
    borderRadius: radius.input, borderWidth: 1, borderColor: color.line.default, backgroundColor: color.bg.raised,
  },
  text: { flex: 1, color: color.text.primary },
  action: { color: color.accent.default },
  close: { color: color.text.tertiary },
});
