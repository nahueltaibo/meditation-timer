import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { color, size } from '@/theme/theme';
import { Txt } from './Txt';

const REPEAT_MS = 150;

function StepButton({ glyph, label, onStep }: { glyph: string; label: string; onStep: () => void }) {
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  // Long-press repeat calls the latest handler, which sees the latest length.
  const step = useRef(onStep);
  useEffect(() => {
    step.current = onStep;
  }, [onStep]);

  const stop = () => {
    if (timer.current) clearInterval(timer.current);
    timer.current = null;
  };
  useEffect(() => stop, []);

  const fire = () => {
    step.current();
    Haptics.selectionAsync().catch(() => {});
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      testID={label.toLowerCase()}
      onPress={fire}
      onLongPress={() => {
        fire();
        timer.current = setInterval(fire, REPEAT_MS);
      }}
      onPressOut={stop}
      style={({ pressed }) => [styles.step, pressed && { backgroundColor: color.bg.hover }]}
    >
      <Txt style={styles.glyph}>{glyph}</Txt>
    </Pressable>
  );
}

export function LengthStepper({ value, onShorter, onLonger }: { value: number; onShorter: () => void; onLonger: () => void }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.value} accessible accessibilityLabel={`${value} minutes`}>
        <Txt variant="numeralXL" testID="length">{value}</Txt>
        <Txt variant="unit" style={styles.unit}>min</Txt>
      </View>
      <View style={styles.row}>
        <StepButton glyph="−" label="Shorter" onStep={onShorter} />
        <StepButton glyph="+" label="Longer" onStep={onLonger} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center' },
  value: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  // Baseline alignment: lift the unit to sit on the numeral's baseline rather than its line box bottom.
  unit: { marginBottom: 14 },
  row: { flexDirection: 'row', gap: 8, marginTop: 10 },
  step: {
    width: size.stepperW, height: size.stepperH, borderRadius: 999, borderWidth: 1, borderColor: color.line.default,
    alignItems: 'center', justifyContent: 'center',
  },
  glyph: { fontSize: 20, lineHeight: 24, fontFamily: 'Outfit_300Light' },
});
