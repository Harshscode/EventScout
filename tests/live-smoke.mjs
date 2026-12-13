import assert from 'node:assert/strict';
import { describeRequestError, eventApi } from '../src/services/eventApi.mjs';

try {
  const results = await eventApi.searchEvents({ keyword: 'concert', city: 'Paris' });
  assert.ok(results.events.length > 0, 'Expected at least one live concert result in Paris');
  assert.ok(results.events.every(event => event.city.toLowerCase() === 'paris'), 'Expected results in Paris');
  const chosen = results.events[0];
  const details = await eventApi.getEvent(chosen.id);
  assert.equal(details.id, chosen.id);
  assert.equal(details.title, chosen.title);
  console.log(`${eventApi.source.name}: search returned ${results.total ?? results.events.length} matches and detail lookup succeeded.`);
  if (results.next != null) {
    const next = await eventApi.searchEvents({ keyword: 'concert', city: 'Paris' }, results.next);
    assert.ok(next.events.some(event => !results.events.some(first => first.id === event.id)), 'Expected new results on page two');
    console.log('Second page contains additional live events.');
  }
  const empty = await eventApi.searchEvents({ keyword: 'zzzeventscoutmatchesnothingzzz', city: 'Paris' });
  assert.deepEqual(empty.events, []);
  console.log('Unmatched keyword returned a clean empty result.');
} catch (error) {
  console.error(error.code === 'ERR_ASSERTION' ? error.message : describeRequestError(error));
  process.exitCode = 1;
}
