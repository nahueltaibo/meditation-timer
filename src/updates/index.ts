import Constants from 'expo-constants';
import { AppState } from 'react-native';

import AppUpdater from '../../modules/app-updater';
import { createUpdater } from './updater';

const feed: unknown = Constants.expoConfig?.extra?.updateFeed;
const feedUrl = typeof feed === 'string' && feed.startsWith('https://') ? feed : null;

async function fetchJson(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`Update check failed: HTTP ${res.status}`);
  return res.json();
}

export const updater = createUpdater({
  native: AppUpdater,
  feedUrl,
  fetchJson,
  onForeground: cb => {
    const sub = AppState.addEventListener('change', s => s === 'active' && cb());
    return () => sub.remove();
  },
});

export { useUpdateStore } from './useUpdateStore';
