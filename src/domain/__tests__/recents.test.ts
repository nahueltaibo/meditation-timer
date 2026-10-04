import { type Config, DEFAULT_CONFIG, type Recent } from '../config';
import { begin, isStarred, toggleStar, trim, withKnownSounds } from '../recents';

const cfg = (len: number, extra: Partial<Config> = {}): Config => ({ ...DEFAULT_CONFIG, len, ...extra });
const rec = (len: number, star = false): Recent => ({ ...cfg(len), star });
const lens = (list: Recent[]) => list.map(r => r.len);

describe('trim', () => {
  it('removes the last unstarred row', () => {
    expect(lens(trim([rec(1), rec(2, true), rec(3), rec(4, true), rec(5, true)]))).toEqual([1, 2, 4, 5]);
  });

  it('drops the last row when all are starred', () => {
    expect(lens(trim([1, 2, 3, 4, 5].map(n => rec(n, true))))).toEqual([1, 2, 3, 4]);
  });
});

describe('begin', () => {
  it('inserts a new config at the top unstarred', () => {
    const out = begin([rec(10), rec(15)], cfg(20));
    expect(lens(out)).toEqual([20, 10, 15]);
    expect(out[0].star).toBe(false);
  });

  it('moves an existing config to the top keeping its star', () => {
    const out = begin([rec(10), rec(15), rec(20, true)], cfg(20));
    expect(lens(out)).toEqual([20, 10, 15]);
    expect(out[0].star).toBe(true);
  });

  it('caps at four', () => {
    expect(lens(begin([rec(1, true), rec(2), rec(3), rec(4)], cfg(5)))).toEqual([5, 1, 2, 3]);
  });
});

describe('toggleStar', () => {
  it('toggles an existing row in place', () => {
    const out = toggleStar([rec(10), rec(20)], cfg(20));
    expect(out[1].star).toBe(true);
    expect(isStarred(out, cfg(20))).toBe(true);
    expect(isStarred(toggleStar(out, cfg(20)), cfg(20))).toBe(false);
  });

  it('inserts the current config starred when missing', () => {
    const out = toggleStar([rec(10), rec(15), rec(20), rec(25)], cfg(30));
    expect(lens(out)).toEqual([30, 10, 15, 20]);
    expect(out[0].star).toBe(true);
  });

  it('does not store extra fields from the source', () => {
    const out = toggleStar([], { ...cfg(5), star: false } as Config);
    expect(Object.keys(out[0]).sort()).toEqual(['end', 'interval', 'len', 'music', 'star', 'start', 'warmup']);
  });
});

describe('withKnownSounds', () => {
  it('moves removed sounds to the default and merges rows that become equal', () => {
    const removed = { ...DEFAULT_CONFIG, music: 'Rain', star: true } as unknown as Recent;
    const list: Recent[] = [{ ...DEFAULT_CONFIG, star: false }, removed, { ...DEFAULT_CONFIG, music: 'Silence', star: false }];
    expect(withKnownSounds(list)).toEqual([
      { ...DEFAULT_CONFIG, star: true },
      { ...DEFAULT_CONFIG, music: 'Silence', star: false },
    ]);
  });
});
