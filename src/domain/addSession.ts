import { type DateKey, isValidKey, parseKey, startOfDay, toKey } from './dates';

export type AddSessionForm = { date: DateKey; min: string; note: string };

export const DATE_ERROR = 'Choose a date on or before today.';
export const MINUTES_ERROR = 'Enter a length between 1 and 600 minutes.';

export const emptyForm = (now: Date): AddSessionForm => ({ date: toKey(now), min: '20', note: '' });

export type Validated = { ok: true; date: DateKey; min: number; note: string } | { ok: false; error: string };

export function validate(form: AddSessionForm, now: Date): Validated {
  if (!form.date || !isValidKey(form.date) || parseKey(form.date) > startOfDay(now)) return { ok: false, error: DATE_ERROR };
  const raw = form.min.trim();
  const min = Number(raw);
  if (!/^\d+$/.test(raw) || min < 1 || min > 600) return { ok: false, error: MINUTES_ERROR };
  return { ok: true, date: form.date, min, note: form.note.trim() };
}
