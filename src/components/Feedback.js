import Ionicons from '@expo/vector-icons/Ionicons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button } from './Button';
import { color } from '../theme';

export function Feedback({ title, message, icon = 'search-outline', action, onAction, loading = false }) {
  return (
    <View style={styles.panel} accessibilityLiveRegion="polite">
      <View style={styles.mark}>
        {loading ? <ActivityIndicator color={color.accent} size="small" /> : (
          <Ionicons name={icon} size={23} color={color.accent} />
        )}
      </View>
      <Text accessibilityRole="header" style={styles.title}>{title}</Text>
      {message && <Text style={styles.message}>{message}</Text>}
      {action && <Button variant="secondary" onPress={onAction}>{action}</Button>}
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    alignItems: 'center', backgroundColor: color.surface, borderColor: color.line, borderWidth: 1,
    borderRadius: 20, padding: 24, gap: 11, marginTop: 4,
  },
  mark: { backgroundColor: color.mint, width: 48, height: 48, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  title: { color: color.ink, fontWeight: '800', fontSize: 20, textAlign: 'center' },
  message: { color: color.muted, fontSize: 15, lineHeight: 22, textAlign: 'center', maxWidth: 365 },
});
