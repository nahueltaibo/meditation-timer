import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import { ensurePermission } from '@/audio/notifications';
import { previewAmbient, ringBell, stopAmbient } from '@/audio/player';

import { DEFAULT_CONFIG } from '@/domain/config';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';
import { SetupScreen } from '../SetupScreen';
import { resetStores } from '@/test/resetStores';

beforeEach(() => {
  resetStores();
  jest.clearAllMocks();
});

it('shows the current config on the chips and stepper', async () => {
  await render(<SetupScreen />);
  expect(screen.getByTestId('length')).toHaveTextContent('20');
  expect(screen.getByTestId('chip-sound')).toHaveTextContent('Bright halo');
  expect(screen.getByTestId('chip-bell')).toHaveTextContent('Bowl bell');
  expect(screen.getByTestId('chip-settle')).toHaveTextContent('10 s settle-in');
});

it('steps the length', async () => {
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByLabelText('Longer'));
  expect(screen.getByTestId('length')).toHaveTextContent('25');
  await fireEvent.press(screen.getByLabelText('Shorter'));
  await fireEvent.press(screen.getByLabelText('Shorter'));
  expect(screen.getByTestId('length')).toHaveTextContent('15');
});

it('updates the bell chip from the Bells sheet', async () => {
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByTestId('End bell-Gong'));
  await fireEvent.press(screen.getByTestId('Interval bell-5 min'));
  await fireEvent.press(screen.getByTestId('Settle-in time-None'));
  expect(screen.getByTestId('chip-bell')).toHaveTextContent('Bowl → Gong bell · every 5 min');
  expect(screen.getByTestId('chip-settle')).toHaveTextContent('No settle-in');
});

it('picks a sound from the Sound sheet', async () => {
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByTestId('option-Silence'));
  expect(screen.getByTestId('chip-sound')).toHaveTextContent('Silence');
});

it('toggles the star and adds the config to recents', async () => {
  await render(<SetupScreen />);
  expect(screen.getByTestId('star')).toHaveTextContent('☆');
  await fireEvent.press(screen.getByTestId('star'));
  expect(screen.getByTestId('star')).toHaveTextContent('★');
  expect(screen.getByTestId('recent-0')).toHaveTextContent(/20 min.*Bright halo · Bowl bell.*★/);
});

it('loads a recent row and marks it active', async () => {
  useAppStore.setState({
    recents: [{ ...DEFAULT_CONFIG, len: 10, music: 'Silence', start: 'Chime', end: 'Chime', warmup: 'None', star: false }],
  });
  await render(<SetupScreen />);
  expect(screen.getByTestId('recent-0')).not.toBeSelected();
  await fireEvent.press(screen.getByTestId('recent-0'));
  expect(screen.getByTestId('length')).toHaveTextContent('10');
  expect(screen.getByTestId('chip-sound')).toHaveTextContent('Silence');
  expect(screen.getByTestId('recent-0')).toBeSelected();
});

it('begins a session', async () => {
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByTestId('begin'));
  expect(useRunStore.getState().run?.cfg).toEqual(DEFAULT_CONFIG);
  expect(useAppStore.getState().recents).toHaveLength(1);
  expect(router.push).toHaveBeenCalledWith('/session');
});

it('warns before beginning when bells could be silenced, then remembers the choice', async () => {
  jest.mocked(ensurePermission).mockResolvedValueOnce(false).mockResolvedValueOnce(false);
  const alert = jest.spyOn(Alert, 'alert');
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByTestId('begin'));
  expect(alert).toHaveBeenCalledWith('Notifications are off', expect.any(String), expect.any(Array));
  expect(useRunStore.getState().run).toBeNull();

  const buttons = alert.mock.calls[0][2]!;
  await act(async () => buttons.find(b => b.text === 'Begin anyway')!.onPress!());
  expect(useRunStore.getState().run).not.toBeNull();
  expect(useAppStore.getState().dismissedWarnings).toEqual(['notifications']);

  alert.mockClear();
  useRunStore.setState({ run: null });
  await fireEvent.press(screen.getByTestId('begin'));
  expect(alert).not.toHaveBeenCalled();
  expect(useRunStore.getState().run).not.toBeNull();
});

it('previews bells as they are picked, including the interval bell', async () => {
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByTestId('End bell-Gong'));
  expect(ringBell).toHaveBeenLastCalledWith('Gong');
  await fireEvent.press(screen.getByTestId('Start bell-Chime'));
  expect(ringBell).toHaveBeenLastCalledWith('Chime');
  await fireEvent.press(screen.getByTestId('Interval bell-5 min'));
  expect(ringBell).toHaveBeenLastCalledWith('Chime');
  await fireEvent.press(screen.getByTestId('Settle-in time-None'));
  await fireEvent.press(screen.getByTestId('Start bell-None'));
  expect(ringBell).toHaveBeenCalledTimes(3);
});

it('previews ambient sound until the Sound sheet closes', async () => {
  await render(<SetupScreen />);
  await fireEvent.press(screen.getByTestId('option-Silence'));
  expect(previewAmbient).toHaveBeenCalledWith('Silence');
  // The Sound sheet renders first.
  await fireEvent.press(screen.getAllByTestId('sheet-done')[0]);
  expect(stopAmbient).toHaveBeenCalled();
});
