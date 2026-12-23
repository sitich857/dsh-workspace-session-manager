import test from 'node:test';
import assert from 'node:assert/strict';

let loaded;
const previousWindow = globalThis.window;
globalThis.window = {
  __ModuleLoader__: {
    load(definition) {
      loaded = definition;
    },
  },
};
try {
  await import('../client.js');
} finally {
  if (previousWindow === undefined) delete globalThis.window;
  else globalThis.window = previousWindow;
}

const noop = () => {};
const React = {
  Fragment: Symbol('Fragment'),
  createElement: (type, props, ...children) => ({ type, props, children }),
  forwardRef: render => render,
  useCallback: callback => callback,
  useEffect: noop,
  useId: () => 'test-id',
  useMemo: compute => compute(),
  useRef: initial => ({ current: initial }),
  useState: initial => [typeof initial === 'function' ? initial() : initial, noop],
};
const client = loaded.factory(name => {
  assert.equal(name, 'react');
  return React;
});
const {
  MESSAGES,
  addTagToList,
  advancedToViewState,
  buildPriceConfigFromDraft,
  buildUsagePricing,
  cleanTagList,
  clientStateFromHost,
  countAdvancedFilters,
  createDefaultPriceConfig,
  deriveUsageView,
  formatCompactTokens,
  formatUsageCost,
  isDefaultPriceConfig,
  matchesAdvancedFilters,
  normalizeClientAdvanced,
  normalizeClientPriceConfig,
  normalizeClientViewState,
  priceDraftFromConfig,
  removeTagFromList,
  rowsToCsv,
  sortSessionRows,
  summarizeScopeUsage,
  usageCostNanos,
  usageCurrencyForLocale,
  viewStateKey,
} = client.__test;

const ZERO = {
  uncachedInputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  outputTokens: 0,
};

test('every English message has a Chinese counterpart', () => {
  assert.deepEqual(
    Object.keys(MESSAGES.en).sort(),
    Object.keys(MESSAGES.zh).sort(),
  );
});

test('client module loads and exposes its DSH client hooks', () => {
  assert.equal(loaded.id, '@local/dsh-atlas');
  assert.equal(typeof client.apply, 'function');
  assert.deepEqual(client.inject, ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions']);
});

test('client price handlers use the authenticated pricing route', async () => {
  const config = createDefaultPriceConfig();
  config.aliases['relay-flash'] = 'deepseek-flash';
  const registrations = [];
  let dictionaries;
  const noop = () => {};
  const context = {
    effect(callback) {
      callback();
      return noop;
    },
    locale: {
      getLocale() {
        return { active: 'zh' };
      },
      register(namespace, dicts) {
        assert.equal(namespace, 'atlas');
        dictionaries = dicts;
        return noop;
      },
      bind() {
        return key => key;
      },
    },
    slots: {
      inject(key, callback) {
        callback();
        return noop;
      },
      register(options, component) {
        registrations.push({ options, component });
        return noop;
      },
    },
    uiWorkspace: {},
    workspaces: {},
    sessions: {},
  };
  client.apply(context);
  assert.equal(typeof dictionaries.en['pricing.save'], 'string');
  assert.equal(typeof dictionaries.zh['pricing.save'], 'string');
  const main = registrations.find(item => item.options.name === 'main');
  assert.ok(main);
  const handlers = main.options.inject();
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init });
    const body = JSON.parse(init.body);
    return {
      ok: true,
      status: 200,
      async json() {
        return { ok: true, value: { config: body.action === 'write' ? body.config : config } };
      },
    };
  };
  try {
    assert.deepEqual(await handlers.loadPrices(), config);
    assert.deepEqual(await handlers.savePrices(config), config);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].url, 'api/session-atlas/pricing');
    assert.equal(calls[0].init.headers['x-dsh-atlas'], '1');
    assert.equal(calls[0].init.credentials, 'same-origin');
    assert.deepEqual(JSON.parse(calls[0].init.body), { action: 'read' });
    assert.deepEqual(JSON.parse(calls[1].init.body), { action: 'write', config });

    globalThis.fetch = async () => {
      throw new TypeError('network down');
    };
    await assert.rejects(
      handlers.savePrices(config),
      error => error.code === 'atlas/pricing-unavailable',
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('tags normalize, deduplicate, and stay within the per-session limit', () => {
  let tags = cleanTagList([' 重点 ', '重点', '待 跟进']);
  assert.deepEqual(tags, ['重点', '待 跟进']);
  const added = addTagToList(tags, '  高  消耗 ');
  assert.deepEqual(added.tags, ['重点', '待 跟进', '高 消耗']);
  assert.equal(addTagToList(added.tags, '重点').tags, added.tags);
  assert.equal(addTagToList(added.tags, 'bad\u0000').error, 'invalid');
  let full = [];
  for (let index = 0; index < 12; index += 1) full = addTagToList(full, `tag-${index}`).tags;
  assert.equal(addTagToList(full, 'tag-12').error, 'limit');
  assert.equal(removeTagFromList(full, 'TAG-3').length, 11);
});

test('advanced filters combine tags, model, preset, dates, tokens, and flags', () => {
  const row = {
    id: 'session-a',
    tags: ['重点'],
    preset: 'default',
    archived: false,
    pinned: false,
    running: false,
    migration: true,
    s: { updatedAt: Date.parse('2026-12-15T12:00:00') },
    usage: {
      totalTokens: 500,
      pricedTokens: 500,
      unpricedTokens: 0,
      models: [{ provider: 'deepseek-account', model: 'deepseek-flash', tokens: 500 }],
    },
  };
  const advanced = normalizeClientAdvanced({
    tags: ['重点'],
    model: 'deepseek-flash',
    preset: 'default',
    from: '2026-12-01',
    to: '2026-12-31',
    minTokens: '100',
    maxTokens: '1000',
    needsMigration: true,
  });
  assert.equal(matchesAdvancedFilters(row, advanced), true);
  assert.equal(countAdvancedFilters(advanced), 8);
  assert.equal(matchesAdvancedFilters(row, { ...advanced, model: 'other' }), false);
  assert.equal(matchesAdvancedFilters(row, { ...advanced, tags: ['其他'] }), false);
  assert.equal(matchesAdvancedFilters(row, { ...advanced, maxTokens: '400' }), false);
  assert.equal(matchesAdvancedFilters(row, { ...advanced, hasUnpriced: true }), false);
  assert.equal(matchesAdvancedFilters(row, { ...advanced, needsMigration: false }), true);
});

test('saved view snapshots are canonical across string and numeric bounds', () => {
  const state = normalizeClientViewState({
    scope: 'workspace-1',
    filter: 'active',
    sort: 'cost',
    query: 'audit',
    advanced: { tags: ['重点'], minTokens: '100', maxTokens: '' },
  });
  const canonical = advancedToViewState(state.advanced);
  assert.equal(canonical.minTokens, 100);
  assert.equal(canonical.maxTokens, null);
  assert.equal(viewStateKey(state), viewStateKey({
    ...state,
    advanced: { ...canonical, minTokens: '100' },
  }));
  const invalid = normalizeClientViewState({ scope: 'bad/scope', filter: 'nope', sort: 'nope' });
  assert.equal(invalid.scope, 'all');
  assert.equal(invalid.filter, 'all');
  assert.equal(invalid.sort, 'recent');
});

test('host state sanitization and CSV export preserve tags and pricing data', () => {
  const state = clientStateFromHost({
    tags: { 'session-a': ['重点', '重点', '待跟进'] },
    views: [{ id: 'view-12345678', name: 'High cost', state: { sort: 'cost' } }],
    trash: [{ id: 'entry-12345678', sessionId: 'session-a' }],
  });
  assert.deepEqual(state.tags['session-a'], ['重点', '待跟进']);
  assert.equal(state.views[0].state.sort, 'cost');
  assert.equal(state.trash.length, 1);

  const row = {
    id: 'session-a',
    title: 'A, "quoted" title',
    workspaceTitle: 'Project',
    workspaceId: 'workspace-1',
    workspacePath: '/tmp/project',
    archived: false,
    pinned: true,
    running: false,
    pending: false,
    failed: false,
    unread: false,
    preset: 'default',
    migration: false,
    s: { updatedAt: Date.parse('2026-12-15T12:00:00') },
    tags: ['重点', '待跟进'],
    usage: {
      totalTokens: 500,
      pricedTokens: 500,
      unpricedTokens: 0,
      costCnyNanos: 1_500_000_000,
      costUsdNanos: 250_000_000,
      models: [{ provider: 'deepseek-account', model: 'deepseek-flash', tokens: 500 }],
    },
  };
  const formulaRow = {
    ...row,
    id: 'session-b',
    title: '=CMD',
    tags: ['=SUM(A1)'],
    usage: null,
  };
  const csv = rowsToCsv([row, formulaRow]);
  assert.match(csv, /^sessionId,title,workspace/);
  assert.match(csv, /"A, ""quoted"" title"/);
  assert.match(csv, /deepseek-account\/deepseek-flash:500/);
  assert.match(csv, /重点;待跟进/);
  assert.match(csv, /'=CMD/);
  assert.match(csv, /'=SUM\(A1\)/);
  assert.match(csv, /1\.500000/);
  assert.match(csv, /0\.250000/);
});

test('client data handlers route every action through the authenticated data endpoint', async () => {
  const registrations = [];
  const context = {
    effect(callback) { callback(); return noop; },
    locale: {
      getLocale() { return { active: 'en' }; },
      register() { return noop; },
      bind() { return key => key; },
    },
    slots: {
      inject(key, callback) { callback(); return noop; },
      register(options, component) { registrations.push({ options, component }); return noop; },
    },
    uiWorkspace: {},
    workspaces: {},
    sessions: {},
  };
  client.apply(context);
  const main = registrations.find(item => item.options.name === 'main');
  const handlers = main.options.inject();
  const calls = [];
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    return {
      ok: true,
      status: 200,
      async json() {
        return {
          ok: true,
          value: {
            state: { tags: {}, views: [], trash: [] },
            report: { completed: [], errors: [] },
            entries: [],
            total: 0,
            file: null,
          },
        };
      },
    };
  };
  try {
    await handlers.loadData();
    await handlers.updateTags([{ sessionId: 'session-a', tags: ['重点'] }]);
    await handlers.saveView({ name: 'View', state: {} });
    await handlers.deleteView('view-12345678');
    await handlers.moveToTrash(['session-a']);
    await handlers.restoreTrash(['entry-12345678']);
    await handlers.purgeTrash(['entry-12345678']);
    await handlers.emptyTrash();
    await handlers.loadAudit(50);
    await handlers.exportSessions({ format: 'json', sessionIds: ['session-a'] });
  } finally {
    globalThis.fetch = originalFetch;
  }
  assert.equal(calls.length, 10);
  assert.deepEqual(calls.map(call => call.body.action), [
    'state', 'tags.update', 'views.save', 'views.delete', 'trash.move',
    'trash.restore', 'trash.purge', 'trash.empty', 'audit.list', 'export',
  ]);
  for (const call of calls) {
    assert.equal(call.url, 'api/session-atlas/data');
    assert.equal(call.init.headers['x-dsh-atlas'], '1');
    assert.equal(call.init.credentials, 'same-origin');
  }
  assert.deepEqual(calls[1].body.updates, [{ sessionId: 'session-a', tags: ['重点'] }]);
  assert.deepEqual(calls[8].body, { action: 'audit.list', limit: 50 });
  assert.deepEqual(calls[9].body, {
    action: 'export',
    format: 'json',
    sessionIds: ['session-a'],
  });
});

test('deriveUsageView prices peak and off-peak official usage', () => {
  const peak = {
    uncachedInputTokens: 1_000_000,
    cacheReadTokens: 1_000_000,
    cacheWriteTokens: 1_000_000,
    outputTokens: 1_000_000,
  };
  const offPeak = {
    uncachedInputTokens: 500_000,
    cacheReadTokens: 500_000,
    cacheWriteTokens: 500_000,
    outputTokens: 500_000,
  };
  const tokenUsage = {
    uncachedInputTokens: 1_500_000,
    cacheReadTokens: 1_500_000,
    cacheWriteTokens: 1_500_000,
    outputTokens: 1_500_000,
  };
  const atlasUsage = {
    'deepseek-account\u001fdeepseek-flash': {
      provider: 'deepseek-account',
      model: 'deepseek-flash',
      peak,
      offPeak,
    },
  };

  const view = deriveUsageView(tokenUsage, atlasUsage);
  assert.equal(view.totalTokens, 6_000_000);
  assert.equal(view.pricedTokens, 6_000_000);
  assert.equal(view.unpricedTokens, 0);
  assert.equal(view.hasPriced, true);
  assert.equal(view.hasThirdPartyPriced, false);
  assert.equal(view.costCnyNanos, 15_050_000_000);
  assert.equal(view.costUsdNanos, 2_257_500_000);
  assert.deepEqual(view.buckets, tokenUsage);
  assert.equal(view.models.length, 1);
  assert.equal(view.models[0].priced, true);
});

test('deriveUsageView flags a priced alias from a third-party provider', () => {
  const peak = { ...ZERO, uncachedInputTokens: 1000 };
  const atlasUsage = {
    'custom-relay\u001fdeepseek-v4.1-flash': {
      provider: 'custom-relay',
      model: 'deepseek-v4.1-flash',
      peak,
      offPeak: ZERO,
    },
  };
  const view = deriveUsageView(
    { uncachedInputTokens: 1000 },
    atlasUsage,
  );
  assert.equal(view.models[0].priced, true);
  assert.equal(view.models[0].thirdParty, true);
  assert.equal(view.hasThirdPartyPriced, true);
  assert.equal(view.costCnyNanos, 2_000_000);
  assert.equal(view.costUsdNanos, 300_000);
});

test('deriveUsageView keeps unpriced models in the token total', () => {
  const atlasUsage = {
    'deepseek-account\u001funknown-model': {
      provider: 'deepseek-account',
      model: 'unknown-model',
      peak: { ...ZERO, uncachedInputTokens: 10 },
      offPeak: ZERO,
    },
  };
  const view = deriveUsageView({ uncachedInputTokens: 10 }, atlasUsage);
  assert.equal(view.hasUsage, true);
  assert.equal(view.hasPriced, false);
  assert.equal(view.pricedTokens, 0);
  assert.equal(view.unpricedTokens, 10);
  assert.equal(view.costCnyNanos, 0);
  assert.equal(view.models[0].priced, false);
});

test('deriveUsageView falls back to projection totals and handles empty input', () => {
  assert.equal(deriveUsageView(null, null), null);
  const atlasUsage = {
    'deepseek-account\u001fdeepseek-flash': {
      provider: 'deepseek-account',
      model: 'deepseek-flash',
      peak: { ...ZERO, outputTokens: 25 },
      offPeak: ZERO,
    },
  };
  const view = deriveUsageView(null, atlasUsage);
  assert.equal(view.hasProjection, true);
  assert.equal(view.totalTokens, 25);
  assert.equal(view.buckets.outputTokens, 25);
});

test('custom price rates and aliases price a relay model from the saved table', () => {
  const config = createDefaultPriceConfig();
  assert.equal(isDefaultPriceConfig(config), true);
  config.CNY.models['deepseek-flash'] = { miss: 10, hit: 1, write: 10, output: 40 };
  config.CNY.offPeakFactor = 0.25;
  config.aliases['relay-flash'] = 'deepseek-flash';
  assert.equal(isDefaultPriceConfig(config), false);
  const normalized = normalizeClientPriceConfig(config);
  assert.deepEqual(normalized, config);

  const pricing = buildUsagePricing(normalized);
  const atlasUsage = {
    'custom-relay\u001frelay-flash': {
      provider: 'custom-relay',
      model: 'relay-flash',
      peak: { ...ZERO, uncachedInputTokens: 1_000_000 },
      offPeak: { ...ZERO, outputTokens: 1_000_000 },
    },
  };
  const view = deriveUsageView(
    { uncachedInputTokens: 1_000_000, outputTokens: 1_000_000 },
    atlasUsage,
    pricing,
  );
  assert.equal(view.hasPriced, true);
  assert.equal(view.pricedTokens, 2_000_000);
  // Peak cache-miss input: 1M × 10; off-peak output: 1M × 40 × 0.25.
  assert.equal(view.costCnyNanos, 20_000_000_000);
  assert.equal(view.models[0].thirdParty, true);
  assert.equal(view.models[0].priced, true);
});

test('saved price settings reject invalid rates, aliases, and versions', () => {
  const valid = createDefaultPriceConfig();
  valid.aliases['DeepSeek-V4.1-Flash'] = 'deepseek-flash';
  assert.deepEqual(normalizeClientPriceConfig(valid), valid);

  const invalid = [
    null,
    { ...valid, version: 2 },
    { ...valid, CNY: { ...valid.CNY, offPeakFactor: 2 } },
    { ...valid, CNY: { ...valid.CNY, models: { ...valid.CNY.models, 'deepseek-flash': { miss: -1, hit: 1, write: 1, output: 1 } } } },
    { ...valid, aliases: { 'bad model name': 'deepseek-flash' } },
    { ...valid, aliases: { a: 'deepseek-flash', A: 'deepseek-v4-pro' } },
    { ...valid, aliases: { a: 'unknown-model' } },
  ];
  for (const value of invalid) {
    assert.equal(normalizeClientPriceConfig(value), null, JSON.stringify(value));
  }
});

test('the price dialog draft validates and converts both currencies', () => {
  const config = createDefaultPriceConfig();
  const draft = priceDraftFromConfig(config);
  draft.CNY.models['deepseek-flash'].miss = '2.5';
  const built = buildPriceConfigFromDraft(
    draft,
    [{ id: ' relay-flash ', target: 'deepseek-flash' }],
    key => key,
  );
  assert.equal(built.CNY.models['deepseek-flash'].miss, 2.5);
  assert.deepEqual(built.aliases, { 'relay-flash': 'deepseek-flash' });

  const invalidFactor = priceDraftFromConfig(config);
  invalidFactor.CNY.offPeakFactor = '1.5';
  assert.throws(
    () => buildPriceConfigFromDraft(invalidFactor, [], key => key),
    error => error.atlasLocalized && error.message === 'pricing.invalidFactor',
  );

  const invalidRate = priceDraftFromConfig(config);
  invalidRate.USD.models['deepseek-v4-pro'].output = '-1';
  assert.throws(
    () => buildPriceConfigFromDraft(invalidRate, [], key => key),
    error => error.atlasLocalized && error.message === 'pricing.invalidRate',
  );

  assert.throws(
    () => buildPriceConfigFromDraft(
      priceDraftFromConfig(config),
      [{ id: 'bad model name', target: 'deepseek-flash' }],
      key => key,
    ),
    error => error.atlasLocalized && error.message === 'pricing.aliasInvalid',
  );
  assert.throws(
    () => buildPriceConfigFromDraft(
      priceDraftFromConfig(config),
      [{ id: 'Relay', target: 'deepseek-flash' }, { id: 'relay', target: 'deepseek-v4-pro' }],
      key => key,
    ),
    error => error.atlasLocalized && error.message === 'pricing.aliasDuplicate',
  );
});

test('scope totals aggregate priced and incomplete rows in the active currency', () => {
  const rows = [
    {
      usage: {
        hasUsage: true,
        hasProjection: true,
        totalTokens: 1000,
        pricedTokens: 800,
        unpricedTokens: 200,
        costCnyNanos: 5_000_000_000,
        costUsdNanos: 1_000_000_000,
      },
    },
    {
      usage: {
        hasUsage: true,
        hasProjection: false,
        totalTokens: 500,
        pricedTokens: 0,
        unpricedTokens: 500,
        costCnyNanos: 0,
        costUsdNanos: 0,
      },
    },
    { usage: null },
  ];
  assert.deepEqual(summarizeScopeUsage(rows, 'zh-CN'), {
    hasUsage: true,
    hasPriced: true,
    sessions: 2,
    totalTokens: 1500,
    pricedTokens: 800,
    unpricedTokens: 700,
    costNanos: 5_000_000_000,
    incomplete: 1,
  });
  assert.equal(summarizeScopeUsage(rows, 'en-US').costNanos, 1_000_000_000);
  assert.deepEqual(summarizeScopeUsage([], 'zh-CN'), {
    hasUsage: false,
    hasPriced: false,
    sessions: 0,
    totalTokens: 0,
    pricedTokens: 0,
    unpricedTokens: 0,
    costNanos: 0,
    incomplete: 0,
  });
});

test('usage and cost sorting choose the matching currency and tie-break by tokens', () => {
  const rows = [
    {
      id: 'a',
      title: 'Beta',
      s: { updatedAt: 100 },
      usage: { totalTokens: 500, costCnyNanos: 1_000_000_000, costUsdNanos: 5_000_000_000 },
    },
    {
      id: 'b',
      title: 'Alpha',
      s: { updatedAt: 200 },
      usage: { totalTokens: 900, costCnyNanos: 3_000_000_000, costUsdNanos: 1_000_000_000 },
    },
    {
      id: 'c',
      title: 'Gamma',
      s: { updatedAt: 300 },
      usage: null,
    },
  ];
  const collator = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
  const ids = sorted => sorted.map(row => row.id);

  assert.deepEqual(ids(sortSessionRows(rows, 'tokens', collator, 'en-US')), ['b', 'a', 'c']);
  assert.deepEqual(ids(sortSessionRows(rows, 'cost', collator, 'zh-CN')), ['b', 'a', 'c']);
  assert.deepEqual(ids(sortSessionRows(rows, 'cost', collator, 'en-US')), ['a', 'b', 'c']);
  assert.deepEqual(ids(sortSessionRows(rows, 'recent', collator, 'en-US')), ['c', 'b', 'a']);
  assert.deepEqual(ids(sortSessionRows(rows, 'oldest', collator, 'en-US')), ['a', 'b', 'c']);
  assert.deepEqual(ids(sortSessionRows(rows, 'title', collator, 'en-US')), ['b', 'a', 'c']);
});

test('usageCostNanos converts per-million rates to nano-units', () => {
  const price = { miss: 2, hit: 0.04, write: 2, output: 8 };
  assert.equal(usageCostNanos({
    uncachedInputTokens: 1_000_000,
    cacheReadTokens: 1_000_000,
    cacheWriteTokens: 1_000_000,
    outputTokens: 1_000_000,
  }, price), 12_040_000_000);
  assert.equal(usageCostNanos(ZERO, price), 0);
});

test('cost formatting picks the locale currency and compact token units', () => {
  assert.equal(usageCurrencyForLocale('zh-CN'), 'CNY');
  assert.equal(usageCurrencyForLocale('zh'), 'CNY');
  assert.equal(usageCurrencyForLocale('en-US'), 'USD');
  assert.equal(usageCurrencyForLocale(''), 'USD');
  assert.equal(formatUsageCost(15_050_000_000, 'zh-CN'), '¥15.05');
  assert.equal(formatUsageCost(903_000_000, 'en-US'), '$0.903');
  assert.equal(formatUsageCost(0, 'zh-CN'), '');
  assert.equal(formatCompactTokens(999, 'en-US'), '999');
  assert.equal(formatCompactTokens(1500, 'en-US'), '1.5K');
  assert.equal(formatCompactTokens(0, 'en-US'), '0');
});
