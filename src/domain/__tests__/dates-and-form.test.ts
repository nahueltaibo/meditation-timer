import { DATE_ERROR, MINUTES_ERROR, emptyForm, validate } from '../addSession';
import { addDays, dateline, greeting, isValidKey, parseKey, rowDate, toKey } from '../dates';

const now = new Date(2026, 9, 1, 20, 15);

describe('dates', () => {
  it('round-trips local keys', () => {
    expect(toKey(now)).toBe('2026-10-01');
    expect(toKey(parseKey('2026-02-28'))).toBe('2026-02-28');
    expect(toKey(addDays(parseKey('2026-02-28'), 1))).toBe('2026-03-01');
  });

  it('rejects impossible keys', () => {
    expect(isValidKey('2026-02-30')).toBe(false);
    expect(isValidKey('2026-2-3')).toBe(false);
    expect(isValidKey('2026-02-03')).toBe(true);
  });

  it('formats copy', () => {
    expect(dateline(now)).toBe('Thursday, 1 October');
    expect(rowDate(now)).toBe('Thu 1 Oct');
  });

  it.each([[0, 'Good morning'], [11, 'Good morning'], [12, 'Good afternoon'], [17, 'Good afternoon'], [18, 'Good evening']])(
    'greets at %i:00', (h, out) => expect(greeting(new Date(2026, 9, 1, h))).toBe(out));
});

describe('add session validation', () => {
  const form = emptyForm(now);

  it('defaults to today, 20, empty note', () => expect(form).toEqual({ date: '2026-10-01', min: '20', note: '' }));

  it('accepts today and the past', () => {
    expect(validate({ ...form, note: ' calm ' }, now)).toEqual({ ok: true, date: '2026-10-01', min: 20, note: 'calm' });
    expect(validate({ ...form, date: '2020-01-01' }, now).ok).toBe(true);
  });

  it.each(['', '2026-10-02', 'nonsense'])('rejects date %p', date =>
    expect(validate({ ...form, date }, now)).toEqual({ ok: false, error: DATE_ERROR }));

  it.each(['0', '601', '', '2.5', '-3', 'abc'])('rejects minutes %p', min =>
    expect(validate({ ...form, min }, now)).toEqual({ ok: false, error: MINUTES_ERROR }));

  it.each([['1', 1], ['600', 600]])('accepts minutes %p', (min, n) =>
    expect(validate({ ...form, min }, now)).toMatchObject({ ok: true, min: n }));

  it('checks the date before minutes', () =>
    expect(validate({ date: '', min: '0', note: '' }, now)).toEqual({ ok: false, error: DATE_ERROR }));
});
