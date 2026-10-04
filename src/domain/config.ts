export const MUSIC = ['Silence', 'Bright halo', 'Sound healing'] as const;
export const BELLS = ['None', 'Bowl', 'Gong', 'Chime'] as const;
export const INTERVALS = ['Off', '5 min', '10 min'] as const;
export const WARMUPS = ['None', '10 s', '30 s'] as const;

export type Music = (typeof MUSIC)[number];
export type Bell = (typeof BELLS)[number];
export type Interval = (typeof INTERVALS)[number];
export type Warmup = (typeof WARMUPS)[number];

export type Config = {
  len: number;
  music: Music;
  start: Bell;
  end: Bell;
  interval: Interval;
  warmup: Warmup;
};

export type Recent = Config & { star: boolean };

export const DEFAULT_CONFIG: Config = {
  len: 20,
  music: 'Bright halo',
  start: 'Bowl',
  end: 'Bowl',
  interval: 'Off',
  warmup: '10 s',
};

export const MUSIC_NOTES: Record<Music, string> = {
  Silence: '',
  'Bright halo': 'soft, luminous',
  'Sound healing': 'bowls and drones',
};

// Saved configs can name a sound that has since been removed; those fall back to the default.
export const withKnownMusic = <T extends Config>(c: T): T =>
  (MUSIC as readonly string[]).includes(c.music) ? c : { ...c, music: DEFAULT_CONFIG.music };

export const WARMUP_SECONDS: Record<Warmup, number> = { None: 0, '10 s': 10, '30 s': 30 };
export const INTERVAL_SECONDS: Record<Interval, number> = { Off: 0, '5 min': 300, '10 min': 600 };

export const configKey = (c: Config) => [c.len, c.music, c.start, c.end, c.interval, c.warmup].join('|');
export const sameConfig = (a: Config, b: Config) => configKey(a) === configKey(b);

export const pickConfig = ({ len, music, start, end, interval, warmup }: Config): Config => ({
  len, music, start, end, interval, warmup,
});

export const soundSummary = (c: Config) => c.music;

export const bellSummary = (c: Config) =>
  (c.start === c.end ? c.start : `${c.start} → ${c.end}`) +
  ' bell' +
  (c.interval !== 'Off' ? ` · every ${c.interval}` : '');

export const settleSummary = (c: Config) => (c.warmup === 'None' ? 'No settle-in' : `${c.warmup} settle-in`);

export const recentMeta = (c: Config) =>
  [c.music, c.start === c.end ? `${c.start} bell` : `${c.start} / ${c.end}`].join(' · ');

export const runFooter = (c: Config) => [`${c.len} min`, c.music, `${c.end} to close`].join(' · ');

export const minutesLogged = (n: number) => `${n} ${n === 1 ? 'minute' : 'minutes'} logged`;

export const streakLine = (n: number) => `${n} ${n === 1 ? 'day' : 'days'} in a row`;
