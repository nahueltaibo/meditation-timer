import { type DateKey, addDays, monthAbbr, parseKey, rowDate, shortDate, startOfDay, toKey } from './dates';

export type Session = {
  id: string;
  date: DateKey;
  min: number;
  music?: string;
  note?: string;
  manual?: boolean;
};

export const WEEKS = 16;

export function minutesByDay(sessions: Session[]): Map<DateKey, number> {
  const by = new Map<DateKey, number>();
  for (const s of sessions) by.set(s.date, (by.get(s.date) ?? 0) + s.min);
  return by;
}

// Counts back from today, or from yesterday if today has no sit yet, so the streak survives until the day ends.
export function currentStreak(sessions: Session[], now: Date): number {
  const by = minutesByDay(sessions);
  let d = startOfDay(now);
  if (!by.has(toKey(d))) d = addDays(d, -1);
  let n = 0;
  while (by.has(toKey(d))) {
    n++;
    d = addDays(d, -1);
  }
  return n;
}

export function longestStreak(sessions: Session[]): number {
  const days = [...new Set(sessions.map(s => s.date))].sort();
  let best = 0, run = 0, prev: Date | null = null;
  for (const k of days) {
    const d = parseKey(k);
    run = prev && toKey(addDays(prev, 1)) === k ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  return best;
}

export function formatTotal(minutes: number): string {
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export function totals(sessions: Session[], now: Date) {
  const total = sessions.reduce((a, s) => a + s.min, 0);
  const count = sessions.length;
  const monthKey = toKey(now).slice(0, 7);
  const month = sessions.filter(s => s.date.startsWith(monthKey)).reduce((a, s) => a + s.min, 0);
  return {
    total,
    totalText: formatTotal(total),
    count,
    average: count ? Math.round(total / count) : 0,
    monthHours: (month / 60).toFixed(1),
  };
}

export const heatLevel = (m: number): 0 | 1 | 2 | 3 | 4 => (m === 0 ? 0 : m <= 10 ? 1 : m <= 20 ? 2 : m <= 40 ? 3 : 4);

export type HeatDay = { key: DateKey; minutes: number; level: 0 | 1 | 2 | 3 | 4; future: boolean; label: string };
export type HeatWeek = { month: string; days: HeatDay[] };

// WEEKS Monday-first columns ending with the current week.
export function heatmap(sessions: Session[], now: Date): HeatWeek[] {
  const by = minutesByDay(sessions);
  const today = startOfDay(now);
  const mondayOffset = (today.getDay() + 6) % 7;
  const start = addDays(today, -mondayOffset - 7 * (WEEKS - 1));
  const weeks: HeatWeek[] = [];
  for (let w = 0; w < WEEKS; w++) {
    let month = '';
    const days: HeatDay[] = [];
    for (let i = 0; i < 7; i++) {
      const d = addDays(start, w * 7 + i);
      const key = toKey(d), minutes = by.get(key) ?? 0, future = d > today;
      if (d.getDate() === 1 && !future) month = monthAbbr(d);
      days.push({ key, minutes, level: heatLevel(minutes), future, label: `${shortDate(d)} — ${minutes ? `${minutes} min` : 'no sit'}` });
    }
    weeks.push({ month, days });
  }
  return weeks;
}

export type SessionRowView = { id: string; when: string; what: string; min: string };

export function recentSessions(sessions: Session[], limit = 6): SessionRowView[] {
  return sessions
    .map((s, i) => ({ s, i }))
    .sort((a, b) => b.s.date.localeCompare(a.s.date) || b.i - a.i)
    .slice(0, limit)
    .map(({ s }) => ({
      id: s.id,
      when: rowDate(parseKey(s.date)),
      what: s.manual ? s.note || 'Added by hand' : s.note || s.music || '',
      min: `${s.min} min`,
    }));
}
