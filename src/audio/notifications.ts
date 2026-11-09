import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { BELLS, type Bell } from '@/domain/config';
import SitAlarm from '../../modules/sit-alarm';
import { BELL } from './sounds';

const channelId = (bell: Bell) => `end-bell-${bell.toLowerCase()}`;

export async function configureNotifications() {
  // In the foreground the app rings bells itself, so scheduled bells stay silent and hidden.
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldPlaySound: false, shouldSetBadge: false, shouldShowBanner: false, shouldShowList: false,
    }),
  });
  if (Platform.OS !== 'android') return;
  // With native alarms these channels are unused; remove the ones 1.0.0 created.
  if (SitAlarm) {
    await Promise.all(BELLS.map(b => Notifications.deleteNotificationChannelAsync(channelId(b))));
    return;
  }
  // Android channel sounds are fixed at creation, so each bell needs its own channel.
  await Promise.all(
    BELLS.map(b =>
      Notifications.setNotificationChannelAsync(channelId(b), {
        name: b === 'None' ? 'Session end (silent)' : `Session end (${b})`,
        // The rule can't parse the enum's SWC build output; the export exists at runtime.
        // eslint-disable-next-line import/namespace
        importance: Notifications.AndroidImportance.HIGH,
        sound: b === 'None' ? null : BELL[b].file,
      }),
    ),
  );
}

export async function ensurePermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;
  const res = await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowSound: true, allowBadge: false } });
  return res.granted;
}

export async function scheduleEndBell(bell: Bell, at: Date) {
  await cancelEndBell();
  if (at.getTime() <= Date.now()) return;
  await Notifications.scheduleNotificationAsync({
    content: { title: 'Well done.', body: 'Your sit is complete.', sound: bell === 'None' ? undefined : BELL[bell].file },
    trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: at, channelId: channelId(bell) },
  });
}

// The end bell is the app's only notification; clearing all also covers ids lost when the OS killed the app.
export async function cancelEndBell() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
