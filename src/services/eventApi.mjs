import { create, isAxiosError } from 'axios';
import { normalizeOpenAgendaEvent, normalizeParisEvent } from './eventData.mjs';

const PARIS_RECORDS = 'https://opendata.paris.fr/api/explore/v2.1/catalog/datasets/que-faire-a-paris-/records';
const OPEN_AGENDA = 'https://api.openagenda.com/v2';
const PAGE_SIZE = 15;

export function parisSearchParams({ keyword = '', city = '' }, offset = 0) {
  const clauses = ['date_end >= now()'];
  // Encode user text as a quoted ODSQL string. Axios encodes the resulting URL.
  if (keyword) clauses.push(`search(*, ${JSON.stringify(keyword)})`);
  if (city) clauses.push(`lower(address_city) = ${JSON.stringify(city.toLowerCase())}`);
  return {
    where: clauses.join(' AND '),
    order_by: 'date_end asc, id asc',
    select: 'id,title,lead_text,date_start,date_end,occurrences,cover_url,cover_credit,address_name,address_city,qfap_tags',
    limit: PAGE_SIZE,
    offset,
  };
}

function openAgendaParams({ keyword = '', city = '' }, cursor) {
  const params = new URLSearchParams();
  params.set('size', String(PAGE_SIZE));
  params.set('sort', 'timings.asc');
  params.append('relative[]', 'current');
  params.append('relative[]', 'upcoming');
  if (keyword) {
    params.set('search', keyword);
    params.set('threshold', 'auto');
  }
  if (city) params.append('adminLevel4[]', city);
  for (const item of cursor ?? []) params.append('after[]', String(item));
  return params;
}

export function describeRequestError(error) {
  const status = error?.response?.status;
  if (error?.userMessage) return error.userMessage;
  if (status === 401 || status === 403) return 'The event service denied access. Check the API setup and try again.';
  if (status === 404) return 'This event is no longer available from the provider.';
  if (status === 429) return 'The event service is receiving too many requests. Wait a moment and try again.';
  if (error?.code === 'ECONNABORTED' || error?.code === 'ETIMEDOUT') return 'The event service took too long to respond. Try again.';
  if (isAxiosError(error) && !status) return 'Couldn’t connect to the event service. Check your internet connection and try again.';
  return 'The event service returned an unexpected response. Try again in a moment.';
}

function eventError(message) {
  return Object.assign(new Error(message), { userMessage: message });
}

export function createEventApi({ publicKey = '', agendaUid = '', client = create({ timeout: 10000 }) } = {}) {
  const key = publicKey.trim();
  const configuredUid = agendaUid.trim();
  // Never send a secret/write key from a mobile app.
  const useOpenAgenda = key.startsWith('oa_pk_');
  const source = useOpenAgenda
    ? { name: 'OpenAgenda', coverage: configuredUid ? 'Selected public agenda' : 'Culture events in France' }
    : { name: 'City of Paris', coverage: 'Paris and nearby cities' };
  let resolvedUid = /^\d+$/.test(configuredUid) ? configuredUid : null;

  async function getAgendaUid(signal) {
    if (resolvedUid) return resolvedUid;
    if (configuredUid) throw eventError('Enter a numeric OpenAgenda agenda ID in the project configuration.');
    const { data } = await client.get(`${OPEN_AGENDA}/agendas`, {
      headers: { key }, params: { slug: 'culture', size: 1 }, signal,
    });
    const uid = String(data?.agendas?.[0]?.uid ?? '');
    if (!/^\d+$/.test(uid)) throw eventError('The culture agenda could not be found. Set a public agenda ID and try again.');
    resolvedUid = uid;
    return uid;
  }

  async function searchEvents(query, cursor, signal) {
    if (!useOpenAgenda) {
      const offset = cursor ?? 0;
      const { data } = await client.get(PARIS_RECORDS, {
        params: parisSearchParams(query, offset), signal,
      });
      if (!Array.isArray(data?.results)) throw new Error('Missing Paris results');
      const nextOffset = offset + data.results.length;
      return {
        events: data.results.map(item => normalizeParisEvent(item)).filter(Boolean),
        total: data.total_count ?? null,
        next: nextOffset > offset && nextOffset < data.total_count && nextOffset < 10000 ? nextOffset : null,
      };
    }

    const uid = await getAgendaUid(signal);
    const { data } = await client.get(`${OPEN_AGENDA}/agendas/${uid}/events`, {
      headers: { key }, params: openAgendaParams(query, cursor), signal,
    });
    if (!Array.isArray(data?.events)) throw new Error('Missing OpenAgenda events');
    return {
      events: data.events.map(item => normalizeOpenAgendaEvent(item)).filter(Boolean),
      total: data.total ?? null,
      next: Array.isArray(data.after) && data.after.length && data.events.length
        && JSON.stringify(data.after) !== JSON.stringify(cursor) ? data.after : null,
    };
  }

  async function getEvent(id, signal) {
    if (!/^\d{1,24}$/.test(String(id))) throw eventError('The selected event ID is invalid. Return to the list and select an event.');
    if (!useOpenAgenda) {
      const { data } = await client.get(PARIS_RECORDS, {
        params: { where: `id = ${JSON.stringify(String(id))}`, limit: 1 }, signal,
      });
      const event = normalizeParisEvent(data?.results?.[0]);
      if (!event) throw eventError('This event is no longer available from the provider.');
      return event;
    }

    const uid = await getAgendaUid(signal);
    const { data } = await client.get(`${OPEN_AGENDA}/agendas/${uid}/events/${id}`, {
      headers: { key }, params: { longDescriptionFormat: 'HTML' }, signal,
    });
    const event = normalizeOpenAgendaEvent(data?.event ?? data);
    if (!event) throw eventError('This event is no longer available from the provider.');
    return event;
  }

  return { source, searchEvents, getEvent };
}

export const eventApi = createEventApi({
  publicKey: process.env.EXPO_PUBLIC_OPENAGENDA_KEY ?? '',
  agendaUid: process.env.EXPO_PUBLIC_OPENAGENDA_UID ?? '',
});
