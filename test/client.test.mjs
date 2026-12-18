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
  deriveUsageView,
  formatCompactTokens,
  formatUsageCost,
  usageCostNanos,
  usageCurrencyForLocale,
} = client.__test;

const ZERO = {
  uncachedInputTokens: 0,
  cacheReadTokens: 0,
  cacheWriteTokens: 0,
  outputTokens: 0,
};

test('client module loads and exposes its DSH client hooks', () => {
  assert.equal(loaded.id, '@local/dsh-atlas');
  assert.equal(typeof client.apply, 'function');
  assert.deepEqual(client.inject, ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions']);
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
