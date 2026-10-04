import { type Config, type Recent, configKey, pickConfig, withKnownMusic } from './config';

export const MAX_RECENTS = 4;

// Drops the last unstarred row until the list fits; if every row is starred, drops the last.
export function trim(list: Recent[]): Recent[] {
  const out = list.slice();
  while (out.length > MAX_RECENTS) {
    const i = out.map(r => r.star).lastIndexOf(false);
    if (i < 0) out.pop();
    else out.splice(i, 1);
  }
  return out;
}

export const findRecent = (list: Recent[], cfg: Config) => list.findIndex(r => configKey(r) === configKey(cfg));

export function begin(list: Recent[], cfg: Config): Recent[] {
  const i = findRecent(list, cfg);
  const star = i >= 0 ? list[i].star : false;
  return trim([{ ...pickConfig(cfg), star }, ...list.filter((_, j) => j !== i)]);
}

export function toggleStar(list: Recent[], cfg: Config): Recent[] {
  const i = findRecent(list, cfg);
  if (i < 0) return trim([{ ...pickConfig(cfg), star: true }, ...list]);
  return list.map((r, j) => (j === i ? { ...r, star: !r.star } : r));
}

export const isStarred = (list: Recent[], cfg: Config) => list[findRecent(list, cfg)]?.star ?? false;

// Removed sounds fall back to the default, which can turn two rows into one; the first wins and keeps any star.
export function withKnownSounds(list: Recent[]): Recent[] {
  const out: Recent[] = [];
  for (const r of list.map(withKnownMusic)) {
    const dup = out.find(o => configKey(o) === configKey(r));
    if (dup) dup.star ||= r.star;
    else out.push({ ...r });
  }
  return out;
}
