import { currentStreak, heatLevel, heatmap, longestStreak, recentSessions, type Session, totals } from '../stats';

let id = 0;
const ses = (date: string, min = 20, extra: Partial<Session> = {}): Session => ({ id: String(++id), date, min, ...extra });
const thu = new Date(2026, 9, 1, 9, 0); // Thursday 1 Oct 2026

describe('currentStreak', () => {
  it('counts back from today', () => {
    expect(currentStreak([ses('2026-09-29'), ses('2026-09-30'), ses('2026-10-01')], thu)).toBe(3);
  });

  it('counts from yesterday when today has no sit', () => {
    expect(currentStreak([ses('2026-09-29'), ses('2026-09-30')], thu)).toBe(2);
  });

  it('is zero when yesterday is missing too', () => {
    expect(currentStreak([ses('2026-09-28')], thu)).toBe(0);
  });

  it('crosses month and year boundaries', () => {
    const jan1 = new Date(2027, 0, 1, 23, 59);
    expect(currentStreak([ses('2026-12-30'), ses('2026-12-31'), ses('2027-01-01')], jan1)).toBe(3);
  });

  it('counts a day once with several sessions', () => {
    expect(currentStreak([ses('2026-10-01'), ses('2026-10-01')], thu)).toBe(1);
  });
});

describe('longestStreak', () => {
  it('finds the longest run across all history', () => {
    const list = [ses('2020-02-27'), ses('2020-02-28'), ses('2020-02-29'), ses('2020-03-01'), ses('2026-09-30'), ses('2026-10-01')];
    expect(longestStreak(list)).toBe(4);
  });

  it('is zero when empty', () => expect(longestStreak([])).toBe(0));
});

describe('totals', () => {
  it('sums, averages and reports the month', () => {
    const t = totals([ses('2026-09-30', 30), ses('2026-10-01', 45), ses('2026-10-01', 200)], thu);
    expect(t).toEqual({ total: 275, totalText: '4h 35m', count: 3, average: 92, monthHours: '4.1' });
  });

  it('handles no sessions', () => {
    expect(totals([], thu)).toEqual({ total: 0, totalText: '0h 0m', count: 0, average: 0, monthHours: '0.0' });
  });
});

describe('heatmap', () => {
  it.each([[0, 0], [1, 1], [10, 1], [11, 2], [20, 2], [21, 3], [40, 3], [41, 4]])('level(%i) = %i', (m, l) =>
    expect(heatLevel(m)).toBe(l));

  it('has 16 Monday-first weeks ending with the current week', () => {
    const weeks = heatmap([ses('2026-10-01', 15), ses('2026-10-01', 10)], thu);
    expect(weeks).toHaveLength(16);
    const last = weeks[15];
    expect(last.days[0].key).toBe('2026-09-28');
    expect(last.days[3]).toMatchObject({ key: '2026-10-01', minutes: 25, level: 3, future: false, label: '1 Oct — 25 min' });
    expect(last.days[4].future).toBe(true);
    expect(last.days[6].key).toBe('2026-10-04');
    expect(weeks[0].days[0].key).toBe('2026-06-15');
  });

  it('labels the column containing the 1st and skips future months', () => {
    const weeks = heatmap([], thu);
    expect(weeks.filter(w => w.month).map(w => w.month)).toEqual(['Jul', 'Aug', 'Sep', 'Oct']);
    expect(weeks[0].days[0].label).toBe('15 Jun — no sit');
  });

  it('keeps consecutive local days across the DST change', () => {
    const nov = new Date(2026, 10, 4, 12);
    const keys = heatmap([], nov).flatMap(w => w.days.map(d => d.key));
    expect(new Set(keys).size).toBe(112);
    expect(keys).toContain('2026-11-01');
  });
});

describe('recentSessions', () => {
  it('sorts by date desc then insertion desc and formats rows', () => {
    const list = [
      ses('2026-09-30', 20, { music: 'Rain' }),
      ses('2026-10-01', 10, { music: 'Silence' }),
      ses('2026-09-30', 15, { manual: true, note: '' }),
      ses('2026-10-01', 25, { music: 'Ocean' }),
      ses('2026-09-29', 30, { manual: true, note: 'Park bench' }),
    ];
    expect(recentSessions(list).map(r => [r.when, r.what, r.min])).toEqual([
      ['Thu 1 Oct', 'Ocean', '25 min'],
      ['Thu 1 Oct', 'Silence', '10 min'],
      ['Wed 30 Sep', 'Added by hand', '15 min'],
      ['Wed 30 Sep', 'Rain', '20 min'],
      ['Tue 29 Sep', 'Park bench', '30 min'],
    ]);
  });

  it('limits to six', () => {
    expect(recentSessions(Array.from({ length: 9 }, () => ses('2026-10-01')))).toHaveLength(6);
  });
});
