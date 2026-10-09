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

  // The modal lags `open` while it animates. Presenting mid-dismiss gets undone when the dismiss lands,
  // and dismissing a never-presented modal breaks it, so track what the modal is really doing.
  const shown = useRef(false);
  const closing = useRef(false);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
    if (open && !shown.current) {
      shown.current = true;
      ref.current?.present();
    } else if (!open && shown.current && !closing.current) {
      closing.current = true;
      ref.current?.dismiss();
    }
  }, [open]);

  // Only a user dismissal (swipe, backdrop) reports onClose; one the parent asked for already updated its state.
  const handleDismiss = useCallback(() => {
    shown.current = false;
    const requested = closing.current;
    closing.current = false;
    if (!requested) onClose();
    else if (openRef.current) {
      shown.current = true;
      ref.current?.present();
    }
  }, [onClose]);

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
      onDismiss={handleDismiss}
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
