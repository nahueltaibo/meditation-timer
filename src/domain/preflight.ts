import type { Config } from './config';

export type DeviceStatus = {
  notifications: boolean;
  // Absent where the OS alarm module isn't available (iOS, Expo Go).
  native?: {
    exactAlarms: boolean;
    batteryOptimized: boolean;
    batteryRestricted: boolean;
    mediaVolume: number;
    manufacturer: string;
  };
};

export type Warning = 'notifications' | 'exactAlarms' | 'battery' | 'mediaVolume';

// Makers whose battery managers kill background apps beyond stock Android. See dontkillmyapp.com.
const AGGRESSIVE_OEMS = ['xiaomi', 'redmi', 'poco', 'huawei', 'honor', 'samsung', 'oneplus', 'oppo', 'realme', 'vivo', 'meizu', 'asus', 'tecno', 'infinix'];

const hasBell = (c: Config) => c.start !== 'None' || c.end !== 'None' || c.interval !== 'Off';

// What could stop this sit's bells, most serious first. Dismissed warnings stay quiet, except volume, which changes often.
export function warningsFor(s: DeviceStatus, cfg: Config, dismissed: readonly Warning[] = []): Warning[] {
  const out: Warning[] = [];
  const n = s.native;
  if (!n && !s.notifications) out.push('notifications');
  if (n && !n.exactAlarms) out.push('exactAlarms');
  if (n && (n.batteryRestricted || (n.batteryOptimized && AGGRESSIVE_OEMS.includes(n.manufacturer)))) out.push('battery');
  const result = out.filter(w => !dismissed.includes(w));
  if (n && n.mediaVolume === 0 && hasBell(cfg)) result.push('mediaVolume');
  return result;
}

export const WARNING_COPY: Record<Warning, { title: string; body: string }> = {
  notifications: {
    title: 'Notifications are off',
    body: 'Meditate rings the end bell with a notification while your screen is locked. Turn notifications on so you hear it.',
  },
  exactAlarms: {
    title: 'Bells may ring late',
    body: 'Allow Meditate to set alarms so your bells ring on time while the screen is off.',
  },
  battery: {
    title: 'Battery settings may stop your bells',
    body: "Set Meditate's battery usage to Unrestricted so your phone doesn't cut the sit short.",
  },
  mediaVolume: {
    title: 'Media volume is off',
    body: 'Bells play at media volume. Turn it up to hear them.',
  },
};
