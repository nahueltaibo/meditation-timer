import { Linking } from 'react-native';

import SitAlarm from '../../modules/sit-alarm';
import type { Bell } from '@/domain/config';
import type { DeviceStatus, Warning } from '@/domain/preflight';
import { type Run, upcomingBells } from '@/domain/timer';
import { cancelEndBell, ensurePermission, scheduleEndBell } from './notifications';
import { ringBell } from './player';
import { BELL } from './sounds';

/** True when OS alarms ring every bell. JS then only draws the timer. */
export const nativeBells = SitAlarm !== null;

const rawName = (file: string) => file.replace(/\.\w+$/, '');

// Without the native module, only the end bell survives a locked screen, as a notification.
export async function scheduleBells(run: Run, now: number, graceS = 0) {
  const bells = upcomingBells(run, now, graceS);
  if (!SitAlarm) {
    const end = bells.find(b => b.kind === 'end');
    return end ? scheduleEndBell(end.bell, new Date(end.at)) : cancelEndBell();
  }
  await SitAlarm.schedule(
    bells.map(b => ({ at: b.at, sound: b.bell === 'None' ? null : rawName(BELL[b.bell].file), end: b.kind === 'end' })),
  );
}

export async function cancelBells() {
  await (SitAlarm ? SitAlarm.cancel() : cancelEndBell());
}

// The timer reached zero in JS. Natively this rings the end bell if its alarm hasn't yet, so neither side doubles it.
export async function finishBells() {
  await (SitAlarm ? SitAlarm.finish() : cancelEndBell());
}

// Plays a bell the way a sit will, so the user can check its level.
export async function previewBell(bell: Bell) {
  if (bell === 'None') return SitAlarm?.stopPreview();
  if (SitAlarm) await SitAlarm.preview(rawName(BELL[bell].file));
  else ringBell(bell);
}

export async function deviceStatus(): Promise<DeviceStatus> {
  const notifications = await ensurePermission().catch(() => false);
  if (!SitAlarm) return { notifications };
  return { notifications, native: await SitAlarm.getStatus() };
}

export function openSettings(w: Warning) {
  if (SitAlarm) SitAlarm.openSettings(w);
  else Linking.openSettings().catch(() => {});
}
