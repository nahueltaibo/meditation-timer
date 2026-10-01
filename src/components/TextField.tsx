import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import type { ComponentProps, ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { color, radius, size, type } from '@/theme/theme';
import { Txt } from './Txt';

type InputProps = ComponentProps<typeof BottomSheetTextInput>;

// Uses the sheet-aware input so the sheet lifts above the keyboard.
export function TextField({ label, ...rest }: { label: string } & InputProps) {
  return (
    <FieldLabel label={label}>
      <BottomSheetTextInput
        accessibilityLabel={label}
        keyboardAppearance="dark"
        placeholderTextColor={color.text.tertiary}
        selectionColor={color.accent.default}
        {...rest}
        style={[fieldStyles.input, type.body, { lineHeight: undefined }]}
      />
    </FieldLabel>
  );
}

export function FieldLabel({ label, children }: { label: string; children: ReactNode }) {
  return (
    <View style={{ gap: 6 }}>
      <Txt variant="caption" style={{ letterSpacing: 0 }}>{label}</Txt>
      {children}
    </View>
  );
}

export const fieldStyles = StyleSheet.create({
  input: {
    height: size.input, borderRadius: radius.input, borderWidth: 1, borderColor: color.line.default,
    backgroundColor: color.bg.base, paddingHorizontal: 14, color: color.text.primary,
  },
});
