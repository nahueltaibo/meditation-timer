import { fireEvent, render, screen } from '@testing-library/react-native';

import { MINUTES_ERROR } from '@/domain/addSession';
import { useAppStore } from '@/store/useAppStore';
import { JournalScreen } from '../JournalScreen';
import { resetStores } from '@/test/resetStores';

beforeEach(() => {
  resetStores();
  jest.useFakeTimers({ now: new Date(2026, 9, 1, 20, 0) });
});
afterEach(() => jest.useRealTimers());

it('shows zeros with no history', async () => {
  await render(<JournalScreen />);
  expect(screen.getByTestId('streak')).toHaveTextContent('0');
  expect(screen.getByTestId('stat-Total')).toHaveTextContent('0h 0m');
  expect(screen.getByText('0.0 h this month')).toBeTruthy();
  expect(screen.queryAllByTestId('session-row')).toHaveLength(0);
});

it('summarises sessions', async () => {
  useAppStore.setState({
    sessions: [
      { id: 'a', date: '2026-09-30', min: 30, music: 'Rain' },
      { id: 'b', date: '2026-10-01', min: 45, music: 'Stream' },
    ],
  });
  await render(<JournalScreen />);
  expect(screen.getByTestId('streak')).toHaveTextContent('2');
  expect(screen.getByText('Longest 2 days')).toBeTruthy();
  expect(screen.getByTestId('stat-Total')).toHaveTextContent('1h 15m');
  expect(screen.getByTestId('stat-Sessions')).toHaveTextContent('2');
  expect(screen.getByTestId('stat-Average')).toHaveTextContent('38 min');
  expect(screen.getAllByTestId('session-row')[0]).toHaveTextContent(/Thu 1 Oct.*Stream.*45 min/);
  expect(screen.getByLabelText('1 Oct — 45 min')).toBeTruthy();
});

it('validates and saves a past session', async () => {
  await render(<JournalScreen />);
  await fireEvent.changeText(screen.getByTestId('field-minutes'), '601');
  await fireEvent.press(screen.getByTestId('save'));
  expect(screen.getByTestId('form-error')).toHaveTextContent(MINUTES_ERROR);

  await fireEvent.changeText(screen.getByTestId('field-minutes'), '25');
  await fireEvent.changeText(screen.getByTestId('field-note'), 'Park bench');
  await fireEvent.press(screen.getByTestId('save'));
  expect(screen.queryByTestId('form-error')).toBeNull();
  expect(useAppStore.getState().sessions).toMatchObject([{ date: '2026-10-01', min: 25, note: 'Park bench', manual: true }]);
  expect(screen.getAllByTestId('session-row')[0]).toHaveTextContent(/Park bench.*25 min/);
  expect(screen.getByTestId('field-minutes').props.value).toBe('20');
});
