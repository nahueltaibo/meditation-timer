import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { cancelEndBell, scheduleEndBell } from '@/audio/notifications';
import { pauseAmbient, resumeAmbient, ringBell, startAmbient, stopAmbient } from '@/audio/player';
import type { Bell, Config } from '@/domain/config';
import { type Run, bellSchedule, elapsedS, isPaused, timerView } from '@/domain/timer';
import { useRunStore } from '@/store/useRunStore';

const TICK_MS = 200;
// Bells older than this were missed while JS was suspended; the notification covered the end bell.
const LATE_BELL_S = 1.5;

// Interval bell sound isn't specified in the design; reuse the start bell, then the end bell.
const intervalBell = (c: Config): Bell => (c.start !== 'None' ? c.start : c.end !== 'None' ? c.end : 'Chime');

const bellFor = (c: Config, kind: 'start' | 'interval' | 'end'): Bell =>
  kind === 'start' ? c.start : kind === 'end' ? c.end : intervalBell(c);

const endAt = (run: Run, now: number) => new Date(now + (run.totalS - elapsedS(run, now)) * 1000);

// Shared by the UI tick and native audio callbacks, which both drive the same run.
let audioRunId: number | null = null;
let lastEl = -Infinity;
let onCompleteRef: () => void = () => {};

function complete() {
  const { run, finish } = useRunStore.getState();
  if (!run || run.done) return;
  cancelEndBell().catch(() => {});
  stopAmbient();
  audioRunId = null;
  finish(Date.now());
  onCompleteRef();
}

// Rings due bells and completes the sit. Safe to call from any clock source.
function step(now: number) {
  const run = useRunStore.getState().run;
  if (!run || run.done) return;
  const el = elapsedS(run, now);
  const prev = lastEl;
  lastEl = el;
  for (const b of bellSchedule(run.cfg)) {
    if (b.kind === 'end') continue;
    if (b.atS > prev && b.atS <= el && el - b.atS < LATE_BELL_S) ringBell(bellFor(run.cfg, b.kind));
  }
  if (el >= run.totalS) {
    // In the background the scheduled notification rings the end bell; ringing here too would double it.
    if (el - run.totalS < LATE_BELL_S && AppState.currentState === 'active') ringBell(run.cfg.end);
    complete();
  }
}

// Drives a run: ticks the clock, rings bells, keeps ambient audio and the end-bell notification in sync.
export function useSessionEngine(onComplete: () => void) {
  const run = useRunStore(s => s.run);
  const [now, setNow] = useState(Date.now);
  const paused = run ? isPaused(run) : false;

  useEffect(() => {
    onCompleteRef = onComplete;
  }, [onComplete]);

  useEffect(() => {
    lastEl = -Infinity;
    const id = setInterval(() => setNow(Date.now()), TICK_MS);
    return () => clearInterval(id);
  }, []);

  // Start ambient once per run, including after a relaunch mid-sit.
  useEffect(() => {
    if (!run || run.done || audioRunId === run.startedAt) return;
    audioRunId = run.startedAt;
    startAmbient(run.cfg.music, () => step(Date.now()));
    if (isPaused(run)) pauseAmbient();
  }, [run]);

  useEffect(() => {
    if (!run || run.done) return;
    if (paused) {
      pauseAmbient();
      cancelEndBell().catch(() => {});
    } else {
      resumeAmbient();
      scheduleEndBell(run.cfg.end, endAt(run, Date.now())).catch(() => {});
    }
    // Only pause transitions reschedule; ticks must not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, run?.startedAt]);

  useEffect(() => step(now), [now]);

  return {
    run,
    view: run ? timerView(run, now) : null,
    finishEarly: complete,
  };
}
