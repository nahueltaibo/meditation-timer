import { requireOptionalNativeModule } from 'expo';

export type SitBell = { at: number; sound: string | null; end: boolean };

export type SitSettings = 'exactAlarms' | 'battery' | 'notifications' | 'alarmVolume';

export type SitStatus = {
  notifications: boolean;
  exactAlarms: boolean;
  batteryOptimized: boolean;
  batteryRestricted: boolean;
  alarmVolume: number;
  manufacturer: string;
};

type SitAlarmModule = {
  /** Replaces the sit's bells. Each rings from an OS alarm, even if the app is killed. */
  schedule(bells: SitBell[]): Promise<void>;
  cancel(): Promise<void>;
  /** Rings the end bell now if its alarm hasn't, then clears the sit. */
  finish(): Promise<void>;
  /** Plays a bell exactly as a sit would: alarm stream, current alarm volume. */
  preview(sound: string): Promise<void>;
  stopPreview(): Promise<void>;
  getStatus(): Promise<SitStatus>;
  openSettings(kind: SitSettings): void;
};

/** Android only; null on iOS, web, Expo Go, and in tests. */
export default requireOptionalNativeModule<SitAlarmModule>('SitAlarm');
