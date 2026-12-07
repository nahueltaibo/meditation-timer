import { create } from 'zustand';

import type { Release } from '@/domain/updates';

export type UpdateState =
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'upToDate' }
  | { kind: 'available'; release: Release }
  /** Waiting for the person to allow "Install unknown apps" in Settings. */
  | { kind: 'needsPermission'; release: Release }
  | { kind: 'downloading'; release: Release; progress: number | null }
  | { kind: 'installing'; release: Release }
  | { kind: 'failed'; release: Release | null; message: string };

type Store = {
  state: UpdateState;
  /** Version the person closed the banner for; a newer one shows it again. */
  dismissed: string | null;
  set: (state: UpdateState) => void;
  dismiss: (tag: string) => void;
};

// Not persisted: every launch checks again.
export const useUpdateStore = create<Store>(set => ({
  state: { kind: 'idle' },
  dismissed: null,
  set: state => set({ state }),
  dismiss: tag => set({ dismissed: tag }),
}));
