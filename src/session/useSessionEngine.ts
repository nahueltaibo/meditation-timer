import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { cancelBells, finishBells, nativeBells, scheduleBells } from '@/audio/alarms';
import { pauseAmbient, resumeAmbient, ringBell, startAmbient, stopAmbient } from '@/audio/player';
import { LATE_BELL_S, bellFor, bellSchedule, elapsedS, isPaused, timerView } from '@/domain/timer';
import { useRunStore } from '@/store/useRunStore';

const TICK_MS = 200;

// Shared by the UI tick and native audio callbacks, which both drive the same run.
let audioRunId: number | null = null;
let scheduledRunId: number | null = null;
let lastEl = -Infinity;
let onCompleteRef: () => void = () => {};

function complete(onTime = false) {
  const { run, finish } = useRunStore.getState();
  if (!run || run.done) return;
  (onTime ? finishBells() : cancelBells()).catch(() => {});
  stopAmbient();
  audioRunId = null;
  finish(Date.now());
  onCompleteRef();
}

// Completes the sit and, without native alarms, rings due bells. Safe to call from any clock source.
function step(now: number) {
  const run = useRunStore.getState().run;
  if (!run || run.done) return;
  const el = elapsedS(run, now);
  const prev = lastEl;
  lastEl = el;
  if (nativeBells) {
    if (el >= run.totalS) complete(true);
    return;
  }
  for (const b of bellSchedule(run.cfg)) {
    if (b.kind === 'end') continue;
    if (b.atS > prev && b.atS <= el && el - b.atS < LATE_BELL_S) ringBell(bellFor(run.cfg, b.kind));
  }
  if (el >= run.totalS) {
    // In the background the scheduled notification rings the end bell; ringing here too would double it.
    if (el - run.totalS < LATE_BELL_S && AppState.currentState === 'active') ringBell(run.cfg.end);
    complete(true);
  }
}

// Drives a run: ticks the clock, keeps ambient audio and the scheduled bells in sync.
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
      cancelBells().catch(() => {});
    } else {
      resumeAmbient();
      // Only the first schedule keeps a just-due bell; after a resume it already rang.
      const grace = scheduledRunId === run.startedAt ? 0 : LATE_BELL_S;
      scheduledRunId = run.startedAt;
      scheduleBells(run, Date.now(), grace).catch(() => {});
    }
    // Only pause transitions reschedule; ticks must not.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused, run?.startedAt]);

  useEffect(() => step(now), [now]);

  return {
    run,
    view: run ? timerView(run, now) : null,
    finishEarly: () => complete(),
  };
}
