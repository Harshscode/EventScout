const ISO_DATE = /^\d{4}-\d{2}-\d{2}/u;
const ISO_SLOT = /\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})/gu;

export function plainText(value) {
  if (typeof value !== 'string') return '';
  const entities = { amp: '&', apos: "'", gt: '>', lt: '<', nbsp: ' ', quot: '"', rsquo: '’', lsquo: '‘', ndash: '–', mdash: '—' };
  return value
    .replace(/<\/?(?:p|br|div|li|ul|ol|h[1-6])\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, name) => {
      if (name[0] !== '#') return entities[name.toLowerCase()] ?? match;
      const hex = name[1]?.toLowerCase() === 'x';
      const point = Number.parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10);
      return point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : match;
    })
    .replace(/[^\S\n]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function localized(value) {
  if (!value || typeof value !== 'object') return plainText(value);
  return [value.en, value.fr, ...Object.values(value)].map(plainText).find(Boolean) ?? '';
}

export function webUrl(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value.trim())) return null;
  const url = value.trim();
  try {
    const parsed = new URL(url);
    return parsed.hostname && !parsed.username && !parsed.password ? url : null;
  } catch {
    return null;
  }
}

function remoteId(value) {
  const id = String(value ?? '');
  return /^\d{1,24}$/.test(id) ? id : null;
}

function localParts(iso) {
  if (typeof iso !== 'string' || !ISO_DATE.test(iso)) return null;
  return { date: iso.slice(0, 10), time: iso.slice(11, 16) || null };
}

function nextSlot(slots, now) {
  return slots
    .filter(slot => Number.isFinite(Date.parse(slot.start)) && Date.parse(slot.end ?? slot.start) >= now)
    .sort((left, right) => Date.parse(left.start) - Date.parse(right.start))[0];
}

function parisSchedule(row, now) {
  const timestamps = typeof row.occurrences === 'string' ? row.occurrences.match(ISO_SLOT) ?? [] : [];
  const slots = [];
  for (let index = 0; index + 1 < timestamps.length; index += 2) {
    slots.push({ start: timestamps[index], end: timestamps[index + 1] });
  }
  const slot = nextSlot(slots, now);
  if (slot) return { start: localParts(slot.start), end: localParts(slot.end), timeZone: 'Europe/Paris' };
  const start = localParts(row.date_start);
  const end = localParts(row.date_end);
  if (start && end && start.date !== end.date) {
    return { start: { ...start, time: null }, end: { ...end, time: null }, timeZone: 'Europe/Paris' };
  }
  return { start, end, timeZone: 'Europe/Paris' };
}

function openAgendaImage(image) {
  if (typeof image === 'string') return webUrl(image);
  const base = webUrl(image?.base);
  return base && image.filename
    ? webUrl(`${base.replace(/\/$/, '')}/${encodeURIComponent(image.filename)}`)
    : null;
}

export function normalizeParisEvent(row, now = Date.now()) {
  const id = remoteId(row?.id);
  if (!id) return null;
  const eventUrl = webUrl(row.url);
  const actionUrl = webUrl(row.access_link);
  return {
    id,
    title: plainText(row.title) || 'Untitled event',
    summary: plainText(row.lead_text),
    description: plainText(row.description) || plainText(row.lead_text),
    schedule: parisSchedule(row, now),
    scheduleNote: plainText(row.date_description),
    venue: plainText(row.address_name),
    city: plainText(row.address_city),
    address: [plainText(row.address_street), [plainText(row.address_zipcode), plainText(row.address_city)].filter(Boolean).join(' ')].filter(Boolean).join(', '),
    category: plainText(row.qfap_tags).split(';')[0],
    conditions: plainText(row.price_detail) || ({ gratuit: 'Free admission', payant: 'Paid admission' }[row.price_type] ?? ''),
    image: webUrl(row.cover_url),
    imageCredit: plainText(row.cover_credit),
    eventUrl,
    actionUrl: actionUrl === eventUrl ? null : actionUrl,
    sourceName: 'City of Paris',
  };
}

export function normalizeOpenAgendaEvent(row, now = Date.now()) {
  const id = remoteId(row?.uid);
  if (!id) return null;
  const location = row.location ?? {};
  const city = plainText(location.adminLevel4) || plainText(location.city);
  const slots = Array.isArray(row.timings) ? row.timings.filter(Boolean) : [];
  const slot = nextSlot(slots, now);
  const registration = Array.isArray(row.registration) ? row.registration : [];
  const origin = row.originAgenda ?? row.origin ?? {};
  const originSlug = typeof origin.slug === 'string' ? origin.slug.trim() : '';
  const eventSlug = typeof row.slug === 'string' ? row.slug.trim() : '';
  const originPage = originSlug && eventSlug
    ? `https://openagenda.com/${encodeURIComponent(originSlug)}/events/${encodeURIComponent(eventSlug)}`
    : null;
  return {
    id,
    title: localized(row.title) || 'Untitled event',
    summary: localized(row.description),
    description: localized(row.longDescription) || localized(row.description),
    schedule: {
      start: localParts(slot?.start ?? row.nextTiming?.start ?? row.firstTiming?.start ?? row.firstTiming?.begin),
      end: localParts(slot?.end ?? row.nextTiming?.end ?? row.firstTiming?.end),
      timeZone: plainText(location.timezone),
    },
    scheduleNote: localized(row.range),
    venue: plainText(location.name),
    city,
    address: [plainText(location.address), [plainText(location.postalCode), city].filter(Boolean).join(' ')].filter(Boolean).join(', '),
    category: [row.keywords?.en, row.keywords?.fr, row.keywords].find(Array.isArray)?.map(plainText).find(Boolean) ?? '',
    conditions: localized(row.conditions),
    image: openAgendaImage(row.image),
    imageCredit: localized(row.imageCredits),
    eventUrl: webUrl(row.canonicalUrl) || webUrl(row.url) || originPage,
    actionUrl: registration.map(item => webUrl(item?.value)).find(Boolean) || webUrl(row.onlineAccessLink),
    sourceName: 'OpenAgenda',
  };
}

export function eventDateLabel(schedule, withTime = false) {
  if (!schedule?.start?.date) return 'Date to be confirmed';
  const { start, end } = schedule;
  const dateFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
  const readableDate = date => dateFormat.format(new Date(`${date}T12:00:00Z`));
  const startDate = new Date(`${start.date}T12:00:00Z`);
  if (!Number.isFinite(startDate.getTime())) return 'Date to be confirmed';
  const startText = readableDate(start.date);
  const hasEnd = end?.date && Number.isFinite(Date.parse(`${end.date}T12:00:00Z`));
  if (hasEnd && start.date !== end.date) return `${startText} – ${readableDate(end.date)}`;
  return withTime && start.time
    ? `${startText} · ${start.time}${end?.time && end.time !== start.time ? `–${end.time}` : ''}`
    : startText;
}
