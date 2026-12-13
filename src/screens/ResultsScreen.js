import Ionicons from '@expo/vector-icons/Ionicons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { EventCard } from '../components/EventCard';
import { Feedback } from '../components/Feedback';
import { TopBar } from '../components/TopBar';
import { useApiData } from '../hooks/useApiData';
import { describeRequestError, eventApi } from '../services/eventApi.mjs';
import { color, frame } from '../theme';

function Separator() {
  return <View style={styles.separator} />;
}

export function ResultsScreen({ navigation, route }) {
  const { keyword = '', city = '', label = '' } = route.params ?? {};
  const firstPage = useCallback(signal => eventApi.searchEvents({ keyword, city }, null, signal), [keyword, city]);
  const { data, loading, error, retry } = useApiData(firstPage);
  const [additional, setAdditional] = useState(null);
  const [moreError, setMoreError] = useState('');
  const [loadingMore, setLoadingMore] = useState(false);
  const moreRequest = useRef(null);
  const { bottom } = useSafeAreaInsets();
  const current = additional?.initial === data ? additional.page : data;
  const events = current?.events ?? [];

  // A results route owns its paging requests. Abort them if that route leaves the stack.
  useEffect(() => () => {
    moreRequest.current?.abort();
    moreRequest.current = null;
  }, [firstPage]);

  const openDetails = useCallback(id => navigation.push('Details', { id }), [navigation]);
  const renderEvent = useCallback(({ item }) => <EventCard event={item} onPress={openDetails} />, [openDetails]);

  async function loadMore() {
    if (current?.next == null || moreRequest.current) return;
    const controller = new AbortController();
    moreRequest.current = controller;
    setMoreError('');
    setLoadingMore(true);
    try {
      const page = await eventApi.searchEvents({ keyword, city }, current.next, controller.signal);
      if (controller.signal.aborted) return;
      const unique = new Map(current.events.map(event => [event.id, event]));
      for (const event of page.events) unique.set(event.id, event);
      setAdditional({ initial: data, page: { ...page, events: [...unique.values()] } });
    } catch (requestError) {
      if (!controller.signal.aborted) setMoreError(describeRequestError(requestError));
    } finally {
      if (moreRequest.current === controller) {
        moreRequest.current = null;
        setLoadingMore(false);
      }
    }
  }

  const heading = label || (keyword ? `Results for “${keyword}”` : 'Upcoming events');
  const count = current?.total == null ? `${events.length} loaded` : `${current.total} ${current.total === 1 ? 'match' : 'matches'}`;

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <TopBar title="Event listings" onBack={() => navigation.goBack()} />
      <FlatList
        style={styles.list}
        contentContainerStyle={[styles.content, { paddingBottom: Math.max(bottom, 20) + 10 }]}
        data={events}
        keyExtractor={item => item.id}
        renderItem={renderEvent}
        ItemSeparatorComponent={Separator}
        initialNumToRender={8}
        ListHeaderComponent={(
          <View style={styles.headingBlock}>
            <Text accessibilityRole="header" style={styles.heading}>{heading}</Text>
            <View style={styles.metadata}>
              <Ionicons name="location-outline" color={color.accent} size={17} />
              <Text style={styles.meta}>{city || eventApi.source.coverage}</Text>
              {!!current && <Text style={styles.meta} accessibilityLiveRegion="polite">· {count}</Text>}
            </View>
          </View>
        )}
        ListEmptyComponent={
          loading ? <Feedback title="Finding events" message="Fetching the latest listings." loading /> :
            error ? <Feedback title="Events couldn’t load" message={error} icon="cloud-offline-outline" action="Try again" onAction={retry} /> :
              <Feedback title="No events found" message="Try another keyword or clear the city to broaden your search." action="Edit search" onAction={() => navigation.goBack()} />
        }
        ListFooterComponent={current?.next != null ? (
          <View style={styles.footer}>
            {!!moreError && <Text accessibilityLiveRegion="polite" style={styles.moreError}>{moreError}</Text>}
            <Button variant="secondary" icon="add-outline" disabled={loadingMore} onPress={loadMore}>
              {loadingMore ? 'Loading more…' : moreError ? 'Retry loading more' : 'Load more events'}
            </Button>
          </View>
        ) : null}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  list: { flex: 1 },
  content: { ...frame, paddingTop: 18 },
  headingBlock: { gap: 8, marginBottom: 17 },
  heading: { color: color.ink, fontSize: 29, lineHeight: 34, fontWeight: '800', letterSpacing: -0.55 },
  metadata: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 6 },
  meta: { color: color.muted, fontSize: 14 },
  separator: { height: 10 },
  footer: { marginTop: 14, gap: 9 },
  moreError: { color: color.warning, fontSize: 14 },
});
