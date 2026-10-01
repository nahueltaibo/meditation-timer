import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, RadialGradient, Stop } from 'react-native-svg';

import { color, gradient, size } from '@/theme/theme';
import { Txt } from './Txt';

const S = size.timerRing, R = size.timerRingRadius, C = 2 * Math.PI * R;
const HALO = S - 80;

// Native SVG ignores alpha inside rgba() stop colors, so split it into stopColor + stopOpacity.
function stopProps(c: string) {
  const m = c.match(/rgba?\(([^)]+)\)/);
  if (!m) return { stopColor: c, stopOpacity: 1 };
  const [r, g, b, a = '1'] = m[1].split(',').map(x => x.trim());
  return { stopColor: `rgb(${r},${g},${b})`, stopOpacity: Number(a) };
}

type Props = { text: string; phase: string; progress: number; onPress: () => void; controlsVisible: boolean };

export function TimerRing({ text, phase, progress, onPress, controlsVisible }: Props) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${text} ${phase}`}
      accessibilityHint={controlsVisible ? 'Hides controls' : 'Shows controls'}
      testID="timer-ring"
      style={styles.box}
    >
      <Svg width={HALO} height={HALO} style={styles.halo}>
        <Defs>
          {/* CSS circle radial-gradient defaults to farthest-corner: radius = half the diagonal. */}
          <RadialGradient id="halo" cx={HALO / 2} cy={HALO / 2} r={(HALO / 2) * Math.SQRT2} gradientUnits="userSpaceOnUse">
            {gradient.halo.stops.map(([o, c]) => <Stop key={o} offset={o} {...stopProps(c)} />)}
          </RadialGradient>
        </Defs>
        <Circle cx={HALO / 2} cy={HALO / 2} r={HALO / 2} fill="url(#halo)" />
      </Svg>
      <Svg width={S} height={S} style={StyleSheet.absoluteFill}>
        <G transform={`rotate(-90 ${S / 2} ${S / 2})`}>
          <Circle cx={S / 2} cy={S / 2} r={R} fill="none" stroke={color.line.track} strokeWidth={1.5} />
          {progress > 0 && (
            <Circle
              cx={S / 2} cy={S / 2} r={R} fill="none" stroke={color.accent.default} strokeWidth={2} strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - progress)}
            />
          )}
        </G>
      </Svg>
      <View style={styles.centre}>
        <Txt variant="timer" testID="timer-text">{text}</Txt>
        <Txt variant="phaseCaps" testID="timer-phase">{phase}</Txt>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  box: { width: S, height: S, alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', top: 40, left: 40 },
  centre: { alignItems: 'center', gap: 6 },
});
