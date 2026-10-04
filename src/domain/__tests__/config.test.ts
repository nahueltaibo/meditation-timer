import {
  DEFAULT_CONFIG, bellSummary, configKey, minutesLogged, recentMeta, runFooter, settleSummary, streakLine,
} from '../config';
import { decrement, increment } from '../stepper';

describe('stepper', () => {
  it.each([
    [1, 1], [2, 1], [10, 9], [11, 6], [15, 10], [20, 15], [180, 175],
  ])('decrement(%i) = %i', (len, out) => expect(decrement(len)).toBe(out));

  it.each([
    [1, 2], [9, 10], [10, 15], [20, 25], [175, 180], [180, 180],
  ])('increment(%i) = %i', (len, out) => expect(increment(len)).toBe(out));
});

describe('copy', () => {
  it('summarises bells', () => {
    expect(bellSummary(DEFAULT_CONFIG)).toBe('Bowl bell');
    expect(bellSummary({ ...DEFAULT_CONFIG, end: 'Gong', interval: '5 min' })).toBe('Bowl → Gong bell · every 5 min');
  });

  it('summarises settle-in', () => {
    expect(settleSummary(DEFAULT_CONFIG)).toBe('10 s settle-in');
    expect(settleSummary({ ...DEFAULT_CONFIG, warmup: 'None' })).toBe('No settle-in');
  });

  it('formats recent meta', () => {
    expect(recentMeta(DEFAULT_CONFIG)).toBe('Bright halo · Bowl bell');
    expect(recentMeta({ ...DEFAULT_CONFIG, music: 'Silence', start: 'Gong' })).toBe('Silence · Gong / Bowl');
  });

  it('formats run footer', () => expect(runFooter(DEFAULT_CONFIG)).toBe('20 min · Bright halo · Bowl to close'));

  it('pluralises', () => {
    expect(minutesLogged(1)).toBe('1 minute logged');
    expect(minutesLogged(20)).toBe('20 minutes logged');
    expect(streakLine(1)).toBe('1 day in a row');
    expect(streakLine(12)).toBe('12 days in a row');
  });

  it('keys on all six fields', () => {
    const fields = ['len', 'music', 'start', 'end', 'interval', 'warmup'] as const;
    const alt = { len: 21, music: 'Silence', start: 'Gong', end: 'Chime', interval: '5 min', warmup: '30 s' } as const;
    for (const f of fields) expect(configKey({ ...DEFAULT_CONFIG, [f]: alt[f] })).not.toBe(configKey(DEFAULT_CONFIG));
  });
});
