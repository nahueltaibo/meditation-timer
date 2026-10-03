import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import SitAlarm from '../../../modules/sit-alarm';
import { ringBell } from '@/audio/player';
import { DEFAULT_CONFIG } from '@/domain/config';
import { useRunStore } from '@/store/useRunStore';
import { SessionScreen } from '../SessionScreen';
import { resetStores } from '@/test/resetStores';

jest.mock('../../../modules/sit-alarm', () => ({
  __esModule: true,
  default: {
    schedule: jest.fn(() => Promise.resolve()),
    cancel: jest.fn(() => Promise.resolve()),
    finish: jest.fn(() => Promise.resolve()),
  },
}));

const T0 = new Date(2026, 9, 1, 7, 0, 0).getTime();
const native = SitAlarm!;

beforeEach(() => {
  resetStores();
  jest.clearAllMocks();
  jest.useFakeTimers({ now: T0 });
});
afterEach(() => jest.useRealTimers());

const advance = (ms: number) => act(async () => {
  jest.advanceTimersByTime(ms);
});

it('leaves every bell to OS alarms and finishes them on time', async () => {
  useRunStore.getState().start({ ...DEFAULT_CONFIG, len: 1, warmup: 'None', end: 'Gong' }, T0);
  await render(<SessionScreen />);
  expect(native.schedule).toHaveBeenCalledWith([
    { at: T0, sound: 'bowl', end: false },
    { at: T0 + 60_000, sound: 'gong', end: true },
  ]);
  await advance(60_200);
  expect(ringBell).not.toHaveBeenCalled();
  expect(native.finish).toHaveBeenCalledTimes(1);
  expect(native.cancel).not.toHaveBeenCalled();
  expect(router.replace).toHaveBeenCalledWith('/complete');
});

it('cancels alarms on pause and on Finish, and reschedules on resume', async () => {
  useRunStore.getState().start({ ...DEFAULT_CONFIG, warmup: 'None' }, T0);
  await render(<SessionScreen />);
  await fireEvent.press(screen.getByTestId('timer-ring'));
  await fireEvent.press(screen.getByTestId('pause'));
  expect(native.cancel).toHaveBeenCalledTimes(1);
  await advance(5000);
  await fireEvent.press(screen.getByText('Resume'));
  expect(native.schedule).toHaveBeenLastCalledWith([{ at: T0 + 5000 + 1_200_000, sound: 'bowl', end: true }]);
  await fireEvent.press(screen.getByTestId('finish'));
  expect(native.cancel).toHaveBeenCalledTimes(2);
  expect(native.finish).not.toHaveBeenCalled();
});
