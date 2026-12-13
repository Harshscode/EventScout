import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text } from 'react-native';
import { color } from '../theme';

export function Button({ children, onPress, icon, variant = 'primary', disabled = false, style }) {
  const primary = variant === 'primary';
  const foreground = primary ? color.surface : color.accent;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={children}
      accessibilityState={{ disabled }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.base, primary ? styles.primary : styles.secondary, style,
        pressed && styles.pressed, disabled && styles.disabled,
      ]}
    >
      {icon && <Ionicons name={icon} size={19} color={foreground} />}
      <Text style={[styles.label, { color: foreground }]}>{children}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderWidth: 1,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 9,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  primary: { borderColor: color.accent, backgroundColor: color.accent },
  secondary: { borderColor: color.line, backgroundColor: color.surface },
  pressed: { opacity: 0.76 },
  disabled: { opacity: 0.6 },
  label: { fontSize: 15, fontWeight: '700', flexShrink: 1, textAlign: 'center' },
});
