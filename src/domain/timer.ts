import { type Bell, type Config, INTERVAL_SECONDS, WARMUP_SECONDS } from './config';

// A bell this many seconds overdue still rings; older ones were missed while the app was suspended.
export const LATE_BELL_S = 1.5;

export type Run = {
  cfg: Config;
  startedAt: number;
  pausedMs: number;
  pausedAt?: number;
  settleS: number;
  totalS: number;
  controls: boolean;
  done: boolean;
  logged?: number;
};

export function createRun(cfg: Config, now: number): Run {
  return {
    cfg: { ...cfg },
    startedAt: now,
    pausedMs: 0,
    settleS: WARMUP_SECONDS[cfg.warmup],
    totalS: cfg.len * 60,
    controls: false,
    done: false,
  };
}

// Seconds into the sit; negative while settling in. Derived from wall clock so backgrounding can't drift it.
export function elapsedS(run: Run, now: number): number {
  const paused = run.pausedMs + (run.pausedAt !== undefined ? now - run.pausedAt : 0);
  return (now - run.startedAt - paused) / 1000 - run.settleS;
}

export function pause(run: Run, now: number): Run {
  return run.pausedAt !== undefined ? run : { ...run, pausedAt: now, controls: true };
}

export function resume(run: Run, now: number): Run {
  if (run.pausedAt === undefined) return run;
  const { pausedAt, ...rest } = run;
  return { ...rest, pausedMs: run.pausedMs + (now - pausedAt) };
}

export const isPaused = (run: Run) => run.pausedAt !== undefined;

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export type TimerView = { text: string; phase: 'Settle in' | 'remaining' | 'Paused'; progress: number };

export function timerView(run: Run, now: number): TimerView {
  const el = Math.min(elapsedS(run, now), run.totalS);
  const progress = Math.min(1, Math.max(0, el / run.totalS));
  if (el < 0) return { text: formatClock(-el), phase: 'Settle in', progress };
  return { text: formatClock(run.totalS - el), phase: isPaused(run) ? 'Paused' : 'remaining', progress };
}

export const loggedMinutes = (elapsed: number) => Math.max(1, Math.round(Math.max(0, elapsed) / 60));

export type BellEvent = { atS: number; kind: 'start' | 'interval' | 'end' };

// Every bell in the sit, in order, as seconds of elapsed time.
export function bellSchedule(cfg: Config): BellEvent[] {
  const total = cfg.len * 60, step = INTERVAL_SECONDS[cfg.interval];
  const out: BellEvent[] = [];
  if (cfg.start !== 'None') out.push({ atS: 0, kind: 'start' });
  if (step > 0) for (let t = step; t < total; t += step) out.push({ atS: t, kind: 'interval' });
  out.push({ atS: total, kind: 'end' });
  return out;
}

// Interval bell sound isn't specified in the design; reuse the start bell, then the end bell.
const intervalBell = (c: Config): Bell => (c.start !== 'None' ? c.start : c.end !== 'None' ? c.end : 'Chime');

export const bellFor = (c: Config, kind: BellEvent['kind']): Bell =>
  kind === 'start' ? c.start : kind === 'end' ? c.end : intervalBell(c);

export type UpcomingBell = { at: number; bell: Bell; kind: BellEvent['kind'] };

// Wall-clock times of the bells still due. graceS keeps bells just overdue, like a start bell with no settle-in.
// Empty while paused, since no time passes.
export function upcomingBells(run: Run, now: number, graceS = 0): UpcomingBell[] {
  if (isPaused(run) || run.done) return [];
  const el = elapsedS(run, now);
  return bellSchedule(run.cfg)
    .filter(b => b.atS > el - graceS)
    .map(b => ({ at: Math.max(now, Math.round(now + (b.atS - el) * 1000)), bell: bellFor(run.cfg, b.kind), kind: b.kind }));
}
