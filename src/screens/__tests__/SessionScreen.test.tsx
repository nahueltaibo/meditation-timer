import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { AppState } from 'react-native';

import { ringBell, startAmbient, stopAmbient } from '@/audio/player';
import { DEFAULT_CONFIG } from '@/domain/config';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';
import { SessionScreen } from '../SessionScreen';
import { resetStores } from '@/test/resetStores';

const T0 = new Date(2026, 9, 1, 7, 0, 0).getTime();

beforeEach(() => {
  resetStores();
  jest.clearAllMocks();
  jest.useFakeTimers({ now: T0 });
});
afterEach(() => jest.useRealTimers());

const advance = (ms: number) => act(async () => {
  jest.advanceTimersByTime(ms);
});

it('settles in, then counts down with the start bell', async () => {
  useRunStore.getState().start(DEFAULT_CONFIG, T0);
  await render(<SessionScreen />);
  expect(startAmbient).toHaveBeenCalledWith('Bright halo', expect.any(Function));
  expect(screen.getByTestId('timer-text')).toHaveTextContent('0:10');
  expect(screen.getByTestId('timer-phase')).toHaveTextContent('Settle in');
  expect(screen.getByText('20 min · Bright halo · Bowl to close')).toBeTruthy();

  await advance(10_200);
  expect(screen.getByTestId('timer-phase')).toHaveTextContent('remaining');
  expect(screen.getByTestId('timer-text')).toHaveTextContent('20:00');
  expect(ringBell).toHaveBeenCalledWith('Bowl');
});

it('toggles controls and pauses', async () => {
  useRunStore.getState().start({ ...DEFAULT_CONFIG, warmup: 'None' }, T0);
  await render(<SessionScreen />);
  expect(screen.queryByTestId('pause')).toBeNull();
  await fireEvent.press(screen.getByTestId('timer-ring'));
  await fireEvent.press(screen.getByTestId('pause'));
  await advance(5000);
  expect(screen.getByTestId('timer-phase')).toHaveTextContent('Paused');
  expect(screen.getByTestId('timer-text')).toHaveTextContent('20:00');
  // Controls stay visible while paused, even after tapping the ring.
  await fireEvent.press(screen.getByTestId('timer-ring'));
  expect(screen.getByText('Resume')).toBeTruthy();
});

it('finishes early and logs at least a minute', async () => {
  useRunStore.getState().start({ ...DEFAULT_CONFIG, warmup: 'None' }, T0);
  await render(<SessionScreen />);
  await advance(20_000);
  await fireEvent.press(screen.getByTestId('timer-ring'));
  await fireEvent.press(screen.getByTestId('finish'));
  expect(useRunStore.getState().run).toMatchObject({ done: true, logged: 1 });
  expect(useAppStore.getState().sessions).toMatchObject([{ date: '2026-10-01', min: 1, music: 'Bright halo' }]);
  expect(stopAmbient).toHaveBeenCalled();
  expect(router.replace).toHaveBeenCalledWith('/complete');
});

it('completes on time with the end bell', async () => {
  useRunStore.getState().start({ ...DEFAULT_CONFIG, len: 1, warmup: 'None', end: 'Gong' }, T0);
  await render(<SessionScreen />);
  await advance(60_200);
  expect(ringBell).toHaveBeenCalledWith('Gong');
  expect(useAppStore.getState().sessions).toMatchObject([{ min: 1 }]);
  expect(router.replace).toHaveBeenCalledWith('/complete');
});

it('leaves the end bell to the notification when backgrounded', async () => {
  useRunStore.getState().start({ ...DEFAULT_CONFIG, len: 1, warmup: 'None', start: 'None', end: 'Gong' }, T0);
  await render(<SessionScreen />);
  AppState.currentState = 'background';
  try {
    await advance(60_200);
    expect(ringBell).not.toHaveBeenCalled();
    expect(useRunStore.getState().run?.done).toBe(true);
  } finally {
    AppState.currentState = 'active';
  }
});
