import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { EventImage } from './EventImage';
import { eventDateLabel } from '../services/eventData.mjs';
import { color } from '../theme';

export function EventCard({ event, onPress }) {
  const place = [event.venue, event.city].filter(Boolean).join(' · ');
  const date = eventDateLabel(event.schedule);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`View ${event.title}. ${date}${place ? `. ${place}` : ''}`}
      onPress={() => onPress(event.id)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <EventImage uri={event.image} style={styles.image} />
      <View style={styles.copy}>
        <Text numberOfLines={1} style={styles.date}>{date}</Text>
        <Text adjustsFontSizeToFit={false} numberOfLines={2} style={styles.title}>{event.title}</Text>
        {!!place && (
          <View style={styles.placeRow}>
            <Ionicons name="location-outline" color={color.muted} size={15} />
            <Text numberOfLines={1} style={styles.place}>{place}</Text>
          </View>
        )}
      </View>
      <Ionicons name="chevron-forward" size={18} color={color.accent} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row', alignItems: 'center', gap: 13, padding: 11, borderRadius: 17,
    backgroundColor: color.surface, borderWidth: 1, borderColor: color.line,
  },
  pressed: { backgroundColor: '#EBF5EF' },
  image: { width: '25%', minWidth: 63, maxWidth: 117, aspectRatio: 1, borderRadius: 11 },
  copy: { flex: 1, gap: 4 },
  date: { color: color.accent, fontSize: 12, fontWeight: '700' },
  title: { color: color.ink, fontSize: 16, fontWeight: '800', lineHeight: 21 },
  placeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  place: { color: color.muted, fontSize: 13, flexShrink: 1 },
});
