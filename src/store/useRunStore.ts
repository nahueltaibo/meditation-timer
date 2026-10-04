import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { type Config, withKnownMusic } from '@/domain/config';
import { toKey } from '@/domain/dates';
import { type Run, createRun, elapsedS, isPaused, loggedMinutes, pause, resume } from '@/domain/timer';
import { storage } from './storage';
import { useAppStore } from './useAppStore';

type RunState = {
  run: Run | null;
  start: (cfg: Config, now?: number) => void;
  togglePause: (now?: number) => void;
  toggleControls: () => void;
  finish: (now?: number) => void;
  clear: () => void;
};

// Persisted so a sit survives the OS killing the app; timing is wall-clock based, so it resumes correctly.
export const useRunStore = create<RunState>()(
  persist(
    (set, get) => ({
      run: null,
      start: (cfg, now = Date.now()) => set({ run: createRun(cfg, now) }),
      togglePause: (now = Date.now()) => {
        const run = get().run;
        if (!run || run.done) return;
        set({ run: isPaused(run) ? resume(run, now) : pause(run, now) });
      },
      toggleControls: () => {
        const run = get().run;
        if (run && !run.done) set({ run: { ...run, controls: !run.controls } });
      },
      finish: (now = Date.now()) => {
        const run = get().run;
        if (!run || run.done) return;
        const logged = loggedMinutes(Math.min(elapsedS(run, now), run.totalS));
        useAppStore.getState().addSession({ date: toKey(new Date(now)), min: logged, music: run.cfg.music });
        set({ run: { ...run, done: true, controls: false, logged } });
      },
      clear: () => set({ run: null }),
    }),
    {
      name: 'meditate/run',
      version: 2,
      storage,
      partialize: ({ run }) => ({ run }),
      // v2 removed sounds; a sit saved mid-run could still name one.
      migrate: (persisted, version) => {
        const { run } = persisted as { run: Run | null };
        return { run: version < 2 && run ? { ...run, cfg: withKnownMusic(run.cfg) } : run };
      },
    },
  ),
);
