import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { color, frame } from '../theme';

export function TopBar({ onBack, title = 'EventScout' }) {
  return (
    <View style={styles.shell}>
      <View style={styles.row}>
        {onBack ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={onBack}
            style={({ pressed }) => [styles.back, pressed && styles.pressed]}
          >
            <Ionicons name="arrow-back" size={23} color={color.ink} />
          </Pressable>
        ) : (
          <View style={styles.mark} accessible={false}>
            <Ionicons name="compass-outline" size={23} color={color.accent} />
          </View>
        )}
        <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  shell: { backgroundColor: color.background, borderBottomColor: color.line, borderBottomWidth: StyleSheet.hairlineWidth },
  row: { ...frame, minHeight: 65, flexDirection: 'row', alignItems: 'center', gap: 11, paddingVertical: 8 },
  mark: { height: 40, width: 40, backgroundColor: color.mint, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  back: { minWidth: 44, minHeight: 44, borderWidth: 1, borderColor: color.line, backgroundColor: color.surface, borderRadius: 13, justifyContent: 'center', alignItems: 'center' },
  pressed: { opacity: 0.63 },
  title: { color: color.ink, fontWeight: '800', fontSize: 18, flexShrink: 1 },
});
