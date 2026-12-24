import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import {
  apply,
  applyNoteUpdate,
  applyPendingUpdates,
  applyTagUpdates,
  AtlasDataStore,
  AtlasDeletionEngine,
  AtlasHostError,
  atlasAuditPath,
  atlasStatePath,
  atlasTrashDir,
  atlasUsageProjectionDefinition,
  DATA_ROUTE_PATH,
  deleteViewInState,
  emptyAtlasState,
  findSessionDirs,
  isBeijingPeakTime,
  isSafeSessionId,
  isSafeWorkspaceId,
  normalizeAtlasState,
  normalizeNoteUpdate,
  normalizePendingUpdates,
  normalizeSavedViewState,
  normalizePriceConfig,
  normalizeSessionIds,
  normalizeTagUpdates,
  PRICING_ROUTE_PATH,
  pricingFilePath,
  publicAtlasState,
  readAtlasState,
  readPricingConfig,
  removeSessionDirs,
  resolveDshHome,
  saveViewInState,
  writeAtlasState,
  writePricingConfig,
} from '../host/impl.js';

const BUCKETS = ['uncachedInputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'outputTokens'];
const ZERO_BUCKETS = Object.fromEntries(BUCKETS.map(key => [key, 0]));

test('session ids accept the documented alphabet and reject path-like input', () => {
  for (const id of ['a', 'sess_01-abc.def', 'A'.repeat(128)]) {
    assert.equal(isSafeSessionId(id), true, id);
  }
  for (const id of ['', '.', '..', '.hidden', '-dash', 'a/b', 'a\\b', 'a..b', 'a b', 'a'.repeat(129), '__proto__', 'constructor', 'prototype', null, undefined, 42]) {
    assert.equal(isSafeSessionId(id), false, String(id));
  }
});

test('workspace ids reject path traversal', () => {
  for (const id of ['workspace', 'ws_1.x-y']) {
    assert.equal(isSafeWorkspaceId(id), true, id);
  }
  for (const id of ['', '.', '..', '.hidden', '-dash', 'a/b', 'a..b', 'a b', '__proto__', 'constructor', 'prototype', null]) {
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

const PRICE_CONFIG = {
  version: 1,
  CNY: {
    offPeakFactor: 0.5,
    models: {
      'deepseek-flash': { miss: 2, hit: 0.04, write: 2, output: 8 },
      'deepseek-v4-pro': { miss: 9, hit: 0.3, write: 9, output: 27 },
    },
  },
  USD: {
    offPeakFactor: 0.5,
    models: {
      'deepseek-flash': { miss: 0.3, hit: 0.006, write: 0.3, output: 1.2 },
      'deepseek-v4-pro': { miss: 1.32, hit: 0.044, write: 1.32, output: 3.96 },
    },
  },
  aliases: { 'relay-v4.1-flash': 'deepseek-flash' },
};

test('price settings validate rates, currencies, and safe model aliases', () => {
  assert.deepEqual(normalizePriceConfig(PRICE_CONFIG), PRICE_CONFIG);

  const bad = [
    null,
    { ...PRICE_CONFIG, version: 2 },
    { ...PRICE_CONFIG, USD: undefined },
    { ...PRICE_CONFIG, CNY: { ...PRICE_CONFIG.CNY, offPeakFactor: 1.2 } },
    {
      ...PRICE_CONFIG,
      CNY: {
        ...PRICE_CONFIG.CNY,
        models: {
          ...PRICE_CONFIG.CNY.models,
          'deepseek-flash': { miss: -1, hit: 0.04, write: 2, output: 8 },
        },
      },
    },
    { ...PRICE_CONFIG, aliases: { 'bad model': 'deepseek-flash' } },
    { ...PRICE_CONFIG, aliases: { Relay: 'deepseek-flash', relay: 'deepseek-v4-pro' } },
    { ...PRICE_CONFIG, aliases: { Relay: 'unknown-model' } },
    { ...PRICE_CONFIG, aliases: JSON.parse('{"__proto__":"deepseek-flash"}') },
  ];
  for (const value of bad) {
    assert.throws(
      () => normalizePriceConfig(value),
      error => error instanceof AtlasHostError
        && error.statusCode === 400
        && error.code === 'atlas/invalid-pricing',
    );
  }
});

test('price settings persist inside the DSH home and reject malformed files', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-pricing-'));
  t.after(() => rm(temp, { recursive: true, force: true }));

  assert.equal(await readPricingConfig(temp), null);
  const saved = await writePricingConfig(temp, PRICE_CONFIG);
  assert.deepEqual(saved, PRICE_CONFIG);
  assert.deepEqual(await readPricingConfig(temp), PRICE_CONFIG);
  assert.deepEqual(JSON.parse(await readFile(pricingFilePath(temp), 'utf8')), PRICE_CONFIG);

  await writeFile(pricingFilePath(temp), '{"version":1,"CNY":{}}\n');
  await assert.rejects(
    readPricingConfig(temp),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-pricing',
  );
  await writeFile(pricingFilePath(temp), 'not json\n');
  await assert.rejects(
    readPricingConfig(temp),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-pricing-file',
  );
});

test('the Host pricing route authenticates, reads, and writes saved settings', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-route-'));
  const previousHome = process.env.DSH_HOME;
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await rm(temp, { recursive: true, force: true });
  });
  process.env.DSH_HOME = temp;

  const registered = new Map();
  const ctx = {
    logger: { info() {}, warn() {} },
    effect(callback) {
      callback();
      return () => {};
    },
    provide() {
      return () => {};
    },
    get() {
      return undefined;
    },
    connection: {
      fetch: {
        register(route) {
          registered.set(route.path, route);
          return () => {};
        },
      },
    },
  };
  apply(ctx);
  const route = registered.get(PRICING_ROUTE_PATH);
  assert.equal(typeof route.fetch, 'function');

  const request = (body, headers = {}) => new Request('http://127.0.0.1/api/session-atlas/pricing', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-dsh-atlas': '1', ...headers },
    body: JSON.stringify(body),
  });

  const denied = await route.fetch(request({ action: 'read' }, { 'x-dsh-atlas': '0' }));
  assert.equal(denied.status, 403);
  assert.equal((await denied.json()).error.code, 'atlas/forbidden');

  const empty = await route.fetch(request({ action: 'read' }));
  assert.equal(empty.status, 200);
  assert.deepEqual((await empty.json()).value, { config: null });

  const saved = await route.fetch(request({ action: 'write', config: PRICE_CONFIG }));
  assert.equal(saved.status, 200);
  assert.deepEqual((await saved.json()).value.config, PRICE_CONFIG);

  const loaded = await route.fetch(request({ action: 'read' }));
  assert.equal(loaded.status, 200);
  assert.deepEqual((await loaded.json()).value.config, PRICE_CONFIG);
  assert.deepEqual(
    JSON.parse(await readFile(pricingFilePath(temp), 'utf8')),
    PRICE_CONFIG,
  );

  await writeFile(pricingFilePath(temp), 'not json\n');
  const fallback = await route.fetch(request({ action: 'read' }));
  assert.equal(fallback.status, 200);
  assert.deepEqual((await fallback.json()).value, { config: null });

  const invalid = await route.fetch(request({
    action: 'write',
    config: { ...PRICE_CONFIG, aliases: { 'bad model': 'deepseek-flash' } },
  }));
  assert.equal(invalid.status, 400);
  assert.equal((await invalid.json()).error.code, 'atlas/invalid-pricing');
});

test('atlas tags and saved views validate, persist, and fail closed on corruption', async (t) => {
  const state = emptyAtlasState();
  applyTagUpdates(state, normalizeTagUpdates([{
    sessionId: 'session-a',
    tags: [' 重点 ', '待跟进', '重点'],
  }]));
  assert.deepEqual(state.tags['session-a'], ['重点', '待跟进']);

  const view = saveViewInState(state, {
    name: '高消耗',
    state: {
      scope: 'all',
      filter: 'active',
      sort: 'cost',
      query: 'hello',
      advanced: {
        tags: ['重点'],
        model: 'deepseek-flash',
        from: '2026-12-01',
        to: '2026-12-31',
        minTokens: '100',
      },
    },
  });
  assert.match(view.id, /^[A-Za-z0-9-]{8,64}$/);
  assert.equal(view.state.advanced.minTokens, 100);
  assert.throws(
    () => saveViewInState(state, { name: '高消耗', state: {} }),
    error => error instanceof AtlasHostError && error.code === 'atlas/view-duplicate',
  );
  deleteViewInState(state, view.id);
  assert.equal(state.views.length, 0);

  assert.throws(
    () => normalizeTagUpdates([{ sessionId: '../bad', tags: [] }]),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
  );
  assert.throws(
    () => normalizeSavedViewState({
      scope: 'all',
      filter: 'active',
      sort: 'cost',
      advanced: { minTokens: 10, maxTokens: 5 },
    }),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
  );

  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-state-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  assert.deepEqual(await readAtlasState(temp), emptyAtlasState());
  await writeAtlasState(temp, state);
  assert.deepEqual(await readAtlasState(temp), state);
  await writeFile(atlasStatePath(temp), '{"version":1,"tags":{},"views":"broken","trash":[]}');
  await assert.rejects(
    readAtlasState(temp),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-state',
  );
});

test('session notes, pending marks, and relative date views validate and persist', async (t) => {
  const state = emptyAtlasState();
  applyNoteUpdate(state, normalizeNoteUpdate({
    sessionId: 'session-a',
    text: '  line 1\r\nline 2  ',
  }), 1000);
  assert.deepEqual(state.notes['session-a'], { text: 'line 1\nline 2', updatedAt: 1000 });
  assert.throws(
    () => normalizeNoteUpdate({ sessionId: 'session-a', text: 'x'.repeat(2001) }),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
  );
  assert.throws(
    () => normalizeNoteUpdate({ sessionId: 'session-a', text: 'bad\u0000text' }),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
  );
  assert.throws(
    () => normalizeNoteUpdate({ sessionId: '../bad', text: 'note' }),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
  );
  applyNoteUpdate(state, normalizeNoteUpdate({ sessionId: 'session-a', text: '   ' }), 1100);
  assert.equal(state.notes['session-a'], undefined);
  applyNoteUpdate(state, normalizeNoteUpdate({
    sessionId: 'session-a',
    text: 'line 1\nline 2',
  }), 1000);

  applyPendingUpdates(state, normalizePendingUpdates([
    { sessionId: 'session-a', pending: true },
    { sessionId: 'session-b', pending: true },
  ]), 2000);
  assert.deepEqual(state.pending['session-a'], { markedAt: 2000 });
  applyPendingUpdates(state, [{ sessionId: 'session-a', pending: true }], 3000);
  assert.deepEqual(state.pending['session-a'], { markedAt: 2000 });
  applyPendingUpdates(state, [{ sessionId: 'session-b', pending: false }], 3000);
  assert.equal(state.pending['session-b'], undefined);
  const badPending = [
    [],
    [{ sessionId: 'session-a', pending: 'yes' }],
    [{ sessionId: 'session-a', pending: true }, { sessionId: 'session-a', pending: false }],
    [{ sessionId: 'bad/id', pending: true }],
  ];
  for (const input of badPending) {
    assert.throws(
      () => normalizePendingUpdates(input),
      error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
    );
  }

  const view = normalizeSavedViewState({
    scope: 'all',
    filter: 'pending',
    advanced: { datePreset: '7d', from: '2026-01-01', to: '2026-01-31' },
  });
  assert.equal(view.filter, 'pending');
  assert.equal(view.advanced.datePreset, '7d');
  assert.equal(view.advanced.from, '');
  assert.equal(view.advanced.to, '');
  const normalizedPreset = normalizeSavedViewState({
    advanced: { datePreset: 'today', from: 'not-a-date', to: 'also-not-a-date' },
  });
  assert.equal(normalizedPreset.advanced.datePreset, 'today');
  assert.equal(normalizedPreset.advanced.from, '');
  assert.equal(normalizedPreset.advanced.to, '');
  assert.throws(
    () => normalizeSavedViewState({ advanced: { datePreset: 'tomorrow' } }),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-request',
  );

  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-notes-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  await writeAtlasState(temp, state);
  const restored = await readAtlasState(temp);
  assert.deepEqual(restored.notes['session-a'], { text: 'line 1\nline 2', updatedAt: 1000 });
  assert.deepEqual(restored.pending['session-a'], { markedAt: 2000 });
  assert.deepEqual(publicAtlasState(restored).notes['session-a'], state.notes['session-a']);

  // Version 1 state files written before notes and pending marks existed load
  // with empty maps instead of being rejected as corrupt.
  const legacy = join(temp, 'legacy');
  await mkdir(join(legacy, 'session-atlas'), { recursive: true });
  await writeFile(atlasStatePath(legacy), JSON.stringify({ version: 1, tags: {}, views: [], trash: [] }));
  const legacyState = await readAtlasState(legacy);
  assert.deepEqual(legacyState.notes, {});
  assert.deepEqual(legacyState.pending, {});
  await writeFile(atlasStatePath(legacy), JSON.stringify({
    version: 1, tags: {}, views: [], trash: [], notes: 'broken',
  }));
  await assert.rejects(
    readAtlasState(legacy),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-state',
  );
  await writeFile(atlasStatePath(legacy), JSON.stringify({
    version: 1, tags: {}, views: [], trash: [], pending: { 'session-a': { markedAt: -1 } },
  }));
  await assert.rejects(
    readAtlasState(legacy),
    error => error instanceof AtlasHostError && error.code === 'atlas/invalid-state',
  );
});

test('session metadata cleanup removes tags, notes, and pending marks', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-cleanup-'));
  t.after(() => rm(temp, { recursive: true, force: true }));
  const store = new AtlasDataStore(temp);
  await store.update((state) => {
    applyTagUpdates(state, normalizeTagUpdates([
      { sessionId: 'session-a', tags: ['keep'] },
      { sessionId: 'session-b', tags: ['keep'] },
    ]));
    applyNoteUpdate(state, normalizeNoteUpdate({ sessionId: 'session-a', text: 'note a' }), 1000);
    applyNoteUpdate(state, normalizeNoteUpdate({ sessionId: 'session-b', text: 'note b' }), 1000);
    applyPendingUpdates(state, normalizePendingUpdates([
      { sessionId: 'session-a', pending: true },
      { sessionId: 'session-b', pending: true },
    ]), 1000);
  });
  const engine = new AtlasDeletionEngine({ logger: { warn() {} } }, store);
  await engine.removeSessionMetadataFor(['session-a']);
  const state = await readAtlasState(temp);
  assert.equal(state.tags['session-a'], undefined);
  assert.equal(state.notes['session-a'], undefined);
  assert.equal(state.pending['session-a'], undefined);
  assert.deepEqual(state.tags['session-b'], ['keep']);
  assert.equal(state.notes['session-b'].text, 'note b');
  assert.deepEqual(state.pending['session-b'], { markedAt: 1000 });
});

test('recycle bin moves session files, restores workspace state, and purges tags', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-trash-'));
  const previousHome = process.env.DSH_HOME;
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await rm(temp, { recursive: true, force: true });
  });
  process.env.DSH_HOME = temp;

  const sessionId = 'session-a';
  const sessionDir = join(temp, 'sessions', '--project--', sessionId);
  await mkdir(sessionDir, { recursive: true });
  await writeFile(join(sessionDir, 'session.v4.jsonl.zstd'), 'session-data');
  const cacheFile = join(temp, 'storages', 'session_projcache', 'sessions', `${sessionId}.json`);
  await mkdir(dirname(cacheFile), { recursive: true });
  await writeFile(cacheFile, '{}');

  const persistence = {
    config: {},
    async list() {
      try {
        await stat(sessionDir);
        return [{ id: sessionId }];
      } catch {
        return [];
      }
    },
    async stat(id) {
      if (id !== sessionId) return undefined;
      try {
        await stat(sessionDir);
        return { header: { id } };
      } catch {
        return undefined;
      }
    },
  };
  const workspaceState = { archivedSessionIds: [], pinnedSessionIds: [sessionId] };
  const record = { id: 'workspace-1', path: '/tmp/project', title: 'Project', sessionIds: [sessionId] };
  const entity = {
    id: 'workspace-1',
    path: '/tmp/project',
    title: 'Project',
    get record() { return record; },
    get sessionIds() { return record.sessionIds; },
    async detachSession(id) {
      record.sessionIds = record.sessionIds.filter(value => value !== id);
    },
    async attachSession(id) {
      if (!record.sessionIds.includes(id)) record.sessionIds = [id, ...record.sessionIds];
    },
    async insertSessionBefore(id, before) {
      record.sessionIds = record.sessionIds.filter(value => value !== id);
      if (before === undefined) record.sessionIds.push(id);
      else {
        const index = record.sessionIds.indexOf(before);
        if (index < 0) throw new Error('anchor missing');
        record.sessionIds.splice(index, 0, id);
      }
    },
    async setTitle(title) {
      entity.title = title;
      record.title = title;
    },
  };
  const registry = {
    entities: new Map([[entity.id, entity]]),
    get(id) { return id === entity.id ? entity : undefined; },
    requireState() { return workspaceState; },
    async setState(next) {
      workspaceState.archivedSessionIds = [...(next.archivedSessionIds || [])];
      workspaceState.pinnedSessionIds = [...(next.pinnedSessionIds || [])];
    },
    async enqueueOperation(work) { return work(); },
    async delete(id) { return this.entities.delete(id); },
    async create(path, title) {
      const created = { ...entity, id: 'workspace-2', path, title: title || 'Project' };
      this.entities.set(created.id, created);
      return created;
    },
    async archiveSession(id) {
      if (!workspaceState.archivedSessionIds.includes(id)) workspaceState.archivedSessionIds.push(id);
    },
    async pinSession(id) {
      if (!workspaceState.pinnedSessionIds.includes(id)) workspaceState.pinnedSessionIds.unshift(id);
    },
  };
  const emitted = [];
  const ctx = {
    logger: { info() {}, warn() {} },
    get(name) {
      if (name === 'sessions' || name === 'agents') return new Map();
      if (name === 'sessionController') {
        return {
          async list() {
            return { items: await persistence.stat(sessionId) ? [{ sessionId }] : [] };
          },
        };
      }
      return undefined;
    },
    emit(type, payload) { emitted.push([type, payload]); },
    sessionPersistence: persistence,
    workspaceRegistry: registry,
  };
  const store = new AtlasDataStore(temp);
  const engine = new AtlasDeletionEngine(ctx, store);
  await store.update((state) => {
    applyTagUpdates(state, normalizeTagUpdates([{ sessionId, tags: ['保留标签'] }]));
    applyNoteUpdate(state, normalizeNoteUpdate({ sessionId, text: '恢复后继续跟进' }), 1000);
    applyPendingUpdates(state, normalizePendingUpdates([{ sessionId, pending: true }]), 1000);
  });

  let report = await engine.trashSessions([sessionId]);
  assert.deepEqual(report.completed, [sessionId]);
  assert.equal(report.errors.length, 0);
  await assert.rejects(stat(sessionDir), { code: 'ENOENT' });
  await stat(cacheFile);
  assert.deepEqual(record.sessionIds, []);
  let state = await readAtlasState(temp);
  assert.equal(state.trash.length, 1);
  assert.deepEqual(state.tags[sessionId], ['保留标签']);
  assert.equal(state.notes[sessionId].text, '恢复后继续跟进');
  assert.deepEqual(state.pending[sessionId], { markedAt: 1000 });
  assert.equal(state.trash[0].pinned, true);
  assert.equal(state.trash[0].workspaceId, 'workspace-1');
  const trashed = state.trash[0];

  report = await engine.restoreTrash([trashed.id]);
  assert.deepEqual(report.restored, [sessionId]);
  assert.equal(report.errors.length, 0);
  await stat(join(sessionDir, 'session.v4.jsonl.zstd'));
  await stat(cacheFile);
  assert.deepEqual(record.sessionIds, [sessionId]);
  assert.ok(workspaceState.pinnedSessionIds.includes(sessionId));
  state = await readAtlasState(temp);
  assert.equal(state.trash.length, 0);
  assert.ok(state.tags[sessionId]);
  assert.equal(state.notes[sessionId].text, '恢复后继续跟进');
  assert.deepEqual(state.pending[sessionId], { markedAt: 1000 });
  assert.ok(emitted.some(([type, payload]) => type === 'api-session/added'
    && payload.sessionId === sessionId));

  report = await engine.trashSessions([sessionId]);
  state = await readAtlasState(temp);
  const secondEntry = state.trash[0];
  await mkdir(sessionDir, { recursive: true });
  report = await engine.restoreTrash([secondEntry.id]);
  assert.equal(report.restored.length, 0);
  assert.equal(report.errors[0].code, 'atlas/session-exists');
  assert.equal((await readAtlasState(temp)).trash.length, 1);

  report = await engine.purgeTrash([secondEntry.id]);
  assert.deepEqual(report.completed, [secondEntry.id]);
  state = await readAtlasState(temp);
  assert.equal(state.trash.length, 0);
  assert.equal(state.tags[sessionId], undefined);
  assert.equal(state.notes[sessionId], undefined);
  assert.equal(state.pending[sessionId], undefined);
  await assert.rejects(stat(join(atlasTrashDir(temp), secondEntry.id)), { code: 'ENOENT' });
  await assert.rejects(stat(cacheFile), { code: 'ENOENT' });
  const audit = (await store.listAudit(50)).entries;
  assert.ok(audit.length >= 4);
  assert.ok(audit.some(entry => entry.action === 'trash.restore'));
  const moveAudit = audit.find(entry => entry.action === 'trash.move');
  assert.deepEqual(moveAudit.workspaces, [{ id: 'workspace-1', title: 'Project' }]);
  assert.equal(moveAudit.counts.requested, 1);
  assert.equal(moveAudit.counts.completed, 1);
  await stat(atlasAuditPath(temp));
});

test('the Host data route authenticates tag, view, and state requests', async (t) => {
  const temp = await mkdtemp(join(tmpdir(), 'dsh-atlas-data-route-'));
  const previousHome = process.env.DSH_HOME;
  t.after(async () => {
    if (previousHome === undefined) delete process.env.DSH_HOME;
    else process.env.DSH_HOME = previousHome;
    await rm(temp, { recursive: true, force: true });
  });
  process.env.DSH_HOME = temp;

  const routes = new Map();
  const ctx = {
    logger: { info() {}, warn() {} },
    effect(callback) { callback(); return () => {}; },
    provide() { return () => {}; },
    get(name) {
      if (name !== 'sessionQuery') return undefined;
      return {
        async readSession(id) {
          return {
            session: { id, version: 4, createdAt: 1700000000000, isSeeded: true },
            inheritedEventCount: 0,
            events: [
              {
                type: 'user/message',
                seq: 0,
                time: 1700000000000,
                data: { role: 'user', content: [{ type: 'text', text: 'hello export' }] },
              },
              {
                type: 'assistant/message',
                seq: 1,
                time: 1700000001000,
                data: {
                  turn: 1,
                  step: 1,
                  message: { role: 'assistant', content: [{ type: 'text', text: 'exported answer' }] },
                  stream: [],
                },
              },
            ],
          };
        },
        async readTitle() { return { title: 'Export test' }; },
        async readSurface() {
          return {
            events: [
              {
                type: 'user/message',
                data: { role: 'user', content: [{ type: 'text', text: 'hello export' }] },
              },
              {
                type: 'assistant/message',
                data: {
                  message: { role: 'assistant', content: [{ type: 'text', text: 'exported answer' }] },
                },
              },
            ],
          };
        },
      };
    },
    connection: {
      fetch: {
        register(route) { routes.set(route.path, route); return () => {}; },
      },
    },
  };
  apply(ctx);
  const dataRoute = routes.get(DATA_ROUTE_PATH);
  assert.equal(typeof dataRoute.fetch, 'function');
  const request = (body, header = '1') => new Request('http://127.0.0.1/api/session-atlas/data', {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-dsh-atlas': header },
    body: JSON.stringify(body),
  });

  const denied = await dataRoute.fetch(request({ action: 'state' }, '0'));
  assert.equal(denied.status, 403);
  const initial = await dataRoute.fetch(request({ action: 'state' }));
  assert.deepEqual((await initial.json()).value.state, publicAtlasState(emptyAtlasState()));

  const tagged = await dataRoute.fetch(request({
    action: 'tags.update',
    updates: [{ sessionId: 'session-a', tags: ['重点'] }],
  }));
  const taggedBody = await tagged.json();
  assert.equal(tagged.status, 200);
  assert.deepEqual(taggedBody.value.state.tags['session-a'], ['重点']);

  const noted = await dataRoute.fetch(request({
    action: 'notes.update',
    sessionId: 'session-a',
    text: '  remember the API change  ',
  }));
  const notedBody = await noted.json();
  assert.equal(noted.status, 200);
  assert.equal(notedBody.value.state.notes['session-a'].text, 'remember the API change');
  assert.ok(notedBody.value.state.notes['session-a'].updatedAt > 0);

  const marked = await dataRoute.fetch(request({
    action: 'pending.update',
    updates: [{ sessionId: 'session-a', pending: true }],
  }));
  const markedBody = await marked.json();
  assert.equal(marked.status, 200);
  assert.ok(markedBody.value.state.pending['session-a'].markedAt > 0);

  const badNote = await dataRoute.fetch(request({
    action: 'notes.update',
    sessionId: 'session-a',
    text: 'x'.repeat(2001),
  }));
  assert.equal(badNote.status, 400);
  const badPending = await dataRoute.fetch(request({
    action: 'pending.update',
    updates: [{ sessionId: 'session-a', pending: 'yes' }],
  }));
  assert.equal(badPending.status, 400);

  const saved = await dataRoute.fetch(request({
    action: 'views.save',
    view: {
      name: 'High cost',
      state: {
        filter: 'pending',
        sort: 'cost',
        advanced: { datePreset: '7d', from: '2020-01-01' },
      },
    },
  }));
  const savedBody = await saved.json();
  assert.equal(saved.status, 200);
  const view = savedBody.value.state.views[0];
  assert.equal(view.name, 'High cost');
  assert.equal(view.state.filter, 'pending');
  assert.equal(view.state.advanced.datePreset, '7d');
  assert.equal(view.state.advanced.from, '');
  const badPreset = await dataRoute.fetch(request({
    action: 'views.save',
    view: { name: 'Bad preset', state: { advanced: { datePreset: 'forever' } } },
  }));
  assert.equal(badPreset.status, 400);
  const clearNote = await dataRoute.fetch(request({
    action: 'notes.update',
    sessionId: 'session-a',
    text: '   ',
  }));
  assert.equal((await clearNote.json()).value.state.notes['session-a'], undefined);
  const clearPending = await dataRoute.fetch(request({
    action: 'pending.update',
    updates: [{ sessionId: 'session-a', pending: false }],
  }));
  assert.equal((await clearPending.json()).value.state.pending['session-a'], undefined);
  const deleted = await dataRoute.fetch(request({ action: 'views.delete', id: view.id }));
  assert.equal((await deleted.json()).value.state.views.length, 0);

  const audit = await dataRoute.fetch(request({ action: 'audit.list' }));
  assert.deepEqual((await audit.json()).value, { entries: [], total: 0 });

  const markdown = await dataRoute.fetch(request({
    action: 'export',
    format: 'markdown',
    sessionIds: ['session-a'],
  }));
  assert.equal(markdown.status, 200);
  const markdownFile = (await markdown.json()).value.file;
  assert.match(markdownFile.filename, /^atlas-session-a-.*\.md$/);
  assert.match(markdownFile.content, /# Export test/);
  assert.match(markdownFile.content, /- Workspace: Unfiled/);
  assert.match(markdownFile.content, /## User\n\nhello export/);
  assert.match(markdownFile.content, /## Assistant\n\nexported answer/);

  const json = await dataRoute.fetch(request({
    action: 'export',
    format: 'json',
    sessionIds: ['session-a'],
  }));
  const jsonFile = (await json.json()).value.file;
  const parsed = JSON.parse(jsonFile.content);
  assert.equal(parsed.title, 'Export test');
  assert.equal(parsed.workspace, '');
  assert.equal(parsed.session.id, 'session-a');
  assert.equal(parsed.events.length, 2);

  const tooMany = await dataRoute.fetch(request({
    action: 'export',
    format: 'json',
    sessionIds: Array.from({ length: 51 }, (_, index) => `session-${index}`),
  }));
  assert.equal(tooMany.status, 400);
  assert.equal((await tooMany.json()).error.code, 'atlas/too-many-exports');

  const badAction = await dataRoute.fetch(request({ action: 'unknown' }));
  assert.equal(badAction.status, 400);
});

test('restore membership keeps workspace order and independent archive / pin flags', async () => {
  const calls = [];
  const record = { sessionIds: ['session-c'] };
  const entity = {
    id: 'workspace-1',
    title: 'Project',
    path: '/tmp/project',
    record,
    get sessionIds() { return record.sessionIds; },
    async attachSession(id) {
      if (!record.sessionIds.includes(id)) record.sessionIds = [id, ...record.sessionIds];
    },
    async insertSessionBefore(id, before) {
      record.sessionIds = record.sessionIds.filter(value => value !== id);
      if (before === undefined) record.sessionIds.push(id);
      else {
        const index = record.sessionIds.indexOf(before);
        if (index < 0) throw new Error('anchor missing');
        record.sessionIds.splice(index, 0, id);
      }
    },
  };
  const registry = {
    get(id) { return id === 'workspace-1' ? entity : undefined; },
    async create() { calls.push('create'); return null; },
    async archiveSession(id) { calls.push(['archive', id]); },
    async pinSession(id) { calls.push(['pin', id]); },
  };
  const engine = new AtlasDeletionEngine({
    logger: { warn() {} },
    get() { return undefined; },
    workspaceRegistry: registry,
  }, new AtlasDataStore('/tmp'));

  let warnings = await engine.restoreWorkspaceMembership('session-a', {
    workspaceId: 'workspace-1', workspaceTitle: 'Project', workspacePath: '/tmp/project',
    workspaceIndex: 0, nextSessionId: 'session-b', archived: false, pinned: false,
  });
  assert.deepEqual(warnings, []);
  assert.deepEqual(record.sessionIds, ['session-a', 'session-c']);

  warnings = await engine.restoreWorkspaceMembership('session-b', {
    workspaceId: 'workspace-1', workspaceTitle: 'Project', workspacePath: '/tmp/project',
    workspaceIndex: 1, nextSessionId: 'session-c', archived: false, pinned: false,
  });
  assert.deepEqual(warnings, []);
  assert.deepEqual(record.sessionIds, ['session-a', 'session-b', 'session-c']);

  await engine.restoreWorkspaceMembership('session-a', {
    workspaceId: 'workspace-1', workspaceTitle: 'Project', workspacePath: '/tmp/project',
    workspaceIndex: 0, nextSessionId: 'session-b', archived: true, pinned: true,
  });
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'archive'));
  assert.ok(calls.some(call => Array.isArray(call) && call[0] === 'pin'));

  warnings = await engine.restoreWorkspaceMembership('session-x', {
    workspaceId: 'missing-workspace', workspaceTitle: 'Gone',
    workspacePath: '/path/that/does/not/exist', workspaceIndex: 0, nextSessionId: null,
    archived: false, pinned: false,
  });
  assert.equal(calls.includes('create'), false);
  assert.ok(warnings.length > 0);
});

test('restore rehydrates a missing projection cache and skips an existing one', async () => {
  const calls = [];
  let rows = null;
  const sessionId = 'session-a';
  const cache = {
    checkpointRowsForHeader() { return rows; },
    async write(session) {
      calls.push(['write', session.id]);
      rows = { title: { ver: 1, seq: 0, val: 'Restored title' } };
    },
  };
  const observation = {
    data: { id: sessionId },
    [Symbol.dispose]() { calls.push('dispose'); },
  };
  const sessions = {
    prepare(data, options) {
      calls.push(['prepare', options.mode]);
      return { id: sessionId };
    },
  };
  const sessionQuery = {
    async observeSession(id, options) {
      calls.push(['observe', id, options.projectionMode]);
      return observation;
    },
  };
  const persistence = {
    async stat(id) { return { header: { id } }; },
  };
  const ctx = {
    logger: { warn() {} },
    get(name) {
      return {
        sessionQuery,
        sessions,
        sessionProjectionCache: cache,
        sessionPersistence: persistence,
      }[name];
    },
    sessionPersistence: persistence,
  };
  const engine = new AtlasDeletionEngine(ctx, new AtlasDataStore('/tmp'));

  assert.equal(await engine.rehydrateSessionProjectionCache(sessionId), true);
  assert.deepEqual(calls, [
    ['observe', sessionId, 'all'],
    ['prepare', 'restore'],
    ['write', sessionId],
    'dispose',
  ]);
  calls.length = 0;
  assert.equal(await engine.rehydrateSessionProjectionCache(sessionId), true);
  assert.deepEqual(calls, []);
});
