import {
  BottomSheetBackdrop, type BottomSheetBackdropProps, BottomSheetModal, BottomSheetView, useBottomSheetTimingConfigs,
} from '@gorhom/bottom-sheet';
import { type ReactNode, useCallback, useEffect, useRef } from 'react';
import { BackHandler, StyleSheet } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { color, motion, radius, size } from '@/theme/theme';
import { PrimaryButton } from './Buttons';
import { Txt } from './Txt';

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  titleGap?: number;
  // Omit to render a custom footer inside children (Add session).
  doneLabel?: string | null;
  gap?: number;
  children: ReactNode;
  testID?: string;
};

const [x1, y1, x2, y2] = motion.sheetIn.bezier;

export function Sheet({ open, onClose, title, titleGap = 8, doneLabel = 'Done', gap = 0, children, testID }: Props) {
  const ref = useRef<BottomSheetModal>(null);
  const insets = useSafeAreaInsets();
  const animationConfigs = useBottomSheetTimingConfigs({
    duration: motion.sheetIn.duration,
    easing: Easing.bezier(x1, y1, x2, y2),
  });

  // Dismissing a never-presented modal leaves it unable to present later.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) ref.current?.present();
    else if (wasOpen.current) ref.current?.dismiss();
    wasOpen.current = open;
  }, [open]);

  // Android back closes the sheet instead of navigating the screen underneath it.
  useEffect(() => {
    if (!open) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      onClose();
      return true;
    });
    return () => sub.remove();
  }, [open, onClose]);

  const backdrop = useCallback(
    (p: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...p}
        appearsOnIndex={0}
        disappearsOnIndex={-1}
        opacity={1}
        pressBehavior="close"
        style={[p.style, { backgroundColor: color.scrim }]}
      />
    ),
    [],
  );

  return (
    <BottomSheetModal
      ref={ref}
      onDismiss={onClose}
      backdropComponent={backdrop}
      animationConfigs={animationConfigs}
      backgroundStyle={styles.bg}
      handleStyle={styles.handle}
      handleIndicatorStyle={styles.grabber}
      keyboardBehavior="interactive"
      keyboardBlurBehavior="restore"
      accessibilityLabel={title}
    >
      <BottomSheetView style={[styles.body, { paddingBottom: 40 + insets.bottom, gap }]} testID={testID}>
        <Txt variant="sheetTitle" accessibilityRole="header" style={{ marginBottom: gap ? 0 : titleGap }}>{title}</Txt>
        {children}
        {doneLabel && <PrimaryButton label={doneLabel} size="sheet" onPress={onClose} style={styles.done} testID="sheet-done" />}
      </BottomSheetView>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  bg: { backgroundColor: color.bg.raised, borderTopLeftRadius: radius.sheet, borderTopRightRadius: radius.sheet },
  handle: { paddingTop: 12, paddingBottom: 18 },
  grabber: { width: size.grabberW, height: size.grabberH, borderRadius: radius.grabber, backgroundColor: color.line.grabber },
  body: { paddingHorizontal: 24 },
  done: { marginTop: 14 },
});
