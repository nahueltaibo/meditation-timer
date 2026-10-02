// Meditate · Dusk — React Native / Expo theme
// Fonts: npx expo install @expo-google-fonts/outfit expo-font
// Load Outfit_200ExtraLight, Outfit_300Light, Outfit_400Regular, Outfit_500Medium.
import type { TextStyle } from 'react-native';

export const color = {
  bg: { base: '#14161F', raised: '#1B1E29', hover: '#1F2330', glowSetup: '#1C1F2B', glowSession: '#262434' },
  line: { default: '#2C3040', subtle: '#1F2330', sheet: '#262A38', track: '#252936', grabber: '#2F3345', dot: '#3A3F52' },
  text: { primary: '#ECE6DA', secondary: '#8D8A84', tertiary: '#6B6A72', onAccent: '#14161F' },
  accent: { default: '#E6B477', hover: '#EDC08A', pressed: '#D6A267', halo: 'rgba(230,180,119,0.14)', glow: 'rgba(230,180,119,0.18)' },
  danger: '#E88F7A',
  scrim: 'rgba(5,6,10,0.6)',
  heat: ['#232734', '#3F3A36', '#6E5840', '#AE824F', '#E6B477'] as const,
} as const;

export const font = {
  thin: 'Outfit_200ExtraLight',
  light: 'Outfit_300Light',
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
} as const;

// RN letterSpacing is px: em × size.
const t = (fontFamily: string, fontSize: number, lh = 1.4, em = 0, extra: TextStyle = {}): TextStyle => ({
  fontFamily, fontSize, lineHeight: Math.round(fontSize * lh), letterSpacing: +(em * fontSize).toFixed(2), color: color.text.primary, ...extra,
});
const tab: TextStyle = { fontVariant: ['tabular-nums'] };

export const type = {
  numeralXL: t(font.thin, 150, 0.95, -0.04, tab),
  numeralL: t(font.thin, 96, 0.95, -0.04, { color: color.accent.default }),
  timer: t(font.thin, 68, 1, -0.02, tab),
  display: t(font.thin, 48, 1.1),
  title: t(font.light, 26, 1.2),
  sheetTitle: t(font.light, 24, 1.2),
  stat: t(font.light, 24, 1.2),
  unit: t(font.light, 18, 1.2, 0, { color: color.text.secondary }),
  buttonL: t(font.medium, 17, 1.2, 0, { color: color.text.onAccent }),
  button: t(font.medium, 16, 1.2, 0, { color: color.text.onAccent }),
  buttonSecondary: t(font.regular, 16, 1.2),
  body: t(font.regular, 16),
  bodyM: t(font.regular, 15),
  bodyS: t(font.light, 14, 1.4, 0, { color: color.text.secondary }),
  chip: t(font.light, 14),
  caption: t(font.regular, 13, 1.4, 0.06, { color: color.text.secondary }),
  phaseCaps: t(font.regular, 13, 1.4, 0.14, { color: color.text.secondary, textTransform: 'uppercase' }),
  labelCaps: t(font.regular, 12, 1.4, 0.12, { color: color.text.tertiary, textTransform: 'uppercase' }),
  statLabel: t(font.regular, 12, 1.4, 0.04, { color: color.text.tertiary }),
  micro: t(font.regular, 11, 1.3, 0, { color: color.text.tertiary }),
  error: t(font.regular, 13, 1.4, 0, { color: color.danger }),
} as const;

export const space = { 1: 4, 2: 6, 3: 8, 4: 10, 5: 12, 6: 14, 7: 16, 8: 18, 9: 24, 10: 30, 11: 34, 12: 40 } as const;
export const radius = { pill: 999, sheet: 28, segmentTrack: 24, segment: 20, input: 16, grabber: 3 } as const;

export const size = {
  buttonBegin: 58, buttonLarge: 56, buttonSheet: 54, iconButton: 58,
  stepperW: 52, stepperH: 44, chip: 38, segment: 40, input: 50,
  rowRecent: 44, rowSession: 50, rowOption: 56, tabBar: 84,
  timerRing: 300, timerRingRadius: 140, heatDot: 16, heatGap: 5,
  grabberW: 40, grabberH: 5, screenPadX: 24,
} as const;

export const shadow = {
  begin: { shadowColor: '#E6B477', shadowOpacity: 0.18, shadowRadius: 15, shadowOffset: { width: 0, height: 8 }, elevation: 0 },
} as const;

// Use react-native-reanimated: Easing.bezier(...)
export const motion = {
  tick: { duration: 200 },
  sheetIn: { duration: 320, bezier: [0.2, 0.8, 0.2, 1] },
  sheetOut: { duration: 240, bezier: [0.4, 0, 1, 1] },
  fade: { duration: 200 },
  screen: { duration: 400 },
} as const;

// Radial gradients: use react-native-svg <RadialGradient> (expo-linear-gradient is linear only).
export const gradient = {
  setup: { cx: '50%', cy: '30%', rx: '120%', ry: '60%', stops: [[0, '#1C1F2B'], [0.7, '#14161F']] },
  session: { cx: '50%', cy: '45%', rx: '70%', ry: '45%', stops: [[0, '#262434'], [0.75, '#14161F']] },
  halo: { stops: [[0, 'rgba(230,180,119,0.14)'], [0.7, 'rgba(230,180,119,0)']] },
} as const;

export const theme = { color, font, type, space, radius, size, shadow, motion, gradient };
export type Theme = typeof theme;
