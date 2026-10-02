import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';

import { PrimaryButton, SecondaryButton } from '@/components/Buttons';
import { Sheet } from '@/components/Sheet';
import { FieldLabel, TextField, fieldStyles } from '@/components/TextField';
import { Txt } from '@/components/Txt';
import { type AddSessionForm, emptyForm, validate } from '@/domain/addSession';
import { parseKey, rowDate, toKey } from '@/domain/dates';
import { useAppStore } from '@/store/useAppStore';
import { color } from '@/theme/theme';

export function AddSessionSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addSession = useAppStore(s => s.addSession);
  const [form, setForm] = useState<AddSessionForm>(() => emptyForm(new Date()));
  const [error, setError] = useState('');
  const [iosPicker, setIosPicker] = useState(false);
  const patch = (p: Partial<AddSessionForm>) => setForm(f => ({ ...f, ...p }));

  const close = () => {
    setError('');
    setIosPicker(false);
    onClose();
  };

  const save = () => {
    const v = validate(form, new Date());
    if (!v.ok) return setError(v.error);
    addSession({ date: v.date, min: v.min, note: v.note, manual: true });
    setForm(emptyForm(new Date()));
    close();
  };

  const pickDate = () => {
    const value = form.date ? parseKey(form.date) : new Date();
    const onPick = (d?: Date) => d && patch({ date: toKey(d) });
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({ value, mode: 'date', maximumDate: new Date(), onChange: (e, d) => e.type === 'set' && onPick(d) });
    } else setIosPicker(x => !x);
  };

  const dateText = form.date ? `${rowDate(parseKey(form.date))} ${parseKey(form.date).getFullYear()}` : '';

  return (
    <Sheet open={open} onClose={close} title="Add a past session" doneLabel={null} gap={14} testID="sheet-add">
      <FieldLabel label="Date">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Date, ${dateText}`}
          testID="field-date"
          onPress={pickDate}
          style={[fieldStyles.input, styles.dateField]}
        >
          <Txt variant="body">{dateText}</Txt>
        </Pressable>
      </FieldLabel>
      {iosPicker && (
        <DateTimePicker
          value={form.date ? parseKey(form.date) : new Date()}
          mode="date"
          display="inline"
          themeVariant="dark"
          accentColor={color.accent.default}
          maximumDate={new Date()}
          onChange={(_, d) => d && patch({ date: toKey(d) })}
        />
      )}
      <TextField label="Minutes" value={form.min} onChangeText={min => patch({ min })} keyboardType="number-pad" testID="field-minutes" />
      <TextField label="Note" value={form.note} onChangeText={note => patch({ note })} placeholder="Optional" testID="field-note" />
      {!!error && <Txt variant="error" accessibilityLiveRegion="polite" testID="form-error">{error}</Txt>}
      <View style={styles.buttons}>
        <SecondaryButton label="Cancel" size="sheet" onPress={close} style={{ flex: 1 }} testID="cancel" />
        <PrimaryButton label="Save" size="sheet" onPress={save} style={{ flex: 1 }} testID="save" />
      </View>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  dateField: { justifyContent: 'center' },
  buttons: { flexDirection: 'row', gap: 10, marginTop: 6 },
});
