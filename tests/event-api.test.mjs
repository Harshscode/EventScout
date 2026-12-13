import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createEventApi, describeRequestError, parisSearchParams } from '../src/services/eventApi.mjs';

test('Paris search combines keyword, city and availability with safe quoted input', () => {
  const params = parisSearchParams({ keyword: 'Jazz "live" & art', city: 'PaRIS' }, 15);
  assert.equal(params.where, 'date_end >= now() AND search(*, "Jazz \\"live\\" & art") AND lower(address_city) = "paris"');
  assert.equal(params.offset, 15);
  assert.equal(params.limit, 15);
});

test('Paris service pages results and fetches details by the selected ID', async () => {
  const calls = [];
  const client = {
    async get(url, options) {
      calls.push([url, options]);
      return { data: { total_count: 2, results: [{ id: '123', title: 'Jazz', description: '<p>Full listing</p>' }] } };
    },
  };
  const service = createEventApi({ client });
  const signal = new AbortController().signal;
  const results = await service.searchEvents({ keyword: 'jazz', city: 'Paris' }, null, signal);
  assert.equal(results.next, 1);
  assert.equal(results.events[0].id, '123');
  const details = await service.getEvent(results.events[0].id, signal);
  assert.equal(details.description, 'Full listing');
  assert.match(calls[1][0], /^https:\/\/opendata\.paris\.fr\//);
  assert.equal(calls[1][1].params.where, 'id = "123"');
  assert.equal(calls[1][1].signal, signal);
  await assert.rejects(() => service.getEvent('bad/id', signal), /invalid/);
  assert.equal(calls.length, 2);
});

test('OpenAgenda adapter discovers the agenda and calls list and detail with the read key', async () => {
  const calls = [];
  const client = {
    async get(url, options) {
      calls.push([url, options]);
      if (url.endsWith('/agendas')) return { data: { agendas: [{ uid: 100 }] } };
      if (url.endsWith('/events')) return { data: { total: 2, events: [{ uid: 9, title: 'Concert' }], after: ['next', '9'] } };
      return { data: { event: { uid: 9, title: 'Concert', description: 'Details' } } };
    },
  };
  const service = createEventApi({ client, publicKey: 'oa_pk_testonly' });
  const list = await service.searchEvents({ keyword: 'concert', city: 'Paris' });
  const detail = await service.getEvent(list.events[0].id);
  assert.equal(detail.title, 'Concert');
  assert.equal(calls[0][1].params.slug, 'culture');
  assert.deepEqual(calls[1][1].params.getAll('relative[]'), ['current', 'upcoming']);
  assert.equal(calls[1][1].params.get('adminLevel4[]'), 'Paris');
  assert.equal(calls[1][1].headers.key, 'oa_pk_testonly');
  assert.deepEqual(list.next, ['next', '9']);
  assert.match(calls[2][0], /\/agendas\/100\/events\/9$/);
  assert.equal(calls.length, 3);
});

test('configuration never sends a secret/write key from the client', () => {
  const service = createEventApi({ publicKey: 'oa_sk_testonly' });
  assert.equal(service.source.name, 'City of Paris');
});

test('a failed request has specific actionable text', () => {
  assert.match(describeRequestError({ response: { status: 429 } }), /too many/);
  assert.match(describeRequestError({ code: 'ECONNABORTED' }), /too long/);
  assert.match(describeRequestError({ isAxiosError: true }), /internet/);
});
