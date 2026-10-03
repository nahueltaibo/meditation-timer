import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { type Config, DEFAULT_CONFIG, type Recent, pickConfig } from '@/domain/config';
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
      version: 1,
      storage,
      partialize: ({ cfg, recents, sessions, dismissedWarnings }) => ({ cfg, recents, sessions, dismissedWarnings }),
    },
  ),
);
