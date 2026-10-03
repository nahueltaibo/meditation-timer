import { DEFAULT_CONFIG } from '../config';
import { type DeviceStatus, warningsFor } from '../preflight';

const healthy: Required<DeviceStatus> = {
  notifications: true,
  native: { exactAlarms: true, batteryOptimized: true, batteryRestricted: false, alarmVolume: 5, manufacturer: 'google' },
};
const native = (patch: Partial<NonNullable<DeviceStatus['native']>>): DeviceStatus => ({
  ...healthy, native: { ...healthy.native, ...patch },
});

describe('warningsFor', () => {
  it('is quiet on a healthy stock Android phone', () => {
    expect(warningsFor(healthy, DEFAULT_CONFIG)).toEqual([]);
  });

  it('needs notifications only without native alarms', () => {
    expect(warningsFor({ notifications: false }, DEFAULT_CONFIG)).toEqual(['notifications']);
    expect(warningsFor({ ...healthy, notifications: false }, DEFAULT_CONFIG)).toEqual([]);
  });

  it('flags missing exact alarms', () => {
    expect(warningsFor(native({ exactAlarms: false }), DEFAULT_CONFIG)).toEqual(['exactAlarms']);
  });

  it('flags battery optimization only on aggressive OEMs, and Restricted everywhere', () => {
    expect(warningsFor(native({ manufacturer: 'xiaomi' }), DEFAULT_CONFIG)).toEqual(['battery']);
    expect(warningsFor(native({ manufacturer: 'xiaomi', batteryOptimized: false }), DEFAULT_CONFIG)).toEqual([]);
    expect(warningsFor(native({ batteryRestricted: true }), DEFAULT_CONFIG)).toEqual(['battery']);
  });

  it('flags zero alarm volume only when a bell would ring', () => {
    expect(warningsFor(native({ alarmVolume: 0 }), DEFAULT_CONFIG)).toEqual(['alarmVolume']);
    const silent = { ...DEFAULT_CONFIG, start: 'None' as const, end: 'None' as const };
    expect(warningsFor(native({ alarmVolume: 0 }), silent)).toEqual([]);
  });

  it('skips dismissed warnings, but never volume', () => {
    const s = native({ exactAlarms: false, alarmVolume: 0 });
    expect(warningsFor(s, DEFAULT_CONFIG, ['exactAlarms', 'alarmVolume'])).toEqual(['alarmVolume']);
  });
});
