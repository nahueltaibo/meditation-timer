import { DEFAULT_CONFIG } from '@/domain/config';
import { createRun } from '@/domain/timer';
import SitAlarm from '../../../modules/sit-alarm';
import { cancelBells, finishBells, nativeBells, scheduleBells } from '../alarms';

const T0 = 1_000_000;

jest.mock('../../../modules/sit-alarm', () => ({
  __esModule: true,
  default: {
    schedule: jest.fn(() => Promise.resolve()),
    cancel: jest.fn(() => Promise.resolve()),
    finish: jest.fn(() => Promise.resolve()),
  },
}));


beforeEach(() => jest.clearAllMocks());

it('hands every upcoming bell to native alarms', async () => {
  expect(nativeBells).toBe(true);
  await scheduleBells(createRun({ ...DEFAULT_CONFIG, len: 10, warmup: 'None', end: 'None', interval: '5 min' }, T0), T0, 1.5);
  expect(SitAlarm!.schedule).toHaveBeenCalledWith([
    { at: T0, sound: 'bowl', end: false },
    { at: T0 + 300_000, sound: 'bowl', end: false },
    { at: T0 + 600_000, sound: null, end: true },
  ]);
});

it('cancels on pause and finishes on time', async () => {
  await cancelBells();
  await finishBells();
  expect(SitAlarm!.cancel).toHaveBeenCalledTimes(1);
  expect(SitAlarm!.finish).toHaveBeenCalledTimes(1);
});
