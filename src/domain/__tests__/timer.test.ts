import { DEFAULT_CONFIG } from '../config';
import { bellSchedule, createRun, elapsedS, formatClock, loggedMinutes, pause, resume, timerView } from '../timer';

const T0 = 1_000_000;
const s = (n: number) => T0 + n * 1000;

describe('formatClock', () => {
  it.each([
    [0, '0:00'], [0.2, '0:01'], [59.8, '1:00'], [61, '1:01'], [1200, '20:00'], [-3, '0:00'],
  ])('%p → %s', (sec, out) => expect(formatClock(sec)).toBe(out));
});

describe('timer', () => {
  const run = createRun(DEFAULT_CONFIG, T0);

  it('starts negative for settle-in', () => {
    expect(run.settleS).toBe(10);
    expect(run.totalS).toBe(1200);
    expect(elapsedS(run, T0)).toBe(-10);
    expect(timerView(run, s(0.2))).toEqual({ text: '0:10', phase: 'Settle in', progress: 0 });
  });

  it('counts down after settle-in', () => {
    expect(timerView(run, s(10))).toEqual({ text: '20:00', phase: 'remaining', progress: 0 });
    expect(timerView(run, s(610)).progress).toBeCloseTo(0.5);
    expect(timerView(run, s(5000))).toEqual({ text: '0:00', phase: 'remaining', progress: 1 });
  });

  it('excludes paused time', () => {
    const p = pause(run, s(70));
    expect(elapsedS(p, s(500))).toBe(60);
    expect(timerView(p, s(500)).phase).toBe('Paused');
    expect(p.controls).toBe(true);
    const r = resume(p, s(500));
    expect(r.pausedAt).toBeUndefined();
    expect(r.pausedMs).toBe(430_000);
    expect(elapsedS(r, s(530))).toBe(90);
  });

  it('ignores double pause and resume', () => {
    const p = pause(run, s(20));
    expect(pause(p, s(30))).toBe(p);
    expect(resume(run, s(30))).toBe(run);
  });

  it('logs at least one minute', () => {
    expect(loggedMinutes(-5)).toBe(1);
    expect(loggedMinutes(20)).toBe(1);
    expect(loggedMinutes(89)).toBe(1);
    expect(loggedMinutes(90)).toBe(2);
    expect(loggedMinutes(1200)).toBe(20);
  });
});

describe('bellSchedule', () => {
  it('rings start and end', () => {
    expect(bellSchedule({ ...DEFAULT_CONFIG, len: 10 })).toEqual([{ atS: 0, kind: 'start' }, { atS: 600, kind: 'end' }]);
  });

  it('adds interval bells strictly inside the sit', () => {
    const out = bellSchedule({ ...DEFAULT_CONFIG, len: 20, start: 'None', interval: '5 min' });
    expect(out.map(b => b.atS)).toEqual([300, 600, 900, 1200]);
  });
});
