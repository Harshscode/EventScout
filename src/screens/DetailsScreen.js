import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useState } from 'react';
import { Linking, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { EventImage } from '../components/EventImage';
import { Feedback } from '../components/Feedback';
import { TopBar } from '../components/TopBar';
import { useApiData } from '../hooks/useApiData';
import { eventApi } from '../services/eventApi.mjs';
import { eventDateLabel } from '../services/eventData.mjs';
import { color, frame } from '../theme';

function DetailRow({ icon, label, value, note }) {
  return (
    <View style={styles.fact}>
      <View style={styles.factIcon}>
        <Ionicons name={icon} size={20} color={color.accent} />
      </View>
      <View style={styles.factCopy}>
        <Text style={styles.factLabel}>{label}</Text>
        <Text style={styles.factValue}>{value}</Text>
        {!!note && <Text style={styles.note}>{note}</Text>}
      </View>
    </View>
  );
}

export function DetailsScreen({ navigation, route }) {
  const { id } = route.params ?? {};
  const request = useCallback(signal => eventApi.getEvent(id, signal), [id]);
  const { data: event, loading, error, retry } = useApiData(request);
  const [linkError, setLinkError] = useState(false);
  const { bottom } = useSafeAreaInsets();

  const openLink = async url => {
    try {
      setLinkError(false);
      await Linking.openURL(url);
    } catch {
      setLinkError(true);
    }
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <TopBar title="Event details" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: Math.max(bottom, 20) + 13 }]}>
        {loading && <Feedback title="Loading event" message="Getting the full listing." loading />}
        {!!error && <Feedback title="Event couldn’t load" message={error} icon="alert-circle-outline" action="Try again" onAction={retry} />}
        {!!event && (
          <>
            <EventImage uri={event.image} style={styles.image} size={44} />
            {!!event.imageCredit && !!event.image && <Text style={styles.credit}>Image credit: {event.imageCredit}</Text>}
            <View style={styles.intro}>
              {!!event.category && <Text style={styles.category}>{event.category}</Text>}
              <Text accessibilityRole="header" style={styles.title}>{event.title}</Text>
              {!!event.summary && <Text style={styles.summary}>{event.summary}</Text>}
            </View>
            <View style={styles.facts}>
              <DetailRow
                icon="calendar-outline"
                label="Date and time"
                value={eventDateLabel(event.schedule, true)}
                note={event.schedule.start?.time ? 'Local event time' : ''}
              />
              <View style={styles.rule} />
              <DetailRow
                icon="location-outline"
                label="Venue"
                value={event.venue || event.city || 'Location to be confirmed'}
                note={event.address}
              />
              {!!event.conditions && (
                <>
                  <View style={styles.rule} />
                  <DetailRow icon="ticket-outline" label="Admission" value={event.conditions} />
                </>
              )}
            </View>
            {!!event.description && event.description !== event.summary && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">About this event</Text>
                <Text selectable style={styles.description}>{event.description}</Text>
              </View>
            )}
            {!!event.scheduleNote && (
              <View style={styles.section}>
                <Text style={styles.sectionTitle} accessibilityRole="header">Schedule notes</Text>
                <Text selectable style={styles.description}>{event.scheduleNote}</Text>
              </View>
            )}
            {(!!event.actionUrl || !!event.eventUrl) && (
              <View style={styles.links}>
                {!!event.actionUrl && (
                  <Button icon="open-outline" onPress={() => openLink(event.actionUrl)}>Open event website</Button>
                )}
                {!!event.eventUrl && event.eventUrl !== event.actionUrl && (
                  <Button variant={event.actionUrl ? 'secondary' : 'primary'} icon="open-outline" onPress={() => openLink(event.eventUrl)}>
                    View original listing
                  </Button>
                )}
                {linkError && <Text style={styles.linkError} accessibilityLiveRegion="polite">Couldn’t open the website on this device.</Text>}
              </View>
            )}
            <Text style={styles.source}>Event data from {event.sourceName}</Text>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  content: { ...frame, paddingTop: 16 },
  image: { width: '100%', aspectRatio: 1.85, maxHeight: 340, borderRadius: 19 },
  credit: { marginTop: 6, color: color.muted, fontSize: 11, textAlign: 'right' },
  intro: { marginTop: 20, marginBottom: 18, gap: 8 },
  category: { color: color.accent, fontWeight: '800', fontSize: 13 },
  title: { color: color.ink, fontWeight: '800', fontSize: 30, lineHeight: 35, letterSpacing: -0.55 },
  summary: { color: color.muted, fontSize: 16, lineHeight: 24 },
  facts: { borderWidth: 1, borderColor: color.line, padding: 15, borderRadius: 17, backgroundColor: color.surface },
  fact: { flexDirection: 'row', alignItems: 'flex-start', gap: 11 },
  factIcon: { backgroundColor: color.mint, width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  factCopy: { flex: 1, gap: 3 },
  factLabel: { color: color.muted, fontSize: 12, fontWeight: '700' },
  factValue: { color: color.ink, fontSize: 15, lineHeight: 20, fontWeight: '700' },
  note: { color: color.muted, fontSize: 13, lineHeight: 18 },
  rule: { height: StyleSheet.hairlineWidth, backgroundColor: color.line, marginVertical: 13 },
  section: { marginTop: 22, gap: 8 },
  sectionTitle: { color: color.ink, fontSize: 19, fontWeight: '800' },
  description: { color: color.muted, fontSize: 15, lineHeight: 23 },
  links: { marginTop: 22, gap: 9 },
  linkError: { color: color.warning, fontSize: 14 },
  source: { marginTop: 15, color: color.muted, fontSize: 12, textAlign: 'center' },
});
