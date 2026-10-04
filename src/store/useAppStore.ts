import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { type Config, DEFAULT_CONFIG, type Recent, pickConfig, withKnownMusic } from '@/domain/config';
import * as recents from '@/domain/recents';
import type { Warning } from '@/domain/preflight';
import type { Session } from '@/domain/stats';
import { decrement, increment } from '@/domain/stepper';
import { newId, storage } from './storage';

type AppState = {
  cfg: Config;
  recents: Recent[];
  sessions: Session[];
  dismissedWarnings: Warning[];
  setCfg: (patch: Partial<Config>) => void;
  loadRecent: (r: Recent) => void;
  shorter: () => void;
  longer: () => void;
  toggleStar: () => void;
  noteBegin: () => void;
  addSession: (s: Omit<Session, 'id'>) => void;
  dismissWarning: (w: Warning) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      cfg: DEFAULT_CONFIG,
      recents: [],
      sessions: [],
      dismissedWarnings: [],
      setCfg: patch => set({ cfg: { ...get().cfg, ...patch } }),
      loadRecent: r => set({ cfg: pickConfig(r) }),
      shorter: () => set({ cfg: { ...get().cfg, len: decrement(get().cfg.len) } }),
      longer: () => set({ cfg: { ...get().cfg, len: increment(get().cfg.len) } }),
      toggleStar: () => set({ recents: recents.toggleStar(get().recents, get().cfg) }),
      noteBegin: () => set({ recents: recents.begin(get().recents, get().cfg) }),
      addSession: s => set({ sessions: [...get().sessions, { id: newId(), ...s }] }),
      dismissWarning: w => set({ dismissedWarnings: [...new Set([...get().dismissedWarnings, w])] }),
    }),
    {
      name: 'meditate/app',
      version: 2,
      storage,
      // v2 replaced Rain, Stream, Ocean, and Brown noise with Bright halo and Sound healing.
      migrate: (persisted, version) => {
        const s = persisted as Pick<AppState, 'cfg' | 'recents'>;
        if (version < 2) return { ...s, cfg: withKnownMusic(s.cfg), recents: recents.withKnownSounds(s.recents) };
        return s;
      },
      partialize: ({ cfg, recents, sessions, dismissedWarnings }) => ({ cfg, recents, sessions, dismissedWarnings }),
    },
  ),
);
