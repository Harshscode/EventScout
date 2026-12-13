import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { color } from '../theme';

export function SearchBar({ label, icon, inputRef, error, ...props }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.group}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputFrame, focused && styles.focus, error && styles.invalid]}>
        <Ionicons name={icon} size={19} color={color.muted} />
        <TextInput
          {...props}
          ref={inputRef}
          accessibilityLabel={label}
          placeholderTextColor={color.muted}
          style={styles.input}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        />
      </View>
      {!!error && <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  label: { color: color.ink, fontSize: 14, fontWeight: '700' },
  inputFrame: {
    flexDirection: 'row', gap: 10, alignItems: 'center', borderRadius: 12,
    paddingHorizontal: 12, borderWidth: 1, borderColor: color.line, backgroundColor: color.background,
  },
  input: { minHeight: 49, flex: 1, color: color.ink, fontSize: 16, paddingVertical: 11 },
  focus: { borderColor: color.accent, backgroundColor: color.surface },
  invalid: { borderColor: color.warning, backgroundColor: color.warningBg },
  error: { color: color.warning, fontSize: 13 },
});
