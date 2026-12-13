import assert from 'node:assert/strict';
import { test } from 'node:test';
import { eventDateLabel, normalizeOpenAgendaEvent, normalizeParisEvent, plainText, webUrl } from '../src/services/eventData.mjs';

test('city event data preserves publisher credit and selects the next remaining occurrence', () => {
  const event = normalizeParisEvent({
    id: '123',
    title: 'Jazz &amp; Friends',
    address_name: 'Main Hall',
    address_city: 'Paris',
    address_street: '10 rue Exemple',
    address_zipcode: '75001',
    occurrences: '2026-12-12T18:00:00+01:00_2026-12-12T20:00:00+01:00;2026-12-18T19:00:00+01:00_2026-12-18T21:00:00+01:00',
    description: '<p>Free entry.</p><p>Doors at 19h.</p>',
    cover_url: 'https://cdn.paris.fr/cover.jpg',
    cover_credit: 'Event photographer',
    access_link: 'https://example.com/reserve',
    url: 'https://www.paris.fr/evenements/demo-123',
  }, Date.parse('2026-12-13T15:00:00Z'));
  assert.equal(event.title, 'Jazz & Friends');
  assert.equal(eventDateLabel(event.schedule, true), '18 Dec 2026 · 19:00–21:00');
  assert.equal(event.address, '10 rue Exemple, 75001 Paris');
  assert.equal(event.description, 'Free entry.\n\nDoors at 19h.');
  assert.equal(event.imageCredit, 'Event photographer');
  assert.equal(event.actionUrl, 'https://example.com/reserve');
});

test('optional fields and unsafe links never stop rendering', () => {
  const event = normalizeParisEvent({ id: 17, cover_url: 'javascript:alert(1)', access_link: 'mailto:organizer@example.com' });
  assert.equal(event.title, 'Untitled event');
  assert.equal(event.image, null);
  assert.equal(event.actionUrl, null);
  assert.equal(eventDateLabel(event.schedule), 'Date to be confirmed');
  assert.equal(normalizeParisEvent({ id: null }), null);
  assert.equal(plainText('Show&#160;time &ndash; &#x1F3AB;'), 'Show time – 🎫');
  assert.equal(webUrl('https://@'), null);
});

test('multi-day rows without occurrence data show a date range without an invented time', () => {
  const event = normalizeParisEvent({ id: 7, date_start: '2026-12-13T00:00:00Z', date_end: '2026-12-18T23:59:59Z' });
  assert.equal(eventDateLabel(event.schedule, true), '13 Dec 2026 – 18 Dec 2026');
});

test('OpenAgenda normalization keeps translated title, venue and registration URL', () => {
  const event = normalizeOpenAgendaEvent({
    uid: 8123,
    title: { fr: 'Concert', en: 'Winter concert' },
    description: { fr: 'Description' },
    location: { name: 'Théâtre', adminLevel4: 'Paris', timezone: 'Europe/Paris' },
    image: { base: 'https://cdn.openagenda.com/', filename: 'poster.jpg' },
    imageCredits: 'Organizer',
    canonicalUrl: 'https://openagenda.com/culture/events/concert',
    registration: [{ value: 'contact@example.com' }, { value: 'https://example.com/reserve' }],
  });
  assert.equal(event.title, 'Winter concert');
  assert.equal(event.city, 'Paris');
  assert.equal(event.image, 'https://cdn.openagenda.com/poster.jpg');
  assert.equal(event.actionUrl, 'https://example.com/reserve');
});
