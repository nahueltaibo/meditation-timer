import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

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
  expect(screen.getByTestId('chip-sound')).toHaveTextContent('Rain');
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
  await fireEvent.press(screen.getByTestId('option-Ocean'));
  expect(screen.getByTestId('chip-sound')).toHaveTextContent('Ocean');
});

it('toggles the star and adds the config to recents', async () => {
  await render(<SetupScreen />);
  expect(screen.getByTestId('star')).toHaveTextContent('☆');
  await fireEvent.press(screen.getByTestId('star'));
  expect(screen.getByTestId('star')).toHaveTextContent('★');
  expect(screen.getByTestId('recent-0')).toHaveTextContent(/20 min.*Rain · Bowl bell.*★/);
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
