import { DEFAULT_CONFIG } from '@/domain/config';
import { useAppStore } from '@/store/useAppStore';
import { useRunStore } from '@/store/useRunStore';

export function resetStores() {
  useAppStore.setState({ cfg: DEFAULT_CONFIG, recents: [], sessions: [], dismissedWarnings: [] });
  useRunStore.setState({ run: null });
}
