import Ionicons from '@expo/vector-icons/Ionicons';
import { useRef, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { SearchBar } from '../components/SearchBar';
import { TopBar } from '../components/TopBar';
import { eventApi } from '../services/eventApi.mjs';
import { color, frame } from '../theme';

const quickSearches = [
  { label: 'Concerts', query: 'concert', icon: 'musical-notes-outline' },
  { label: 'Exhibitions', query: 'exposition', icon: 'color-palette-outline' },
  { label: 'Workshops', query: 'atelier', icon: 'construct-outline' },
];

export function SearchScreen({ navigation }) {
  const [keyword, setKeyword] = useState('');
  const [city, setCity] = useState('');
  const [validation, setValidation] = useState('');
  const keywordRef = useRef(null);
  const cityRef = useRef(null);
  const { bottom } = useSafeAreaInsets();

  function goToResults(term, browse = false, label = '') {
    const trimmed = term.trim();
    if (!browse && !trimmed) {
      setValidation('Enter an event keyword to search.');
      keywordRef.current?.focus();
      return;
    }
    setValidation('');
    Keyboard.dismiss();
    navigation.push('Results', { keyword: trimmed, city: city.trim(), label });
  }

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right']}>
      <TopBar />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.content, { paddingBottom: Math.max(bottom, 20) + 13 }]}
        >
          <View style={styles.hero}>
            <View style={styles.heroCopy}>
              <Text accessibilityRole="header" style={styles.heroTitle}>Find your next event</Text>
              <Text style={styles.heroText}>Discover concerts, exhibitions and things to do.</Text>
            </View>
            <View style={styles.heroIcon} accessible={false}>
              <Ionicons name="calendar-outline" size={33} color={color.bright} />
            </View>
          </View>
          <View style={styles.form}>
            <Text accessibilityRole="header" style={styles.title}>Search events</Text>
            <SearchBar
              label="Event keyword"
              icon="search-outline"
              value={keyword}
              inputRef={keywordRef}
              error={validation}
              placeholder="Try concert or exhibition"
              maxLength={80}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => keyword.trim() ? cityRef.current?.focus() : goToResults(keyword)}
              onChangeText={value => { setKeyword(value); if (validation) setValidation(''); }}
            />
            <SearchBar
              label="City (optional)"
              icon="location-outline"
              value={city}
              inputRef={cityRef}
              placeholder="Try Paris"
              maxLength={65}
              returnKeyType="search"
              onChangeText={setCity}
              onSubmitEditing={() => goToResults(keyword)}
            />
            <Button icon="search-outline" onPress={() => goToResults(keyword)}>Search events</Button>
          </View>
          <View style={styles.shortcuts}>
            <Text accessibilityRole="header" style={styles.title}>Explore by interest</Text>
            <View style={styles.chips}>
              {quickSearches.map(item => (
                <Pressable
                  key={item.query}
                  accessibilityRole="button"
                  accessibilityLabel={item.label}
                  style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
                  onPress={() => goToResults(item.query, false, item.label)}
                >
                  <Ionicons name={item.icon} size={18} color={color.accent} />
                  <Text style={styles.chipText}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
            <Button variant="secondary" icon="arrow-forward-outline" onPress={() => goToResults('', true)}>Browse upcoming events</Button>
          </View>
          <Text style={styles.source}>{eventApi.source.coverage} · Events from {eventApi.source.name}</Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: color.background },
  content: { ...frame, paddingTop: 18, gap: 19 },
  hero: { backgroundColor: color.dark, borderRadius: 21, padding: 22, flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroCopy: { flex: 1, gap: 8 },
  heroTitle: { color: color.surface, fontSize: 32, lineHeight: 37, fontWeight: '800', letterSpacing: -0.7 },
  heroText: { color: '#C5E4DA', fontSize: 15, lineHeight: 22 },
  heroIcon: { backgroundColor: '#24504D', width: 60, height: 60, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  form: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.line, borderRadius: 20, padding: 16, gap: 13 },
  title: { color: color.ink, fontSize: 19, fontWeight: '800' },
  shortcuts: { gap: 10 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 44, paddingHorizontal: 11, borderRadius: 13, backgroundColor: color.mint },
  pressed: { opacity: 0.7 },
  chipText: { color: color.accent, fontSize: 13, fontWeight: '700' },
  source: { color: color.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
});
