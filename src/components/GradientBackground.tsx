import { StyleSheet } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { color, gradient } from '@/theme/theme';

const pct = (v: string) => parseFloat(v) / 100;

// Recreates a CSS ellipse radial gradient: the viewBox is stretched non-uniformly so a circle of
// radius rx*100 lands on rx of the width and ry of the height. Avoids gradientTransform, which web ignores.
export function GradientBackground({ variant }: { variant: 'setup' | 'session' }) {
  const g = gradient[variant];
  const r = pct(g.rx) * 100;
  const vh = r / pct(g.ry);
  return (
    <Svg
      style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]}
      viewBox={`0 0 100 ${vh}`}
      preserveAspectRatio="none"
    >
      <Defs>
        <RadialGradient id={`bg-${variant}`} gradientUnits="userSpaceOnUse" cx={pct(g.cx) * 100} cy={pct(g.cy) * vh} r={r}>
          {g.stops.map(([offset, c]) => <Stop key={offset} offset={offset} stopColor={c} />)}
        </RadialGradient>
      </Defs>
      <Rect width={100} height={vh} fill={color.bg.base} />
      <Rect width={100} height={vh} fill={`url(#bg-${variant})`} />
    </Svg>
  );
}
