import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  AtlasHostError,
  atlasUsageProjectionDefinition,
  findSessionDirs,
  isBeijingPeakTime,
  isSafeSessionId,
  isSafeWorkspaceId,
  normalizeSessionIds,
  removeSessionDirs,
  resolveDshHome,
} from '../host/impl.js';

const BUCKETS = ['uncachedInputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'outputTokens'];
const ZERO_BUCKETS = Object.fromEntries(BUCKETS.map(key => [key, 0]));

test('session ids accept the documented alphabet and reject path-like input', () => {
  for (const id of ['a', 'sess_01-abc.def', 'A'.repeat(128)]) {
    assert.equal(isSafeSessionId(id), true, id);
  }
  for (const id of ['', '.', '..', '.hidden', '-dash', 'a/b', 'a\\b', 'a..b', 'a b', 'a'.repeat(129), null, undefined, 42]) {
    assert.equal(isSafeSessionId(id), false, String(id));
  }
});

test('workspace ids reject path traversal', () => {
  for (const id of ['workspace', 'ws_1.x-y']) {
    assert.equal(isSafeWorkspaceId(id), true, id);
  }
  for (const id of ['', '.', '..', '.hidden', '-dash', 'a/b', 'a..b', 'a b', null]) {
    assert.equal(isSafeWorkspaceId(id), false, String(id));
  }
});

test('normalizeSessionIds deduplicates, preserves order, and enforces the batch limit', () => {
  assert.deepEqual(normalizeSessionIds(['b', 'a', 'b']), ['b', 'a']);

  const invalid = ['not-an-array', [], ['bad/id'], ['x', null]].map(input => () => normalizeSessionIds(input));
  for (const run of invalid) {
    assert.throws(run, error => error instanceof AtlasHostError
      && error.statusCode === 400
      && error.code === 'atlas/invalid-request');
  }

  const atLimit = Array.from({ length: 500 }, (_, index) => `session-${index}`);
  assert.equal(normalizeSessionIds(atLimit).length, 500);
  assert.throws(
    () => normalizeSessionIds([...atLimit, 'session-500']),
    error => error instanceof AtlasHostError
      && error.statusCode === 400
      && error.code === 'atlas/too-many-sessions',
  );
});

test('peak time uses Beijing weekdays, lunch break, and embedded holidays', () => {
  const peak = [
    '2026-01-05T09:00:00+08:00',
    '2026-01-05T11:59:59+08:00',
    '2026-01-05T14:00:00+08:00',
    '2026-01-05T17:59:59+08:00',
    '2026-01-05T01:00:00Z', // 09:00 in Beijing, written in UTC
  ];
  for (const time of peak) assert.equal(isBeijingPeakTime(Date.parse(time)), true, time);

  const offPeak = [
    '2026-01-05T08:59:59+08:00',
    '2026-01-05T12:00:00+08:00',
    '2026-01-05T13:59:59+08:00',
    '2026-01-05T18:00:00+08:00',
    '2026-01-10T10:00:00+08:00', // Saturday
    '2026-01-11T10:00:00+08:00', // Sunday
    '2026-10-01T10:00:00+08:00', // National Day
    '2027-02-10T10:00:00+08:00', // Spring Festival
  ];
  for (const time of offPeak) assert.equal(isBeijingPeakTime(Date.parse(time)), false, time);
  assert.equal(isBeijingPeakTime(Number.NaN), false);
});

test('DSH_HOME resolves to an absolute path with a home-directory fallback', () => {
  assert.equal(resolveDshHome({ DSH_HOME: '/tmp/custom-dsh' }, '/home/example'), '/tmp/custom-dsh');
  assert.equal(resolveDshHome({}, '/home/example'), '/home/example/.dsh');
  assert.equal(resolveDshHome({ DSH_HOME: '   ' }, '/home/example'), '/home/example/.dsh');
});

test('finds matching session directories across roots and removes only those', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-'));
  t.after(() => rm(temp, { recursive: true, force: true }));

  const rootA = join(temp, 'root-a');
  const rootB = join(temp, 'root-b');
  const first = join(rootA, 'project-one', 'session-1');
  const second = join(rootB, 'project-two', 'session-1');
  const untouched = join(rootA, 'project-one', 'session-2');
  await mkdir(join(first, 'nested'), { recursive: true });
  await writeFile(join(first, 'nested', 'log.jsonl'), '{}\n');
  await mkdir(second, { recursive: true });
  await mkdir(untouched, { recursive: true });
  await writeFile(join(untouched, 'log.jsonl'), '{}\n');

  const found = await findSessionDirs([rootA, rootB, rootA], 'session-1');
  assert.equal(found.length, 2);
  assert.deepEqual([...found].sort(), [first, second].sort());
  assert.deepEqual(await findSessionDirs([rootA], '..'), []);
  assert.deepEqual(await findSessionDirs([join(temp, 'missing')], 'session-1'), []);

  const report = await removeSessionDirs(found);
  assert.deepEqual([...report.removed].sort(), [first, second].sort());
  assert.deepEqual(report.errors, []);
  await assert.rejects(stat(first), { code: 'ENOENT' });
  await assert.rejects(stat(second), { code: 'ENOENT' });
  await stat(untouched);
  await assert.rejects(stat(join(rootB, 'project-two')), { code: 'ENOENT' });
  await stat(join(rootA, 'project-one'));
});

test('usage projection keeps the latest peak sample for a turn and step', () => {
  const definition = atlasUsageProjectionDefinition;
  const route = { provider: 'deepseek-account', model: 'deepseek-flash' };
  const routeKey = 'deepseek-account\u001fdeepseek-flash';
  const peakStart = Date.parse('2026-01-05T01:00:00Z');
  const sample = (inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens) => ({
    inputTokens, cacheReadTokens, cacheWriteTokens, outputTokens,
  });
  const message = usage => ({
    type: 'assistant/message',
    time: peakStart + 1000,
    data: { turn: 1, step: 1, message: { source: route }, usage },
  });

  let state = definition.init();
  state = definition.apply(state, { type: 'step/start', time: peakStart });
  state = definition.apply(state, {
    type: 'request/header',
    data: { header: { config: route } },
  });
  state = definition.apply(state, message(sample(1000, 200, 50, 100)));
  assert.deepEqual(state.routes[routeKey].peak, {
    uncachedInputTokens: 1000, cacheReadTokens: 200, cacheWriteTokens: 50, outputTokens: 100,
  });
  assert.deepEqual(state.routes[routeKey].offPeak, ZERO_BUCKETS);

  state = definition.apply(state, message(sample(700, 80, 10, 90)));
  assert.deepEqual(state.routes[routeKey].peak, {
    uncachedInputTokens: 700, cacheReadTokens: 80, cacheWriteTokens: 10, outputTokens: 90,
  });
  assert.equal(definition.wire.view(state), state.routes);
  assert.equal(definition.stateSchema.parse(state), state);
});

test('usage projection adds a retry sample after the retry start as off-peak', () => {
  const definition = atlasUsageProjectionDefinition;
  const route = { provider: 'deepseek-account', model: 'deepseek-v4-pro' };
  const routeKey = 'deepseek-account\u001fdeepseek-v4-pro';
  const peakStart = Date.parse('2026-01-05T01:00:00Z');
  const offPeakStart = Date.parse('2026-01-05T04:00:00Z'); // 12:00 in Beijing
  const first = { inputTokens: 100, cacheReadTokens: 20, cacheWriteTokens: 5, outputTokens: 10 };
  const retried = { inputTokens: 40, cacheReadTokens: 8, cacheWriteTokens: 2, outputTokens: 3 };

  let state = definition.init();
  state = definition.apply(state, { type: 'step/start', time: peakStart });
  state = definition.apply(state, {
    type: 'request/header',
    data: { header: { config: route } },
  });
  state = definition.apply(state, {
    type: 'assistant/message',
    time: peakStart + 1000,
    data: { turn: 3, step: 1, message: { source: route }, usage: first },
  });
  state = definition.apply(state, {
    type: 'llm/retry-started',
    time: offPeakStart,
    data: { turn: 3, step: 1 },
  });
  assert.equal(state.last, null);
  state = definition.apply(state, {
    type: 'assistant/message',
    time: offPeakStart + 1000,
    data: { turn: 3, step: 1, message: { source: route }, usage: retried },
  });

  assert.deepEqual(state.routes[routeKey].peak, {
    uncachedInputTokens: 100, cacheReadTokens: 20, cacheWriteTokens: 5, outputTokens: 10,
  });
  assert.deepEqual(state.routes[routeKey].offPeak, {
    uncachedInputTokens: 40, cacheReadTokens: 8, cacheWriteTokens: 2, outputTokens: 3,
  });
  assert.deepEqual(definition.wire.view(state), state.routes);
  assert.throws(
    () => definition.stateSchema.parse({ routes: {} }),
    /invalid usage projection value/,
  );
});
