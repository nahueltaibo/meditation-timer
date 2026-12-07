import { fireEvent, render, screen } from '@testing-library/react-native';

import { useUpdateStore } from '@/updates/useUpdateStore';
import type { Release } from '@/domain/updates';
import { UpdateBanner } from '../UpdateBanner';

const release: Release = { tag: 'v1.0.2', versionName: '1.0.2', versionCode: 1_000_002, apkUrl: 'u', apkName: 'a.apk' };

async function renderBanner(enabled = true) {
  const updater = { enabled, update: jest.fn(async () => {}), dismiss: jest.fn((tag: string) => useUpdateStore.getState().dismiss(tag)) };
  await render(<UpdateBanner updater={updater} />);
  return { updater };
}

beforeEach(() => useUpdateStore.setState({ state: { kind: 'available', release }, dismissed: null }));

it('offers the update and starts it', async () => {
  const { updater } = await renderBanner();
  expect(screen.getByText('Version 1.0.2 is available')).toBeTruthy();
  await fireEvent.press(screen.getByTestId('update-action'));
  expect(updater.update).toHaveBeenCalled();
});

it('hides after dismissing that version', async () => {
  await renderBanner();
  await fireEvent.press(screen.getByTestId('update-dismiss'));
  expect(screen.queryByTestId('update-banner')).toBeNull();
});

it('shows download progress', async () => {
  useUpdateStore.setState({ state: { kind: 'downloading', release, progress: 0.42 } });
  await renderBanner();
  expect(screen.getByText('Downloading update… 42%')).toBeTruthy();
  expect(screen.queryByTestId('update-action')).toBeNull();
});

it('stays hidden in builds without self-updates', async () => {
  await renderBanner(false);
  expect(screen.queryByTestId('update-banner')).toBeNull();
});

it('stays quiet when a background check fails', async () => {
  useUpdateStore.setState({ state: { kind: 'failed', release: null, message: 'offline' } });
  await renderBanner();
  expect(screen.queryByTestId('update-banner')).toBeNull();
});
