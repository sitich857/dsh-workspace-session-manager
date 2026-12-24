/**
 * Workspace & Session Manager host half — permanent deletion of sessions and
 * workspace+sessions, a recoverable recycle bin, the token usage projection,
 * durable price settings, and panel-owned tags, notes, pending marks, views,
 * export, and audit data.
 *
 * DSH's public Session and Workspace services deliberately expose archival but
 * no deletion. This implementation keeps every use of private runtime shape in
 * one place and follows this order for each session:
 *
 *   1. verify all requested sessions are idle and have no active work;
 *   2. take any live Agent offline through its own lifecycle disposer;
 *   3. drop the session's projection checkpoint;
 *   4. remove its JSONL log directories;
 *   5. detach its accounting from the Workspace registry and archive/pin sets;
 *   6. notify connected Clients that the catalog row disappeared.
 *
 * A batch is refused before any write when one of its sessions is busy, so a
 * busy, unsupported-storage, or live-session refusal always means "nothing was
 * deleted". An unexpected filesystem failure during execution reports the
 * counts that did succeed. Files inside a project directory are never touched:
 * only DSH's own session logs and caches.
 *
 * @module @local/dsh-atlas/host
 */

import { randomUUID } from 'node:crypto';
import { appendFile, cp, mkdir, readFile, readdir, rename, rm, rmdir, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';

export const ROUTE_PATH = '/api/session-atlas/delete';
export const USAGE_ROUTE_PATH = '/api/session-atlas/usage';
export const PRICING_ROUTE_PATH = '/api/session-atlas/pricing';
export const DATA_ROUTE_PATH = '/api/session-atlas/data';
export const HOST_SERVICE_NAME = 'sessionAtlas';

const REQUEST_HEADER = 'x-dsh-atlas';
const REQUEST_HEADER_VALUE = '1';
const MAX_SESSION_BATCH = 500;
const MAX_USAGE_SESSION_BATCH = 100;
const PRICE_CURRENCIES = ['CNY', 'USD'];
const PRICE_MODEL_KEYS = ['deepseek-flash', 'deepseek-v4-pro'];
const PRICE_RATE_KEYS = ['miss', 'hit', 'write', 'output'];
const MAX_PRICE_RATE = 1_000_000;
const MAX_PRICE_ALIASES = 100;
const PRICE_ALIAS_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/+-]{0,127}$/;
const RESERVED_PRICE_ALIASES = new Set(['__proto__', 'constructor', 'prototype']);
let priceWriteSequence = 0;
const ATLAS_STATE_VERSION = 1;
const MAX_TAG_LENGTH = 32;
const MAX_TAGS_PER_SESSION = 12;
const MAX_TAGS_PER_VIEW = 20;
const MAX_VIEWS = 50;
const MAX_VIEW_NAME_LENGTH = 60;
const MAX_VIEW_QUERY_LENGTH = 500;
const MAX_NOTE_LENGTH = 2000;
const MAX_AUDIT_LIMIT = 500;
const DEFAULT_AUDIT_LIMIT = 200;
const MAX_EXPORT_SESSIONS = 50;
const MAX_TRASH_ENTRIES = 1000;
const FILTER_VALUES = new Set(['all', 'active', 'pending', 'pinned', 'running', 'archived']);
const SORT_VALUES = new Set(['recent', 'oldest', 'title', 'tokens', 'cost']);
const DATE_PRESET_VALUES = new Set(['today', 'yesterday', '7d', '30d', '90d']);
const TAG_NAME_PATTERN = /^[^\u0000-\u001f\u007f]+$/;
const NOTE_CONTROL_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const EFFECT_META = Symbol.for('cordis.effect');
const ROOT_CONTEXT = Symbol.for('cordis.root');
const SESSION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const WORKSPACE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;
const RESERVED_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

/** A stable error with an HTTP status and a machine-readable code for the Client. */
export class AtlasHostError extends Error {
  /**
   * @param {number} statusCode - HTTP status for the route response.
   * @param {string} code - stable Client-facing error code.
   * @param {string} message - diagnostic description for logs and unexpected failures.
   * @param {unknown} [details] - optional structured details.
   */
  constructor(statusCode, code, message, details) {
    super(message);
    this.name = 'AtlasHostError';
    this.statusCode = statusCode;
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

/**
 * @param {unknown} value - candidate session id.
 * @returns {boolean} whether the value is a safe session id.
 */
export function isSafeSessionId(value) {
  return typeof value === 'string'
    && SESSION_ID_PATTERN.test(value)
    && !value.includes('..')
    && !RESERVED_KEYS.has(value);
}

/**
 * @param {unknown} value - candidate workspace id.
 * @returns {boolean} whether the value is a safe workspace id.
 */
export function isSafeWorkspaceId(value) {
  return typeof value === 'string'
    && WORKSPACE_ID_PATTERN.test(value)
    && !value.includes('..')
    && !RESERVED_KEYS.has(value);
}

/** Projection key carrying per-route token usage split by official peak / off-peak periods. */
export const ATLAS_USAGE_PROJECTION_KEY = 'atlasUsage';
export const ATLAS_USAGE_STATE_VERSION = 1;

const BEIJING_OFFSET_MS = 8 * 60 * 60 * 1000;

/**
 * Mainland China public holidays covered by the embedded peak-window table.
 * The official pricing rule excludes these full days from peak pricing
 * (https://www.gov.cn/zhengce/content/202511/content_7047090.htm and
 * https://www.gov.cn/zhengce/content/202611/content_7085101.htm).
 * Dates outside this table fall back to the weekday windows.
 * @type {ReadonlySet<string>}
 */
export const CHINESE_PUBLIC_HOLIDAYS = (() => {
  const dates = new Set();
  const addRange = (start, end) => {
    const cursor = new Date(start + 'T00:00:00Z');
    const last = new Date(end + 'T00:00:00Z');
    while (cursor.getTime() <= last.getTime()) {
      dates.add(cursor.toISOString().slice(0, 10));
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  };
  // 2026: 元旦, 春节, 清明, 劳动节, 端午, 中秋, 国庆.
  addRange('2026-01-01', '2026-01-03');
  addRange('2026-02-15', '2026-02-23');
  addRange('2026-04-04', '2026-04-06');
  addRange('2026-05-01', '2026-05-05');
  addRange('2026-06-19', '2026-06-21');
  addRange('2026-09-25', '2026-09-27');
  addRange('2026-10-01', '2026-10-07');
  // 2027: 元旦, 春节, 清明, 劳动节, 端午, 中秋, 国庆.
  addRange('2027-01-01', '2027-01-03');
  addRange('2027-02-05', '2027-02-13');
  addRange('2027-04-03', '2027-04-05');
  addRange('2027-05-01', '2027-05-05');
  addRange('2027-06-09', '2027-06-09');
  addRange('2027-09-15', '2027-09-15');
  addRange('2027-10-01', '2027-10-07');
  return dates;
})();

/**
 * Official DeepSeek peak hours in Beijing time: Monday-Friday 09:00-12:00
 * and 14:00-18:00, excluding Mainland China public holidays. Weekends are
 * off-peak all day. China has no daylight-saving time, so a fixed UTC+8
 * shift is sufficient.
 * @param {number} timeMs - epoch milliseconds.
 * @returns {boolean} whether the instant falls in a peak window.
 */
export function isBeijingPeakTime(timeMs) {
  if (!Number.isFinite(timeMs)) return false;
  const local = new Date(timeMs + BEIJING_OFFSET_MS);
  const weekday = local.getUTCDay();
  if (weekday === 0 || weekday === 6) return false;
  const day = local.toISOString().slice(0, 10);
  if (CHINESE_PUBLIC_HOLIDAYS.has(day)) return false;
  const minutes = local.getUTCHours() * 60 + local.getUTCMinutes();
  return (minutes >= 9 * 60 && minutes < 12 * 60)
    || (minutes >= 14 * 60 && minutes < 18 * 60);
}

/** @returns {{uncachedInputTokens:number, cacheReadTokens:number, cacheWriteTokens:number, outputTokens:number}} */
function emptyUsageBuckets() {
  return { uncachedInputTokens: 0, cacheReadTokens: 0, cacheWriteTokens: 0, outputTokens: 0 };
}

/**
 * @param {unknown} usage - provider-reported TokenUsage-shaped value.
 * @returns {{uncachedInputTokens:number, cacheReadTokens:number, cacheWriteTokens:number, outputTokens:number}}
 */
function usageBuckets(usage) {
  const value = usage && typeof usage === 'object' ? usage : {};
  return {
    uncachedInputTokens: value.inputTokens ?? 0,
    cacheReadTokens: value.cacheReadTokens ?? 0,
    cacheWriteTokens: value.cacheWriteTokens ?? 0,
    outputTokens: value.outputTokens ?? 0,
  };
}

/** @param {ReturnType<typeof emptyUsageBuckets>} left @param {ReturnType<typeof emptyUsageBuckets>} right */
function addUsageBuckets(left, right) {
  return {
    uncachedInputTokens: left.uncachedInputTokens + right.uncachedInputTokens,
    cacheReadTokens: left.cacheReadTokens + right.cacheReadTokens,
    cacheWriteTokens: left.cacheWriteTokens + right.cacheWriteTokens,
    outputTokens: left.outputTokens + right.outputTokens,
  };
}

/** @param {ReturnType<typeof emptyUsageBuckets>} left @param {ReturnType<typeof emptyUsageBuckets>} right */
function subtractUsageBuckets(left, right) {
  return {
    uncachedInputTokens: Math.max(0, left.uncachedInputTokens - right.uncachedInputTokens),
    cacheReadTokens: Math.max(0, left.cacheReadTokens - right.cacheReadTokens),
    cacheWriteTokens: Math.max(0, left.cacheWriteTokens - right.cacheWriteTokens),
    outputTokens: Math.max(0, left.outputTokens - right.outputTokens),
  };
}

/** @param {ReturnType<typeof emptyUsageBuckets>} left @param {ReturnType<typeof emptyUsageBuckets>} right */
function usageBucketsEqual(left, right) {
  return left.uncachedInputTokens === right.uncachedInputTokens
    && left.cacheReadTokens === right.cacheReadTokens
    && left.cacheWriteTokens === right.cacheWriteTokens
    && left.outputTokens === right.outputTokens;
}

/** @param {unknown} value @returns {{provider:string, model:string}|null} */
function usageRoute(value) {
  if (!value || typeof value !== 'object') return null;
  const { provider, model } = value;
  return typeof provider === 'string' && provider !== ''
    && typeof model === 'string' && model !== ''
    ? { provider, model }
    : null;
}

/** @param {{provider:string, model:string}} route */
function usageRouteKey(route) {
  return route.provider + '\u001f' + route.model;
}

/** @param {{provider:string, model:string}|null} left @param {{provider:string, model:string}|null} right */
function sameUsageRoute(left, right) {
  return left === null
    ? right === null
    : right !== null && left.provider === right.provider && left.model === right.model;
}

/**
 * Replicate token-meter's last-sample-per-turn/step replacement semantics.
 * `assistant/message` and `assistant/attempt` may report several samples for
 * the same step; only the latest replaces the previous one. A retry clears
 * the replacement slot so the following settlement is added independently.
 * @param {unknown} event - a committed Session event.
 * @returns {unknown} usage sample or undefined.
 */
function usageSampleOf(event) {
  if (!event || typeof event !== 'object') return undefined;
  const data = event.data;
  if (event.type === 'assistant/message' && data && data.usage !== undefined) return data.usage;
  if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return undefined;
  const stream = data && Array.isArray(data.stream) ? data.stream : [];
  for (let index = stream.length - 1; index >= 0; index -= 1) {
    const record = stream[index];
    if (record && record.type === 'chunk' && record.chunk && record.chunk.type === 'usage') {
      return record.chunk.usage;
    }
  }
  return undefined;
}

function createAtlasUsageState() {
  return { requestStartedAt: null, lastRoute: null, routes: {}, last: null };
}

/** @param {unknown} value @returns {boolean} */
function isUsageBucket(value) {
  return value !== null && typeof value === 'object'
    && Number.isFinite(value.uncachedInputTokens)
    && Number.isFinite(value.cacheReadTokens)
    && Number.isFinite(value.cacheWriteTokens)
    && Number.isFinite(value.outputTokens);
}

/** @param {unknown} value @returns {boolean} */
function isUsageState(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  if (value.requestStartedAt !== null && !Number.isFinite(value.requestStartedAt)) return false;
  if (value.lastRoute !== null && !usageRoute(value.lastRoute)) return false;
  if (value.routes === null || typeof value.routes !== 'object' || Array.isArray(value.routes)) return false;
  for (const route of Object.values(value.routes)) {
    if (!route || typeof route !== 'object' || !usageRoute(route)) return false;
    if (!isUsageBucket(route.peak) || !isUsageBucket(route.offPeak)) return false;
  }
  if (value.last !== null) {
    const last = value.last;
    if (!last || typeof last !== 'object') return false;
    if (!Number.isSafeInteger(last.turn) || !Number.isSafeInteger(last.step)) return false;
    if (last.routeKey !== null && typeof last.routeKey !== 'string') return false;
    if (typeof last.peak !== 'boolean' || !isUsageBucket(last.buckets)) return false;
  }
  return true;
}

/** @param {unknown} value @returns {boolean} */
function isUsageView(value) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) return false;
  for (const route of Object.values(value)) {
    if (!route || typeof route !== 'object' || !usageRoute(route)) return false;
    if (!isUsageBucket(route.peak) || !isUsageBucket(route.offPeak)) return false;
  }
  return true;
}

/**
 * Minimal synchronous schema face: the projection registry and cache only
 * call `parse`. Keeping the validator local avoids making the plugin package
 * carry a Zod dependency just for two plain-JSON checks.
 * @param {(value: unknown) => boolean} validate
 */
function usageSchema(validate) {
  return {
    parse(value) {
      if (!validate(value)) throw new TypeError('invalid usage projection value');
      return value;
    },
    safeParse(value) {
      try {
        return { success: true, data: this.parse(value) };
      } catch (error) {
        return { success: false, error };
      }
    },
  };
}

/**
 * Add buckets to one route's peak or off-peak bucket.
 * @param {Record<string, any>} routes - current route table.
 * @param {{provider:string, model:string}} route - sample route.
 * @param {boolean} peak - whether the sample falls in peak hours.
 * @param {ReturnType<typeof emptyUsageBuckets>} buckets - sample buckets.
 * @param {1|-1} sign - add or subtract.
 */
function adjustUsageRoute(routes, route, peak, buckets, sign) {
  const key = usageRouteKey(route);
  const current = routes[key];
  const period = peak ? 'peak' : 'offPeak';
  const previous = current ? current[period] : emptyUsageBuckets();
  const nextPeriod = sign === 1 ? addUsageBuckets(previous, buckets) : subtractUsageBuckets(previous, buckets);
  if (current && usageBucketsEqual(previous, nextPeriod)) return routes;
  const nextRoute = current
    ? { ...current, [period]: nextPeriod }
    : {
      provider: route.provider,
      model: route.model,
      peak: peak ? addUsageBuckets(emptyUsageBuckets(), buckets) : emptyUsageBuckets(),
      offPeak: peak ? emptyUsageBuckets() : addUsageBuckets(emptyUsageBuckets(), buckets),
    };
  return { ...routes, [key]: nextRoute };
}

/**
 * Fold a committed Session event into per-route, per-period provider usage.
 * Peak windows are taken from the request start (the latest `step/start` or
 * retry start) and evaluated in Beijing time. Totals mirror tokenUsage, the
 * durable whole-log provider-usage unit: the last sample for a turn/step
 * replaces any earlier one, and an explicit retry clears that replacement
 * slot. The view is the route table itself, so metadata-only state changes
 * (route tracking, a new request start) reuse its reference and do not
 * publish a new projection value.
 * @param {any} state
 * @param {any} event
 */
function applyAtlasUsage(state, event) {
  if (!event || typeof event !== 'object') return state;
  if (event.type === 'step/start') {
    return Number.isFinite(event.time) && event.time !== state.requestStartedAt
      ? { ...state, requestStartedAt: event.time }
      : state;
  }
  if (event.type === 'llm/retry-started') {
    const data = event.data || {};
    const started = Number.isFinite(event.time) ? event.time : state.requestStartedAt;
    const clearLast = state.last !== null
      && state.last.turn === data.turn
      && state.last.step === data.step;
    if (started === state.requestStartedAt && !clearLast) return state;
    return {
      ...state,
      requestStartedAt: started,
      ...(clearLast ? { last: null } : {}),
    };
  }
  if (event.type === 'request/header' || event.type === 'request/context') {
    const route = event.type === 'request/header'
      ? usageRoute(event.data && event.data.header && event.data.header.config)
      : usageRoute(event.data);
    if (route === null || sameUsageRoute(route, state.lastRoute)) return state;
    return { ...state, lastRoute: route };
  }
  if (event.type !== 'assistant/message' && event.type !== 'assistant/attempt') return state;

  const messageRoute = event.type === 'assistant/message'
    ? usageRoute(event.data && event.data.message && event.data.message.source)
    : null;
  const sampleRoute = messageRoute ?? state.lastRoute;
  let next = state;
  if (messageRoute !== null && !sameUsageRoute(messageRoute, state.lastRoute)) {
    next = { ...next, lastRoute: messageRoute };
  }
  const sample = usageSampleOf(event);
  if (sample === undefined) return next;

  const data = event.data || {};
  const buckets = usageBuckets(sample);
  const previous = next.last !== null
    && next.last.turn === data.turn
    && next.last.step === data.step
    ? next.last
    : null;
  if (previous !== null && usageBucketsEqual(previous.buckets, buckets)) return next;

  const billingTime = Number.isFinite(next.requestStartedAt)
    ? next.requestStartedAt
    : event.time;
  const peak = isBeijingPeakTime(billingTime);
  let routes = next.routes;
  if (previous !== null && previous.routeKey !== null) {
    const previousRoute = previous.routeKey === (sampleRoute ? usageRouteKey(sampleRoute) : null)
      ? sampleRoute
      : (() => {
        const entry = Object.values(routes).find(candidate => usageRouteKey(candidate) === previous.routeKey);
        return entry ? { provider: entry.provider, model: entry.model } : null;
      })();
    if (previousRoute !== null) {
      routes = adjustUsageRoute(routes, previousRoute, previous.peak, previous.buckets, -1);
    }
  }
  if (sampleRoute !== null) {
    routes = adjustUsageRoute(routes, sampleRoute, peak, buckets, 1);
  }
  return {
    ...next,
    routes,
    last: {
      turn: data.turn,
      step: data.step,
      routeKey: sampleRoute ? usageRouteKey(sampleRoute) : null,
      peak,
      buckets,
    },
  };
}

/**
 * Host projection consumed by the panel client. The wire value is an object
 * keyed by route (`provider\u001fmodel`) whose values split token buckets by
 * the official peak / off-peak periods; the client owns the price table.
 */
export const atlasUsageProjectionDefinition = {
  key: ATLAS_USAGE_PROJECTION_KEY,
  stateVersion: ATLAS_USAGE_STATE_VERSION,
  stateSchema: usageSchema(isUsageState),
  init: createAtlasUsageState,
  apply: applyAtlasUsage,
  wire: {
    viewSchema: usageSchema(isUsageView),
    view: state => state.routes,
  },
};

/**
 * Install the usage projection when the Host's projection registry is ready.
 * The projection registration is an effect of the calling plugin context, so
 * unloading the plugin removes the unit with the rest of its host work.
 * @param {any} ctx - Host plugin context.
 */
function installAtlasUsageProjection(ctx) {
  if (typeof ctx.inject === 'function') {
    ctx.inject(['sessionProjections'], (scope) => {
      try {
        const pending = scope.sessionProjections.register(atlasUsageProjectionDefinition);
        Promise.resolve(pending).then(
          () => ctx.logger?.info?.('session-atlas: token usage projection ready'),
          error => ctx.logger?.warn?.('session-atlas: token usage projection failed: %s', errorMessage(error)),
        );
      } catch (error) {
        ctx.logger?.warn?.('session-atlas: token usage projection failed: %s', errorMessage(error));
      }
    });
    return;
  }
  // Contexts in small host unit harnesses may expose the registry directly.
  try {
    const registry = typeof ctx.get === 'function' ? ctx.get('sessionProjections') : ctx.sessionProjections;
    if (registry && typeof registry.register === 'function') {
      Promise.resolve(registry.register(atlasUsageProjectionDefinition)).catch(error => {
        ctx.logger?.warn?.('session-atlas: token usage projection failed: %s', errorMessage(error));
      });
    }
  } catch (error) {
    ctx.logger?.warn?.('session-atlas: token usage projection failed: %s', errorMessage(error));
  }
}

/**
 * Resolve the Harness home the same way the Host does.
 * @param {Record<string, string | undefined>} [env] - environment mapping.
 * @param {string} [home] - home directory fallback.
 * @returns {string} the absolute DSH home.
 */
export function resolveDshHome(env = process.env, home = homedir()) {
  const raw = env.DSH_HOME;
  return resolve(typeof raw === 'string' && raw.trim() !== '' ? raw : join(home, '.dsh'));
}

/**
 * Normalize the price overrides the panel saves. The shape is deliberately
 * small: two currencies, the two base price rows, an off-peak multiplier, and
 * optional model aliases. Validation happens here so the Host never writes a
 * file that the Client cannot use.
 * @param {unknown} input - candidate price settings.
 * @returns {{ version: number, CNY: object, USD: object, aliases: Record<string, string> }} validated settings.
 */
export function normalizePriceConfig(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new AtlasHostError(400, 'atlas/invalid-pricing', 'price settings must be an object');
  }
  if (input.version !== undefined && input.version !== 1) {
    throw new AtlasHostError(400, 'atlas/invalid-pricing', 'unsupported price settings version');
  }
  const output = { version: 1, CNY: null, USD: null, aliases: {} };
  for (const currency of PRICE_CURRENCIES) {
    const source = input[currency];
    if (!source || typeof source !== 'object' || Array.isArray(source)) {
      throw new AtlasHostError(400, 'atlas/invalid-pricing', `${currency} price settings are missing`);
    }
    const factor = source.offPeakFactor;
    if (typeof factor !== 'number' || !Number.isFinite(factor) || factor < 0 || factor > 1) {
      throw new AtlasHostError(400, 'atlas/invalid-pricing', `${currency} off-peak multiplier is invalid`);
    }
    const models = {};
    for (const modelKey of PRICE_MODEL_KEYS) {
      const rates = source.models && source.models[modelKey];
      if (!rates || typeof rates !== 'object' || Array.isArray(rates)) {
        throw new AtlasHostError(400, 'atlas/invalid-pricing', `${currency} rates for ${modelKey} are missing`);
      }
      const copy = {};
      for (const rateKey of PRICE_RATE_KEYS) {
        const value = rates[rateKey];
        if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > MAX_PRICE_RATE) {
          throw new AtlasHostError(400, 'atlas/invalid-pricing', `${currency} ${modelKey} ${rateKey} rate is invalid`);
        }
        copy[rateKey] = value;
      }
      models[modelKey] = copy;
    }
    output[currency] = { offPeakFactor: factor, models };
  }

  const aliases = input.aliases === undefined ? {} : input.aliases;
  if (!aliases || typeof aliases !== 'object' || Array.isArray(aliases)) {
    throw new AtlasHostError(400, 'atlas/invalid-pricing', 'model aliases must be an object');
  }
  const names = Object.keys(aliases);
  if (names.length > MAX_PRICE_ALIASES) {
    throw new AtlasHostError(400, 'atlas/invalid-pricing', `at most ${MAX_PRICE_ALIASES} model aliases are supported`);
  }
  const seen = new Set();
  for (const name of names) {
    if (!PRICE_ALIAS_PATTERN.test(name) || RESERVED_PRICE_ALIASES.has(name)) {
      throw new AtlasHostError(400, 'atlas/invalid-pricing', 'model alias name is invalid');
    }
    const lower = name.toLowerCase();
    if (seen.has(lower)) {
      throw new AtlasHostError(400, 'atlas/invalid-pricing', 'model alias names must be unique');
    }
    const target = aliases[name];
    if (typeof target !== 'string' || !PRICE_MODEL_KEYS.includes(target)) {
      throw new AtlasHostError(400, 'atlas/invalid-pricing', 'model alias target is invalid');
    }
    seen.add(lower);
    output.aliases[name] = target;
  }
  return output;
}

/**
 * Resolve the price settings file inside the Harness home. This is the only
 * location the Host reads or writes for these preferences.
 * @param {string} [home] - absolute DSH home.
 * @returns {string} absolute settings file path.
 */
export function pricingFilePath(home = resolveDshHome()) {
  return join(resolve(home), 'session-atlas', 'pricing.json');
}

/**
 * Read saved price settings. A missing file means the built-in prices should
 * be used; malformed values throw so the route can fall back explicitly.
 * @param {string} [home] - absolute DSH home.
 * @returns {Promise<object | null>} saved settings, or null when absent.
 */
export async function readPricingConfig(home = resolveDshHome()) {
  let raw;
  try {
    raw = await readFile(pricingFilePath(home), 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') return null;
    throw error;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AtlasHostError(500, 'atlas/invalid-pricing-file', 'saved price settings are not valid JSON');
  }
  return normalizePriceConfig(parsed);
}

/**
 * Write price settings atomically under the Harness home. The temporary file
 * keeps a partially written settings file from replacing a good one.
 * @param {string} home - absolute DSH home.
 * @param {unknown} input - candidate settings.
 * @returns {Promise<object>} normalized settings that were written.
 */
async function writeJsonAtomic(file, value) {
  priceWriteSequence += 1;
  const temp = `${file}.${process.pid}.${Date.now()}.${priceWriteSequence}.tmp`;
  await mkdir(dirname(file), { recursive: true, mode: 0o700 });
  try {
    await writeFile(temp, `${JSON.stringify(value, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 });
    await rename(temp, file);
  } catch (error) {
    await rm(temp, { force: true }).catch(() => {});
    throw error;
  }
}

export async function writePricingConfig(home, input) {
  const config = normalizePriceConfig(input);
  const file = pricingFilePath(home);
  await writeJsonAtomic(file, config);
  return config;
}

/**
 * Root folder for this plugin's own durable state (tags, notes, pending marks,
 * saved views, recycle-bin metadata, and the append-only audit log).
 * @param {string} [home] - absolute DSH home.
 * @returns {string} absolute directory path.
 */
export function atlasDataDir(home = resolveDshHome()) {
  return join(resolve(home), 'session-atlas');
}

export function atlasStatePath(home = resolveDshHome()) {
  return join(atlasDataDir(home), 'state.json');
}

export function atlasAuditPath(home = resolveDshHome()) {
  return join(atlasDataDir(home), 'audit.jsonl');
}

export function atlasTrashDir(home = resolveDshHome()) {
  return join(atlasDataDir(home), 'trash');
}

function invalidState(message) {
  return new AtlasHostError(500, 'atlas/invalid-state', message);
}

function invalidRequest(message) {
  return new AtlasHostError(400, 'atlas/invalid-request', message);
}

function plainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function parseTagList(input, limit, makeError) {
  if (!Array.isArray(input)) throw makeError('tags must be an array');
  const tags = [];
  const seen = new Set();
  for (const raw of input) {
    if (typeof raw !== 'string') throw makeError('each tag must be a string');
    const name = raw.trim().replace(/\s+/g, ' ');
    if (name.length === 0 || name.length > MAX_TAG_LENGTH || !TAG_NAME_PATTERN.test(name)) {
      throw makeError('tag name is invalid or too long');
    }
    const lower = name.toLowerCase();
    if (seen.has(lower)) continue;
    seen.add(lower);
    tags.push(name);
  }
  if (tags.length > limit) throw makeError(`at most ${limit} tags are allowed`);
  return tags;
}

function shortText(value, maxLength, field, makeError) {
  if (value === undefined || value === null) return '';
  if (typeof value !== 'string') throw makeError(`${field} must be a string`);
  const text = value.trim();
  if (text.length === 0) return '';
  if (text.length > maxLength || !TAG_NAME_PATTERN.test(text)) {
    throw makeError(`${field} is invalid or too long`);
  }
  return text;
}

function viewDate(value, field, makeError) {
  if (value === undefined || value === null || value === '') return '';
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) {
    throw makeError(`${field} must be a YYYY-MM-DD date`);
  }
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    throw makeError(`${field} is not a valid calendar date`);
  }
  return value;
}

function tokenBound(value, field, makeError) {
  if (value === undefined || value === null || value === '') return null;
  const number = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(number) || number < 0 || number > 1e15) {
    throw makeError(`${field} must be a non-negative number`);
  }
  return Math.floor(number);
}

export function emptyAdvancedFilters() {
  return {
    tags: [],
    model: '',
    preset: '',
    datePreset: '',
    from: '',
    to: '',
    minTokens: null,
    maxTokens: null,
    needsMigration: false,
    hasUnpriced: false,
  };
}

export function normalizeAdvancedFilters(input, makeError = invalidRequest) {
  const source = plainObject(input) ? input : {};
  const tags = source.tags === undefined ? [] : parseTagList(source.tags, MAX_TAGS_PER_VIEW, makeError);
  const minTokens = tokenBound(source.minTokens, 'minTokens', makeError);
  const maxTokens = tokenBound(source.maxTokens, 'maxTokens', makeError);
  if (minTokens !== null && maxTokens !== null && minTokens > maxTokens) {
    throw makeError('minTokens must not exceed maxTokens');
  }
  const datePreset = source.datePreset === undefined || source.datePreset === null
    ? ''
    : source.datePreset;
  if (typeof datePreset !== 'string' || (datePreset !== '' && !DATE_PRESET_VALUES.has(datePreset))) {
    throw makeError('datePreset must be one of today, yesterday, 7d, 30d, or 90d');
  }
  const from = datePreset === '' ? viewDate(source.from, 'from', makeError) : '';
  const to = datePreset === '' ? viewDate(source.to, 'to', makeError) : '';
  return {
    tags,
    model: shortText(source.model, 160, 'model', makeError),
    preset: shortText(source.preset, 128, 'preset', makeError),
    datePreset,
    from,
    to,
    minTokens,
    maxTokens,
    needsMigration: source.needsMigration === true,
    hasUnpriced: source.hasUnpriced === true,
  };
}

export function normalizeSavedViewState(input, makeError = invalidRequest) {
  if (!plainObject(input)) throw makeError('view state must be an object');
  const scope = input.scope === undefined ? 'all' : input.scope;
  if (typeof scope !== 'string'
    || (scope !== 'all' && scope !== 'unfiled' && !isSafeWorkspaceId(scope))) {
    throw makeError('view scope is invalid');
  }
  const filter = input.filter === undefined ? 'all' : input.filter;
  if (!FILTER_VALUES.has(filter)) throw makeError('view filter is invalid');
  const sort = input.sort === undefined ? 'recent' : input.sort;
  if (!SORT_VALUES.has(sort)) throw makeError('view sort is invalid');
  const query = input.query === undefined ? '' : input.query;
  if (typeof query !== 'string' || query.length > MAX_VIEW_QUERY_LENGTH) {
    throw makeError('view query is invalid or too long');
  }
  return {
    scope,
    filter,
    sort,
    query,
    advanced: normalizeAdvancedFilters(input.advanced, makeError),
  };
}

function normalizeStoredView(input) {
  if (!plainObject(input) || typeof input.id !== 'string'
    || !/^[A-Za-z0-9-]{8,64}$/.test(input.id)) {
    throw invalidState('saved view id is invalid');
  }
  if (typeof input.name !== 'string' || input.name.trim().length === 0
    || input.name.trim().length > MAX_VIEW_NAME_LENGTH || !TAG_NAME_PATTERN.test(input.name)) {
    throw invalidState('saved view name is invalid');
  }
  if (!Number.isFinite(input.createdAt) || !Number.isFinite(input.updatedAt)) {
    throw invalidState('saved view timestamps are invalid');
  }
  return {
    id: input.id,
    name: input.name.trim(),
    createdAt: input.createdAt,
    updatedAt: input.updatedAt,
    state: normalizeSavedViewState(input.state, invalidState),
  };
}

function safeRelative(value, makeError = invalidState) {
  if (typeof value !== 'string' || value.length === 0 || isAbsolute(value)) {
    throw makeError('trash directory relative path is invalid');
  }
  const parts = value.split(/[\\/]+/);
  if (parts.some(part => part === '' || part === '.' || part === '..')) {
    throw makeError('trash directory relative path is invalid');
  }
  return value;
}

function normalizeStoredTrashEntry(input) {
  if (!plainObject(input) || typeof input.id !== 'string'
    || !/^[A-Za-z0-9-]{8,64}$/.test(input.id)) {
    throw invalidState('trash entry id is invalid');
  }
  if (!isSafeSessionId(input.sessionId)) throw invalidState('trash session id is invalid');
  if (typeof input.title !== 'string' || input.title.length > 500) {
    throw invalidState('trash title is invalid');
  }
  if (!Number.isFinite(input.movedAt) || input.movedAt < 0) {
    throw invalidState('trash movedAt is invalid');
  }
  if (!Array.isArray(input.dirs) || input.dirs.length === 0 || input.dirs.length > 32) {
    throw invalidState('trash directories are invalid');
  }
  const dirs = input.dirs.map((dir) => {
    if (!plainObject(dir) || typeof dir.root !== 'string' || !isAbsolute(dir.root)) {
      throw invalidState('trash directory root is invalid');
    }
    if (typeof dir.blob !== 'string' || !/^\d+$/.test(dir.blob)) {
      throw invalidState('trash directory blob is invalid');
    }
    return { root: dir.root, relative: safeRelative(dir.relative), blob: dir.blob };
  });
  if (input.workspaceId !== null && input.workspaceId !== undefined
    && !isSafeWorkspaceId(input.workspaceId)) {
    throw invalidState('trash workspace id is invalid');
  }
  if (input.nextSessionId !== null && input.nextSessionId !== undefined
    && !isSafeSessionId(input.nextSessionId)) {
    throw invalidState('trash next session id is invalid');
  }
  if (!Number.isFinite(input.workspaceIndex) || input.workspaceIndex < 0) {
    throw invalidState('trash workspace index is invalid');
  }
  if (typeof input.workspaceTitle !== 'string' || input.workspaceTitle.length > 300) {
    throw invalidState('trash workspace title is invalid');
  }
  if (typeof input.workspacePath !== 'string' || input.workspacePath.length > 4096) {
    throw invalidState('trash workspace path is invalid');
  }
  return {
    id: input.id,
    sessionId: input.sessionId,
    title: input.title,
    movedAt: input.movedAt,
    dirs,
    workspaceId: input.workspaceId ?? null,
    workspaceTitle: input.workspaceTitle,
    workspacePath: input.workspacePath,
    workspaceIndex: Math.floor(input.workspaceIndex),
    nextSessionId: input.nextSessionId ?? null,
    archived: input.archived === true,
    pinned: input.pinned === true,
  };
}

function normalizeStoredNotes(input) {
  if (input === undefined) return {};
  if (!plainObject(input)) throw invalidState('notes must be an object');
  const entries = [];
  for (const [sessionId, value] of Object.entries(input)) {
    if (!isSafeSessionId(sessionId)) throw invalidState('noted session id is invalid');
    if (!plainObject(value)) throw invalidState('note entry is invalid');
    if (!Number.isFinite(value.updatedAt) || value.updatedAt < 0) {
      throw invalidState('note timestamp is invalid');
    }
    const text = normalizeNoteText(value.text, invalidState);
    if (text.length === 0) throw invalidState('note text must not be empty');
    entries.push([sessionId, { text, updatedAt: value.updatedAt }]);
  }
  return Object.fromEntries(entries);
}

function normalizeStoredPending(input) {
  if (input === undefined) return {};
  if (!plainObject(input)) throw invalidState('pending marks must be an object');
  const entries = [];
  for (const [sessionId, value] of Object.entries(input)) {
    if (!isSafeSessionId(sessionId)) throw invalidState('pending session id is invalid');
    if (!plainObject(value) || !Number.isFinite(value.markedAt) || value.markedAt < 0) {
      throw invalidState('pending mark is invalid');
    }
    entries.push([sessionId, { markedAt: value.markedAt }]);
  }
  return Object.fromEntries(entries);
}

/**
 * Validate and normalize the complete plugin state. State errors fail closed:
 * an unreadable state file must never look like an empty recycle bin.
 */
export function normalizeAtlasState(input) {
  if (!plainObject(input) || input.version !== ATLAS_STATE_VERSION) {
    throw invalidState('unsupported or missing atlas state version');
  }
  if (!plainObject(input.tags)) throw invalidState('tags must be an object');
  const tags = {};
  for (const [sessionId, value] of Object.entries(input.tags)) {
    if (!isSafeSessionId(sessionId)) throw invalidState('tagged session id is invalid');
    tags[sessionId] = parseTagList(value, MAX_TAGS_PER_SESSION, invalidState);
  }
  if (!Array.isArray(input.views) || input.views.length > MAX_VIEWS) {
    throw invalidState('saved views are invalid');
  }
  const views = input.views.map(normalizeStoredView);
  if (new Set(views.map(view => view.name.toLowerCase())).size !== views.length) {
    throw invalidState('saved view names must be unique');
  }
  if (!Array.isArray(input.trash) || input.trash.length > MAX_TRASH_ENTRIES) {
    throw invalidState('recycle bin is invalid');
  }
  const trash = input.trash.map(normalizeStoredTrashEntry);
  if (new Set(trash.map(entry => entry.id)).size !== trash.length
    || new Set(trash.map(entry => entry.sessionId)).size !== trash.length) {
    throw invalidState('recycle bin entries must be unique');
  }
  const notes = normalizeStoredNotes(input.notes);
  const pending = normalizeStoredPending(input.pending);
  return { version: ATLAS_STATE_VERSION, tags, views, trash, notes, pending };
}

export function emptyAtlasState() {
  return {
    version: ATLAS_STATE_VERSION,
    tags: {},
    views: [],
    trash: [],
    notes: {},
    pending: {},
  };
}

export async function readAtlasState(home = resolveDshHome()) {
  let raw;
  try {
    raw = await readFile(atlasStatePath(home), 'utf8');
  } catch (error) {
    if (error && error.code === 'ENOENT') return emptyAtlasState();
    throw error;
  }
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw invalidState('saved atlas state is not valid JSON');
  }
  return normalizeAtlasState(parsed);
}

export async function writeAtlasState(home, input) {
  const state = normalizeAtlasState(input);
  await writeJsonAtomic(atlasStatePath(home), state);
  return state;
}

export function publicAtlasState(state) {
  const normalized = normalizeAtlasState(state);
  return {
    tags: Object.fromEntries(Object.entries(normalized.tags).map(([id, tags]) => [id, [...tags]])),
    views: normalized.views.map(view => ({
      ...view,
      state: {
        ...view.state,
        advanced: { ...view.state.advanced, tags: [...view.state.advanced.tags] },
      },
    })),
    trash: normalized.trash.map(({ dirs, ...entry }) => ({ ...entry })),
    notes: Object.fromEntries(Object.entries(normalized.notes).map(([id, note]) => [id, { ...note }])),
    pending: Object.fromEntries(Object.entries(normalized.pending).map(([id, mark]) => [id, { ...mark }])),
  };
}

export function normalizeTagUpdates(input) {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_SESSION_BATCH) {
    throw invalidRequest('updates must be a non-empty array within the batch limit');
  }
  const updates = [];
  const seen = new Set();
  for (const update of input) {
    if (!plainObject(update) || !isSafeSessionId(update.sessionId)) {
      throw invalidRequest('update session id is invalid');
    }
    if (seen.has(update.sessionId)) throw invalidRequest('duplicate session id in tag updates');
    seen.add(update.sessionId);
    updates.push({
      sessionId: update.sessionId,
      tags: parseTagList(update.tags, MAX_TAGS_PER_SESSION, invalidRequest),
    });
  }
  return updates;
}

export function applyTagUpdates(state, updates) {
  for (const update of updates) {
    if (update.tags.length === 0) delete state.tags[update.sessionId];
    else state.tags[update.sessionId] = update.tags;
  }
  return state;
}

/**
 * Normalize one session note. Line breaks are kept, outer whitespace is
 * trimmed, and an empty result means the note should be removed.
 */
export function normalizeNoteText(value, makeError = invalidRequest) {
  if (typeof value !== 'string') throw makeError('note text must be a string');
  const text = value.replace(/\r\n?/g, '\n').trim();
  if (text.length === 0) return '';
  if (text.length > MAX_NOTE_LENGTH || NOTE_CONTROL_PATTERN.test(text)) {
    throw makeError(`note text is invalid or longer than ${MAX_NOTE_LENGTH} characters`);
  }
  return text;
}

export function normalizeNoteUpdate(input) {
  if (!plainObject(input) || !isSafeSessionId(input.sessionId)) {
    throw invalidRequest('note session id is invalid');
  }
  return {
    sessionId: input.sessionId,
    text: normalizeNoteText(input.text, invalidRequest),
  };
}

export function applyNoteUpdate(state, update, now = Date.now()) {
  if (!plainObject(state.notes)) state.notes = {};
  if (!update.text) delete state.notes[update.sessionId];
  else state.notes[update.sessionId] = { text: update.text, updatedAt: now };
  return state;
}

export function normalizePendingUpdates(input) {
  if (!Array.isArray(input) || input.length === 0 || input.length > MAX_SESSION_BATCH) {
    throw invalidRequest('pending updates must be a non-empty array within the batch limit');
  }
  const updates = [];
  const seen = new Set();
  for (const update of input) {
    if (!plainObject(update) || !isSafeSessionId(update.sessionId)) {
      throw invalidRequest('pending update session id is invalid');
    }
    if (typeof update.pending !== 'boolean') {
      throw invalidRequest('pending must be a boolean');
    }
    if (seen.has(update.sessionId)) {
      throw invalidRequest('duplicate session id in pending updates');
    }
    seen.add(update.sessionId);
    updates.push({ sessionId: update.sessionId, pending: update.pending });
  }
  return updates;
}

export function applyPendingUpdates(state, updates, now = Date.now()) {
  if (!plainObject(state.pending)) state.pending = {};
  for (const update of updates) {
    if (!update.pending) {
      delete state.pending[update.sessionId];
    } else if (!state.pending[update.sessionId]) {
      // Keep the first marked time when the same session is marked again.
      state.pending[update.sessionId] = { markedAt: now };
    }
  }
  return state;
}

export function saveViewInState(state, input) {
  if (!plainObject(input)) throw invalidRequest('view must be an object');
  if (typeof input.name !== 'string') throw invalidRequest('view name must be a string');
  const name = input.name.trim();
  if (name.length === 0 || name.length > MAX_VIEW_NAME_LENGTH || !TAG_NAME_PATTERN.test(name)) {
    throw invalidRequest(`view name must be 1-${MAX_VIEW_NAME_LENGTH} characters`);
  }
  const id = input.id === undefined || input.id === null || input.id === ''
    ? null
    : input.id;
  if (id !== null && (typeof id !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(id))) {
    throw invalidRequest('view id is invalid');
  }
  const viewState = normalizeSavedViewState(input.state, invalidRequest);
  const duplicate = state.views.find(view => view.name.toLowerCase() === name.toLowerCase()
    && (id === null || view.id !== id));
  if (duplicate) {
    throw new AtlasHostError(409, 'atlas/view-duplicate', 'a saved view with that name already exists');
  }
  const now = Date.now();
  if (id !== null) {
    const index = state.views.findIndex(view => view.id === id);
    if (index < 0) throw new AtlasHostError(404, 'atlas/view-not-found', 'saved view does not exist');
    const existing = state.views[index];
    const updated = { ...existing, name, state: viewState, updatedAt: now };
    state.views[index] = updated;
    return updated;
  }
  if (state.views.length >= MAX_VIEWS) {
    throw new AtlasHostError(409, 'atlas/view-limit', `at most ${MAX_VIEWS} saved views are allowed`);
  }
  const created = { id: randomUUID(), name, createdAt: now, updatedAt: now, state: viewState };
  state.views.push(created);
  return created;
}

export function deleteViewInState(state, id) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(id)) {
    throw invalidRequest('view id is invalid');
  }
  const index = state.views.findIndex(view => view.id === id);
  if (index < 0) throw new AtlasHostError(404, 'atlas/view-not-found', 'saved view does not exist');
  state.views.splice(index, 1);
  return state;
}

/**
 * Serialized owner of state.json and audit.jsonl. All mutations run one at a
 * time, read the latest validated state, and atomically replace the file.
 */
export class AtlasDataStore {
  constructor(home = resolveDshHome()) {
    this.home = resolve(home);
    this.stateChain = Promise.resolve();
    this.auditChain = Promise.resolve();
  }

  async readState() {
    return readAtlasState(this.home);
  }

  async publicState() {
    return publicAtlasState(await this.readState());
  }

  async update(mutator) {
    const previous = this.stateChain;
    let release;
    this.stateChain = new Promise((resolvePromise) => { release = resolvePromise; });
    await previous.catch(() => {});
    try {
      const state = await readAtlasState(this.home);
      const result = await mutator(state);
      const normalized = normalizeAtlasState(state);
      await writeAtlasState(this.home, normalized);
      return { state: normalized, result };
    } finally {
      release();
    }
  }

  async appendAudit(entry) {
    const previous = this.auditChain;
    let release;
    this.auditChain = new Promise((resolvePromise) => { release = resolvePromise; });
    await previous.catch(() => {});
    try {
      await mkdir(atlasDataDir(this.home), { recursive: true, mode: 0o700 });
      await appendFile(atlasAuditPath(this.home), `${JSON.stringify(entry)}\n`, {
        encoding: 'utf8',
        mode: 0o600,
      });
    } finally {
      release();
    }
  }

  async listAudit(limit = DEFAULT_AUDIT_LIMIT) {
    let raw;
    try {
      raw = await readFile(atlasAuditPath(this.home), 'utf8');
    } catch (error) {
      if (error && error.code === 'ENOENT') return { entries: [], total: 0 };
      throw error;
    }
    const entries = [];
    for (const line of raw.split('\n')) {
      if (!line.trim()) continue;
      try {
        const entry = JSON.parse(line);
        if (plainObject(entry) && typeof entry.action === 'string' && typeof entry.time === 'number') {
          entries.push(entry);
        }
      } catch {
        // A torn or manually edited line is skipped; the rest stays readable.
      }
    }
    const safeLimit = Number.isInteger(limit) && limit > 0
      ? Math.min(limit, MAX_AUDIT_LIMIT)
      : DEFAULT_AUDIT_LIMIT;
    return { entries: entries.slice(-safeLimit).reverse(), total: entries.length };
  }
}

/**
 * Locate every session directory for one id across the configured storage
 * roots and the Harness-home default.
 * @param {readonly string[]} roots - project-session roots to scan.
 * @param {string} sessionId - session identity.
 * @returns {Promise<string[]>} matching session directories.
 */
export async function findSessionDirs(roots, sessionId) {
  if (!isSafeSessionId(sessionId)) return [];
  const found = [];
  for (const root of new Set(roots)) {
    let projects;
    try {
      projects = await readdir(root, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const project of projects) {
      if (!project.isDirectory()) continue;
      const candidate = join(root, project.name, sessionId);
      try {
        if ((await stat(candidate)).isDirectory()) found.push(candidate);
      } catch {
        // Not this project.
      }
    }
  }
  return found;
}

/**
 * Remove session directories, then prune empty project directories left behind.
 * @param {readonly string[]} dirs - session directories to remove.
 * @returns {Promise<{ removed: string[], errors: Array<{ path: string, message: string }> }>} removal report.
 */
export async function removeSessionDirs(dirs) {
  const removed = [];
  const errors = [];
  for (const dir of dirs) {
    try {
      await rm(dir, { recursive: true, force: true });
      removed.push(dir);
    } catch (error) {
      errors.push({ path: dir, message: error instanceof Error ? error.message : String(error) });
    }
  }
  for (const parent of new Set(dirs.map(dir => dirname(dir)))) {
    try {
      // rmdir removes only an empty directory, so another session is never disturbed.
      await rmdir(parent);
    } catch {
      // Not empty, already gone, or not removable; harmless either way.
    }
  }
  return { removed, errors };
}

/**
 * List the live fibers that can own effects in this runtime.
 * @param {any} ctx - the Host context.
 * @returns {Set<any>} unique fibers.
 */
function collectFibers(ctx) {
  const fibers = new Set();
  const add = (fiber) => {
    if (fiber) fibers.add(fiber);
  };
  const addRegistry = (registry) => {
    if (!registry || typeof registry.values !== 'function') return;
    try {
      for (const runtime of registry.values()) {
        const list = runtime && runtime.fibers;
        if (!list) continue;
        try {
          for (const fiber of list) add(fiber);
        } catch {
          // A partially torn-down runtime; skip it.
        }
      }
    } catch {
      // Registry unavailable during teardown.
    }
  };
  try { addRegistry(ctx.registry); } catch { /* ignore */ }
  try {
    const rootContext = ctx[ROOT_CONTEXT];
    if (rootContext) {
      addRegistry(rootContext.registry);
      add(rootContext.fiber);
    }
  } catch { /* ignore */ }
  try { add(ctx.fiber); } catch { /* ignore */ }
  return fibers;
}

/**
 * Find the lifecycle-effect disposer that tears down one live Agent.
 *
 * AgentLoop registers `agentLoop.lifecycle(<sessionId>)` on its owner context;
 * disposing that effect runs the exact same teardown as `AgentHandle.dispose()`
 * (stop the loop, unregister, detach the Session, unwind the Agent scope).
 * Cordis keeps the effect metadata on each disposer under its effect symbol,
 * so a label scan finds the exact lifecycle without touching unrelated Agents.
 *
 * @param {any} ctx - Host context.
 * @param {string} sessionId - Agent identity.
 * @returns {Array<() => unknown>} matching disposers.
 */
export function findLifecycleDisposers(ctx, sessionId) {
  const target = `agentLoop.lifecycle(${sessionId})`;
  const found = [];
  for (const fiber of collectFibers(ctx)) {
    const disposables = fiber && fiber._disposables;
    if (!disposables || typeof disposables[Symbol.iterator] !== 'function') continue;
    try {
      for (const disposer of disposables) {
        if (typeof disposer !== 'function') continue;
        const meta = disposer[EFFECT_META];
        if (meta && meta.label === target) found.push(disposer);
      }
    } catch {
      // A disposable list mutating during teardown; ignore that fiber.
    }
  }
  return found;
}

/**
 * Read a durable session header from the shapes returned by different
 * persistence-service cohorts.
 * @param {any} item - one list entry.
 * @returns {any | undefined} the header, when recognizable.
 */
function headerOf(item) {
  if (!item) return undefined;
  if (typeof item.id === 'string') return item;
  if (item.header && typeof item.header.id === 'string') return item.header;
  return undefined;
}

/**
 * Normalize a request's session list, rejecting unsafe or excessive input.
 * @param {unknown} input - request sessionIds.
 * @returns {string[]} unique safe ids.
 */
export function normalizeSessionIds(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw new AtlasHostError(400, 'atlas/invalid-request', 'sessionIds must be a non-empty array');
  }
  if (input.length > MAX_SESSION_BATCH) {
    throw new AtlasHostError(400, 'atlas/too-many-sessions', `at most ${MAX_SESSION_BATCH} sessions can be deleted at once`);
  }
  const unique = [];
  const seen = new Set();
  for (const raw of input) {
    if (!isSafeSessionId(raw)) {
      throw new AtlasHostError(400, 'atlas/invalid-request', 'invalid session id');
    }
    if (!seen.has(raw)) {
      seen.add(raw);
      unique.push(raw);
    }
  }
  return unique;
}

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

function isSafeRelativePath(value) {
  if (typeof value !== 'string' || value.length === 0 || isAbsolute(value)) return false;
  const parts = value.split(/[\\/]+/);
  return parts.every(part => part !== '' && part !== '.' && part !== '..');
}

function resolveStoredTarget(root, relativePath) {
  const absoluteRoot = resolve(root);
  if (!isSafeRelativePath(relativePath)) throw invalidState('stored session path is invalid');
  const target = resolve(absoluteRoot, relativePath);
  const rel = relative(absoluteRoot, target);
  if (!rel || rel === '..' || rel.startsWith(`..${sep}`) || isAbsolute(rel)) {
    throw invalidState('stored session path escapes its root');
  }
  return target;
}

export function normalizeEntryIds(input) {
  if (!Array.isArray(input) || input.length === 0) {
    throw invalidRequest('entryIds must be a non-empty array');
  }
  if (input.length > MAX_SESSION_BATCH) {
    throw new AtlasHostError(400, 'atlas/too-many-sessions', `at most ${MAX_SESSION_BATCH} entries are allowed`);
  }
  const ids = [];
  for (const value of input) {
    if (typeof value !== 'string' || !/^[A-Za-z0-9-]{8,64}$/.test(value)) {
      throw invalidRequest('invalid recycle-bin entry id');
    }
    if (!ids.includes(value)) ids.push(value);
  }
  return ids;
}

async function movePath(source, target) {
  await mkdir(dirname(target), { recursive: true });
  try {
    await rename(source, target);
    return;
  } catch (error) {
    if (!error || error.code !== 'EXDEV') throw error;
  }
  try {
    await cp(source, target, {
      recursive: true,
      errorOnExist: true,
      force: false,
      preserveTimestamps: true,
    });
  } catch (error) {
    await rm(target, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
  try {
    await rm(source, { recursive: true, force: true });
  } catch (error) {
    await rm(target, { recursive: true, force: true }).catch(() => {});
    throw error;
  }
}

/** Deletion engine shared by the HTTP route and the provided Host service. */
export class AtlasDeletionEngine {
  /**
   * @param {any} ctx - the Host context carrying Workspace and Session services.
   * @param {AtlasDataStore} [store] - durable tag, view, trash, and audit store.
   */
  constructor(ctx, store) {
    this.ctx = ctx;
    this.dshHome = resolveDshHome();
    this.store = store || new AtlasDataStore(this.dshHome);
  }

  warn(message, ...args) {
    try {
      this.ctx.logger?.warn?.(message, ...args);
    } catch {
      // Logging must never fail a deletion path.
    }
  }

  /** @returns {any} the live Agent registry, when present. */
  agents() {
    try {
      return this.ctx.get('agents');
    } catch {
      return undefined;
    }
  }

  /** @returns {any} the live Session store, when present. */
  sessions() {
    try {
      return this.ctx.get('sessions');
    } catch {
      return undefined;
    }
  }

  /** @returns {string[]} configured JSONL root plus the Harness-home default. */
  sessionsRoots() {
    const roots = new Set();
    try {
      const configured = this.ctx.sessionPersistence?.config?.root;
      if (typeof configured === 'string' && configured.trim() !== '') roots.add(resolve(configured));
    } catch {
      // Optional private configuration; the Harness-home default below still applies.
    }
    roots.add(join(this.dshHome, 'sessions'));
    return [...roots];
  }

  /** @returns {Promise<Map<string, any>>} stored headers by Session id. */
  async storedHeaders() {
    const headers = new Map();
    try {
      const entries = await this.ctx.sessionPersistence.list();
      if (Array.isArray(entries)) {
        for (const entry of entries) {
          const header = headerOf(entry);
          if (header) headers.set(header.id, header);
        }
      }
    } catch (error) {
      this.warn('session-atlas: could not read stored session headers: %s', errorMessage(error));
    }
    return headers;
  }

  /**
   * Ask every archive-admission provider whether this Session still has work.
   * @param {string} sessionId - session to inspect.
   * @returns {Promise<any[]>} active work families.
   */
  async activityFor(sessionId) {
    if (typeof this.ctx.waterfall !== 'function') return [];
    try {
      const activity = await this.ctx.waterfall(
        'workspace/session-activity',
        { sessionId },
        () => Promise.resolve([]),
      );
      return Array.isArray(activity) ? activity : [];
    } catch (error) {
      this.warn('session-atlas: activity probe failed for %s: %s', sessionId, errorMessage(error));
      return [];
    }
  }

  /**
   * The Session store's detach callback for a live Session, when it exposes
   * the entry capability. This is only a fallback for unusual Session objects
   * that have no Agent to dispose.
   * @param {any} store - live Session store.
   * @param {any} session - live Session.
   * @returns {(() => void) | undefined} detach callback.
   */
  entryDetach(store, session) {
    try {
      if (!store || typeof store.liveEntryFor !== 'function') return undefined;
      const entry = store.liveEntryFor(session);
      if (!entry || typeof entry.detach !== 'function') return undefined;
      return () => entry.detach();
    } catch {
      return undefined;
    }
  }

  /**
   * Build a complete, side-effect-free plan for one Session.
   * @param {string} sessionId - session to inspect.
   * @param {Map<string, any>} headers - stored headers.
   * @returns {Promise<any>} plan with issues.
   */
  async planSession(sessionId, headers) {
    let agent;
    try {
      const registry = this.agents();
      agent = registry && typeof registry.get === 'function' ? registry.get(sessionId) : undefined;
    } catch {
      agent = undefined;
    }
    let liveSession;
    const store = this.sessions();
    try {
      liveSession = store && typeof store.get === 'function' ? store.get(sessionId) : undefined;
    } catch {
      liveSession = undefined;
    }
    const issues = [];
    if (agent && agent.status !== 'idle') {
      issues.push('busy');
    } else {
      const activity = await this.activityFor(sessionId);
      if (activity.length > 0) issues.push('busy');
    }
    const dirs = await findSessionDirs(this.sessionsRoots(), sessionId);
    const disposers = agent ? findLifecycleDisposers(this.ctx, sessionId) : [];
    const fallbackDetach = liveSession ? this.entryDetach(store, liveSession) : undefined;
    if ((agent || liveSession) && disposers.length === 0 && fallbackDetach === undefined) {
      issues.push('live');
    }
    const stored = headers.has(sessionId);
    if (dirs.length === 0 && !agent && !liveSession && stored) {
      // A stored Session without a JSONL project directory belongs to another
      // persistence backend (for example SQLite) that this remover cannot edit.
      issues.push('storage');
    }
    return {
      id: sessionId,
      agent,
      liveSession,
      dirs,
      disposers,
      fallbackDetach,
      stored,
      issues,
    };
  }

  /**
   * Refuse a batch before any write when a Session is busy, live-but-unremovable,
   * or stored in a layout this Host half cannot delete.
   * @param {string[]} ids - normalized session ids.
   * @returns {Promise<any[]>} deletion plans.
   */
  async preflight(ids) {
    const headers = await this.storedHeaders();
    const plans = [];
    for (const id of ids) plans.push(await this.planSession(id, headers));
    const busy = plans.filter(plan => plan.issues.includes('busy')).map(plan => plan.id);
    if (busy.length > 0) {
      throw new AtlasHostError(
        409,
        'atlas/session-busy',
        `${busy.length} session(s) still have running work`,
        { sessionIds: busy },
      );
    }
    const live = plans.filter(plan => plan.issues.includes('live')).map(plan => plan.id);
    if (live.length > 0) {
      throw new AtlasHostError(
        409,
        'atlas/live-session',
        `${live.length} live session(s) could not be taken offline`,
        { sessionIds: live },
      );
    }
    const storage = plans.filter(plan => plan.issues.includes('storage')).map(plan => plan.id);
    if (storage.length > 0) {
      throw new AtlasHostError(
        501,
        'atlas/unsupported-storage',
        `${storage.length} stored session(s) are not in a removable JSONL layout`,
        { sessionIds: storage },
      );
    }
    return plans;
  }

  /**
   * Take one live Agent/Session offline. The lifecycle disposer is the exact
   * AgentHandle teardown; when it is unavailable for an unusual Agent, the
   * Session store detach is the safe fallback (the idle Agent then remains
   * until the Agent loop unloads).
   * @param {any} plan - preflight plan.
   * @returns {Promise<void>}
   */
  async disposeLive(plan) {
    const id = plan.id;
    let clean = false;
    if (plan.disposers.length > 0) {
      for (const disposer of plan.disposers) {
        const result = disposer();
        if (result && typeof result.then === 'function') await result;
      }
      clean = true;
    } else if (plan.fallbackDetach) {
      plan.fallbackDetach();
    }
    const store = this.sessions();
    let live = store && typeof store.get === 'function' ? store.get(id) : undefined;
    if (live) {
      const detach = this.entryDetach(store, live);
      if (detach) {
        detach();
        live = store.get(id);
      }
    }
    if (live) throw new Error(`session "${id}" remained live after teardown`);
    if (clean) {
      let agent;
      try {
        const registry = this.agents();
        agent = registry && typeof registry.get === 'function' ? registry.get(id) : undefined;
      } catch {
        agent = undefined;
      }
      if (agent) throw new Error(`agent "${id}" remained registered after teardown`);
    }
  }

  /**
   * Drop the projection-cache row and its per-session file.
   * @param {string} sessionId - session identity.
   * @returns {Promise<void>}
   */
  async dropProjectionCache(sessionId) {
    try {
      const cache = this.ctx.get('sessionProjectionCache');
      const table = cache && typeof cache.requireTable === 'function' ? cache.requireTable() : undefined;
      if (table && typeof table.delete === 'function') await table.delete(sessionId);
    } catch (error) {
      this.warn('session-atlas: projection-cache row removal failed for %s: %s', sessionId, errorMessage(error));
    }
    const file = join(this.dshHome, 'storages', 'session_projcache', 'sessions', `${sessionId}.json`);
    try {
      await rm(file, { force: true });
    } catch (error) {
      this.warn('session-atlas: projection-cache file removal failed for %s: %s', sessionId, errorMessage(error));
    }
  }

  /**
   * Rebuild a missing cold-list projection cache after a restore. Trash now
   * keeps the cache, but sessions restored by earlier versions may have lost
   * it; preparing the observed data and checkpointing it restores the title
   * and list hints without opening a conversation or making a model request.
   * @param {string} sessionId - restored cold session identity.
   * @returns {Promise<boolean>} whether a cache was already present or written.
   */
  async rehydrateSessionProjectionCache(sessionId) {
    try {
      const sessionQuery = this.ctx.get('sessionQuery');
      const sessions = this.ctx.get('sessions');
      const cache = this.ctx.get('sessionProjectionCache');
      if (!sessionQuery || typeof sessionQuery.observeSession !== 'function'
        || !sessions || typeof sessions.prepare !== 'function'
        || !cache || typeof cache.write !== 'function') {
        return false;
      }
      const persistence = this.ctx.sessionPersistence;
      if (persistence && typeof persistence.stat === 'function'
        && typeof cache.checkpointRowsForHeader === 'function') {
        const snapshot = await persistence.stat(sessionId);
        if (snapshot && cache.checkpointRowsForHeader(snapshot.header)) return true;
      }
      let observation;
      try {
        observation = await sessionQuery.observeSession(sessionId, { projectionMode: 'all' });
        const session = sessions.prepare(observation.data, { mode: 'restore' });
        await cache.write(session);
        return true;
      } finally {
        if (observation && typeof observation[Symbol.dispose] === 'function') {
          try {
            observation[Symbol.dispose]();
          } catch {
            // Best-effort release of the prepared observation.
          }
        }
      }
    } catch (error) {
      this.warn('session-atlas: projection-cache rehydration failed for %s: %s',
        sessionId, errorMessage(error));
      return false;
    }
  }

  /**
   * Read every raw accounted session id from one Workspace entity.
   * @param {any} entity - Workspace entity.
   * @returns {string[]} accounted session ids.
   */
  workspaceSessionIds(entity) {
    try {
      const record = entity && entity.record;
      if (record && Array.isArray(record.sessionIds)) return [...record.sessionIds];
    } catch {
      // Fall through to the public view.
    }
    try {
      const ids = entity && entity.sessionIds;
      if (ids && typeof ids[Symbol.iterator] === 'function') return [...ids];
    } catch {
      // No view available.
    }
    return [];
  }

  /**
   * All Workspace entities currently known to the registry.
   * @returns {any[]} entities.
   */
  registryEntities() {
    const registry = this.ctx.workspaceRegistry;
    if (!registry) return [];
    try {
      const map = registry.entities;
      if (map && typeof map.values === 'function') return [...map.values()];
    } catch {
      // Fall through to the public list.
    }
    try {
      if (typeof registry.list === 'function') return [...registry.list()];
    } catch {
      // Registry unavailable.
    }
    return [];
  }

  /**
   * Remove one Session from every Workspace account and from the registry's
   * archive/pin sets. Workspace accounts are raw records here because the log
   * has already been removed and the public view prunes missing Sessions.
   * @param {string} sessionId - session identity.
   * @returns {Promise<void>}
   */
  async detachFromWorkspaceRegistry(sessionId) {
    const registry = this.ctx.workspaceRegistry;
    if (!registry) return;
    const work = async () => {
      for (const entity of this.registryEntities()) {
        let ids;
        try {
          ids = this.workspaceSessionIds(entity);
        } catch {
          ids = [];
        }
        if (!ids.includes(sessionId)) continue;
        try {
          if (typeof entity.detachSession === 'function') await entity.detachSession(sessionId);
        } catch (error) {
          this.warn('session-atlas: detach %s from workspace %s failed: %s', sessionId, entity?.id, errorMessage(error));
        }
      }
      let state;
      try {
        state = typeof registry.requireState === 'function' ? registry.requireState() : undefined;
      } catch {
        state = undefined;
      }
      if (!state) return;
      const next = { ...state };
      let changed = false;
      if (Array.isArray(state.archivedSessionIds) && state.archivedSessionIds.includes(sessionId)) {
        next.archivedSessionIds = state.archivedSessionIds.filter(id => id !== sessionId);
        changed = true;
      }
      if (Array.isArray(state.pinnedSessionIds) && state.pinnedSessionIds.includes(sessionId)) {
        next.pinnedSessionIds = state.pinnedSessionIds.filter(id => id !== sessionId);
        changed = true;
      }
      if (state.archivedTitles && typeof state.archivedTitles === 'object'
        && Object.prototype.hasOwnProperty.call(state.archivedTitles, sessionId)) {
        const titles = { ...state.archivedTitles };
        delete titles[sessionId];
        next.archivedTitles = titles;
        changed = true;
      }
      if (changed && typeof registry.setState === 'function') await registry.setState(next);
    };
    try {
      if (typeof registry.enqueueOperation === 'function') await registry.enqueueOperation(work);
      else await work();
    } catch (error) {
      this.warn('session-atlas: workspace accounting cleanup failed for %s: %s', sessionId, errorMessage(error));
    }
  }

  /**
   * Delete one planned Session.
   * @param {any} plan - preflight plan.
   * @returns {Promise<void>}
   */
  async deletePlan(plan) {
    const id = plan.id;
    const wasLive = Boolean(plan.agent || plan.liveSession);
    if (wasLive) await this.disposeLive(plan);
    await this.dropProjectionCache(id);
    if (plan.dirs.length > 0) {
      const removal = await removeSessionDirs(plan.dirs);
      if (removal.errors.length > 0) {
        const failure = new Error('one or more session log directories could not be removed');
        failure.code = 'atlas/delete-failed';
        failure.details = { sessionId: id, errors: removal.errors };
        throw failure;
      }
    }
    await this.detachFromWorkspaceRegistry(id);
    if (!wasLive) {
      try {
        this.ctx.emit?.('api-session/removed', id);
      } catch (error) {
        this.warn('session-atlas: removal notification failed for %s: %s', id, errorMessage(error));
      }
    }
  }

  async safeAudit(entry) {
    try {
      await this.store.appendAudit({
        id: randomUUID(),
        time: Date.now(),
        ...entry,
      });
      return true;
    } catch (error) {
      this.warn('session-atlas: audit append failed: %s', errorMessage(error));
      return false;
    }
  }

  async removeSessionMetadataFor(sessionIds) {
    const ids = sessionIds.filter(isSafeSessionId);
    if (ids.length === 0) return;
    try {
      await this.store.update((state) => {
        for (const id of ids) {
          delete state.tags[id];
          delete state.notes[id];
          delete state.pending[id];
        }
      });
    } catch (error) {
      this.warn('session-atlas: session metadata cleanup failed: %s', errorMessage(error));
    }
  }

  async sessionTitle(sessionId) {
    try {
      const query = this.ctx.get('sessionQuery');
      if (query && typeof query.readTitle === 'function') {
        const snapshot = await query.readTitle(sessionId);
        const title = snapshot && typeof snapshot.title === 'string' ? snapshot.title.trim() : '';
        if (title) return title.slice(0, 500);
      }
    } catch {
      // A title is display metadata only; fall back to the session id.
    }
    return sessionId.slice(0, 500);
  }

  workspaceSnapshotFor(sessionId) {
    const registry = this.ctx.workspaceRegistry;
    let entity = null;
    let ids = [];
    let index = -1;
    for (const candidate of this.registryEntities()) {
      const list = this.workspaceSessionIds(candidate);
      const at = list.indexOf(sessionId);
      if (at >= 0) {
        entity = candidate;
        ids = list;
        index = at;
        break;
      }
    }
    let state;
    try {
      state = registry && typeof registry.requireState === 'function' ? registry.requireState() : undefined;
    } catch {
      state = undefined;
    }
    return {
      workspaceId: entity && typeof entity.id === 'string' ? entity.id : null,
      workspaceTitle: entity && typeof entity.title === 'string' ? entity.title.slice(0, 300) : '',
      workspacePath: entity && typeof entity.path === 'string' ? entity.path.slice(0, 4096) : '',
      workspaceIndex: index >= 0 ? index : 0,
      nextSessionId: index >= 0 && index + 1 < ids.length && isSafeSessionId(ids[index + 1])
        ? ids[index + 1]
        : null,
      archived: Boolean(state && Array.isArray(state.archivedSessionIds)
        && state.archivedSessionIds.includes(sessionId)),
      pinned: Boolean(state && Array.isArray(state.pinnedSessionIds)
        && state.pinnedSessionIds.includes(sessionId)),
    };
  }

  async moveSessionDirsToTrash(dirs, entryId) {
    const entryDir = join(atlasTrashDir(this.dshHome), entryId);
    const roots = this.sessionsRoots().map(root => resolve(root));
    const moved = [];
    try {
      await mkdir(entryDir, { recursive: true, mode: 0o700 });
      for (const dir of dirs) {
        const source = resolve(dir);
        let matchedRoot = null;
        let relativePath = null;
        for (const root of roots) {
          const rel = relative(root, source);
          if (rel !== '' && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)) {
            matchedRoot = root;
            relativePath = rel;
            break;
          }
        }
        if (!matchedRoot || relativePath === null || !isSafeRelativePath(relativePath)) {
          throw new AtlasHostError(400, 'atlas/unsupported-storage',
            'a session directory is outside the configured session roots');
        }
        const blob = String(moved.length);
        const blobPath = join(entryDir, blob);
        await movePath(source, blobPath);
        moved.push({
          root: matchedRoot,
          relative: relativePath,
          blob,
          source,
          blobPath,
        });
      }
      for (const item of moved) {
        try {
          await rmdir(dirname(item.source));
        } catch {
          // The project directory still holds other sessions or is already gone.
        }
      }
      return moved.map(({ source, blobPath, ...rest }) => rest);
    } catch (error) {
      for (const item of [...moved].reverse()) {
        try {
          await movePath(item.blobPath, item.source);
        } catch (rollbackError) {
          this.warn('session-atlas: trash rollback failed for %s: %s', item.source, errorMessage(rollbackError));
        }
      }
      await rm(entryDir, { recursive: true, force: true }).catch(() => {});
      throw error;
    }
  }

  async restoreMovedSessionDirs(entry) {
    const entryDir = join(atlasTrashDir(this.dshHome), entry.id);
    const moved = [];
    try {
      for (const dir of entry.dirs) {
        const target = resolveStoredTarget(dir.root, dir.relative);
        const blobPath = join(entryDir, dir.blob);
        const blobStat = await stat(blobPath);
        if (!blobStat.isDirectory() && !blobStat.isFile()) {
          throw new Error(`recycle-bin data is not a file or directory: ${blobPath}`);
        }
        let targetExists = true;
        try {
          await stat(target);
        } catch (error) {
          if (error && error.code === 'ENOENT') targetExists = false;
          else throw error;
        }
        if (targetExists) {
          throw new AtlasHostError(409, 'atlas/restore-conflict',
            'a session directory already exists at the original path');
        }
        await movePath(blobPath, target);
        moved.push({ blobPath, target });
      }
      await rm(entryDir, { recursive: true, force: true });
    } catch (error) {
      for (const item of moved.reverse()) {
        try {
          await movePath(item.target, item.blobPath);
        } catch (rollbackError) {
          this.warn('session-atlas: restore rollback failed for %s: %s', item.target, errorMessage(rollbackError));
        }
      }
      throw error;
    }
  }

  async sessionExists(sessionId) {
    const persistence = this.ctx.sessionPersistence;
    if (persistence && typeof persistence.stat === 'function') {
      if (await persistence.stat(sessionId)) return true;
    }
    const sessions = this.sessions();
    return Boolean(sessions && typeof sessions.get === 'function' && sessions.get(sessionId));
  }

  async restoreWorkspaceMembership(sessionId, snapshot) {
    const warnings = [];
    const registry = this.ctx.workspaceRegistry;
    if (!registry) return ['the workspace registry is unavailable'];
    let entity = null;
    if (snapshot.workspaceId) {
      try {
        entity = typeof registry.get === 'function' ? registry.get(snapshot.workspaceId) || null : null;
      } catch (error) {
        warnings.push(`workspace lookup failed: ${errorMessage(error)}`);
      }
      if (!entity && snapshot.workspacePath) {
        let directoryExists = false;
        try {
          directoryExists = (await stat(snapshot.workspacePath)).isDirectory();
        } catch {
          directoryExists = false;
        }
        if (!directoryExists) {
          warnings.push('the original workspace directory is unavailable; the session was restored without a workspace');
        } else {
          try {
            entity = await registry.create(snapshot.workspacePath, snapshot.workspaceTitle || undefined);
          } catch (error) {
            warnings.push(`workspace could not be recreated: ${errorMessage(error)}`);
          }
        }
      }
    }
    if (entity) {
      try {
        await entity.attachSession(sessionId);
        if (typeof entity.insertSessionBefore === 'function') {
          const current = this.workspaceSessionIds(entity).filter(id => id !== sessionId);
          let anchor;
          if (snapshot.nextSessionId && current.includes(snapshot.nextSessionId)) {
            anchor = snapshot.nextSessionId;
          } else if (Number.isInteger(snapshot.workspaceIndex)
            && snapshot.workspaceIndex >= 0
            && snapshot.workspaceIndex < current.length) {
            anchor = current[snapshot.workspaceIndex];
          }
          if (anchor !== undefined) await entity.insertSessionBefore(sessionId, anchor);
          else await entity.insertSessionBefore(sessionId);
        }
      } catch (error) {
        warnings.push(`workspace membership could not be restored: ${errorMessage(error)}`);
      }
    } else if (snapshot.workspaceId) {
      warnings.push('the original workspace is unavailable; the session was restored without a workspace');
    }
    if (snapshot.archived) {
      try {
        await registry.archiveSession(sessionId);
      } catch (error) {
        warnings.push(`archive state could not be restored: ${errorMessage(error)}`);
      }
    }
    if (snapshot.pinned) {
      try {
        await registry.pinSession(sessionId);
      } catch (error) {
        warnings.push(`pin state could not be restored: ${errorMessage(error)}`);
      }
    }
    return warnings;
  }

  async notifySessionAdded(sessionId) {
    try {
      const controller = this.ctx.get('sessionController');
      if (!controller || typeof controller.list !== 'function') return false;
      const value = await controller.list({}, new AbortController().signal);
      const items = value && Array.isArray(value.items) ? value.items : [];
      const summary = items.find(item => item && item.sessionId === sessionId);
      if (!summary) return false;
      this.ctx.emit?.('api-session/added', summary);
      return true;
    } catch (error) {
      this.warn('session-atlas: restored-session notification failed for %s: %s', sessionId, errorMessage(error));
      return false;
    }
  }

  async trashSessions(input) {
    const ids = normalizeSessionIds(input);
    const plans = await this.preflight(ids);
    const missingFiles = plans.filter(plan => plan.dirs.length === 0).map(plan => plan.id);
    if (missingFiles.length > 0) {
      throw new AtlasHostError(400, 'atlas/no-session-files',
        'some sessions have no JSONL files to move to the recycle bin', { sessionIds: missingFiles });
    }
    const report = { completed: [], entryIds: [], errors: [], warnings: [] };
    const outcome = await this.store.update(async (state) => {
      if (state.trash.length + plans.length > MAX_TRASH_ENTRIES) {
        throw new AtlasHostError(409, 'atlas/trash-full', 'the recycle bin is full');
      }
      for (const plan of plans) {
        const id = plan.id;
        const entryId = randomUUID();
        const wasLive = Boolean(plan.agent || plan.liveSession);
        let snapshot = null;
        let moved = null;
        let detached = false;
        try {
          if (wasLive) await this.disposeLive(plan);
          const title = await this.sessionTitle(id);
          snapshot = this.workspaceSnapshotFor(id);
          moved = await this.moveSessionDirsToTrash(plan.dirs, entryId);
          await this.detachFromWorkspaceRegistry(id);
          detached = true;
          state.trash.push({
            id: entryId,
            sessionId: id,
            title,
            movedAt: Date.now(),
            dirs: moved,
            ...snapshot,
          });
          report.completed.push(id);
          report.entryIds.push(entryId);
          if (!wasLive) {
            try {
              this.ctx.emit?.('api-session/removed', id);
            } catch (error) {
              this.warn('session-atlas: trash notification failed for %s: %s', id, errorMessage(error));
            }
          }
        } catch (error) {
          if (moved) {
            for (const item of [...moved].reverse()) {
              try {
                await movePath(join(atlasTrashDir(this.dshHome), entryId, item.blob),
                  join(item.root, item.relative));
              } catch (rollbackError) {
                this.warn('session-atlas: trash rollback failed for %s: %s', id, errorMessage(rollbackError));
              }
            }
            await rm(join(atlasTrashDir(this.dshHome), entryId), { recursive: true, force: true }).catch(() => {});
          }
          if (detached && snapshot) {
            const warnings = await this.restoreWorkspaceMembership(id, snapshot);
            for (const warning of warnings) report.warnings.push({ sessionId: id, message: warning });
          }
          report.errors.push({
            sessionId: id,
            code: error && error.code ? error.code : 'atlas/trash-failed',
            message: errorMessage(error),
          });
        }
      }
      return report;
    });
    const workspaces = new Map();
    for (const entry of outcome.state.trash) {
      if (report.entryIds.includes(entry.id) && entry.workspaceId) {
        workspaces.set(entry.workspaceId, { id: entry.workspaceId, title: entry.workspaceTitle || '' });
      }
    }
    const audited = await this.safeAudit({
      action: 'trash.move',
      outcome: report.errors.length > 0
        ? (report.completed.length > 0 ? 'partial' : 'failed')
        : 'success',
      sessionIds: ids,
      entryIds: report.entryIds,
      deleted: report.completed.length,
      workspaces: [...workspaces.values()],
      counts: { requested: ids.length, completed: report.completed.length, failed: report.errors.length },
      errors: report.errors.slice(0, 20),
    });
    if (!audited) report.warnings.push({ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' });
    return report;
  }

  async restoreTrash(input) {
    const entryIds = normalizeEntryIds(input);
    const report = { completed: [], restored: [], errors: [], warnings: [], refreshRequired: false };
    const workspaces = new Map();
    await this.store.update(async (state) => {
      for (const entryId of entryIds) {
        const index = state.trash.findIndex(entry => entry.id === entryId);
        if (index < 0) {
          report.errors.push({
            entryId,
            code: 'atlas/trash-entry-not-found',
            message: 'recycle-bin entry does not exist',
          });
          continue;
        }
        const entry = state.trash[index];
        try {
          if (await this.sessionExists(entry.sessionId)) {
            throw new AtlasHostError(409, 'atlas/session-exists',
              'a session with that id already exists');
          }
          await this.restoreMovedSessionDirs(entry);
          const warnings = await this.restoreWorkspaceMembership(entry.sessionId, entry);
          for (const warning of warnings) {
            report.warnings.push({ entryId, sessionId: entry.sessionId, message: warning });
          }
          if (!(await this.rehydrateSessionProjectionCache(entry.sessionId))) {
            report.warnings.push({
              entryId,
              sessionId: entry.sessionId,
              message: 'the session summary cache could not be rebuilt; the title may be missing until the session is opened',
            });
          }
          state.trash.splice(index, 1);
          report.completed.push(entryId);
          report.restored.push(entry.sessionId);
          if (entry.workspaceId) {
            workspaces.set(entry.workspaceId, {
              id: entry.workspaceId,
              title: entry.workspaceTitle || '',
            });
          }
        } catch (error) {
          report.errors.push({
            entryId,
            sessionId: entry.sessionId,
            code: error && error.code ? error.code : 'atlas/restore-failed',
            message: errorMessage(error),
          });
        }
      }
      return report;
    });
    for (const sessionId of report.restored) {
      if (!(await this.notifySessionAdded(sessionId))) report.refreshRequired = true;
    }
    const audited = await this.safeAudit({
      action: 'trash.restore',
      outcome: report.errors.length > 0
        ? (report.completed.length > 0 ? 'partial' : 'failed')
        : 'success',
      entryIds,
      sessionIds: report.restored,
      completed: report.completed.length,
      workspaces: [...workspaces.values()],
      counts: { requested: entryIds.length, completed: report.completed.length, failed: report.errors.length },
      errors: report.errors.slice(0, 20),
    });
    if (!audited) report.warnings.push({ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' });
    return report;
  }

  async purgeTrash(input) {
    const entryIds = normalizeEntryIds(input);
    const report = { completed: [], errors: [] };
    const workspaces = new Map();
    const sessionIds = [];
    await this.store.update(async (state) => {
      for (const entryId of entryIds) {
        const entry = state.trash.find(candidate => candidate.id === entryId);
        if (!entry) {
          report.errors.push({
            entryId,
            code: 'atlas/trash-entry-not-found',
            message: 'recycle-bin entry does not exist',
          });
          continue;
        }
        try {
          await rm(join(atlasTrashDir(this.dshHome), entryId), { recursive: true, force: true });
          await this.dropProjectionCache(entry.sessionId);
          state.trash = state.trash.filter(candidate => candidate.id !== entryId);
          delete state.tags[entry.sessionId];
          delete state.notes[entry.sessionId];
          delete state.pending[entry.sessionId];
          report.completed.push(entryId);
          sessionIds.push(entry.sessionId);
          if (entry.workspaceId) {
            workspaces.set(entry.workspaceId, { id: entry.workspaceId, title: entry.workspaceTitle || '' });
          }
        } catch (error) {
          report.errors.push({
            entryId,
            sessionId: entry.sessionId,
            code: 'atlas/purge-failed',
            message: errorMessage(error),
          });
        }
      }
      return report;
    });
    const audited = await this.safeAudit({
      action: 'trash.purge',
      outcome: report.errors.length > 0
        ? (report.completed.length > 0 ? 'partial' : 'failed')
        : 'success',
      entryIds: report.completed,
      sessionIds,
      completed: report.completed.length,
      workspaces: [...workspaces.values()],
      counts: { requested: entryIds.length, completed: report.completed.length, failed: report.errors.length },
      errors: report.errors.slice(0, 20),
    });
    if (!audited) report.warnings = [{ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' }];
    return report;
  }

  async emptyTrash() {
    const report = { completed: [], errors: [] };
    const workspaces = new Map();
    const sessionIds = [];
    await this.store.update(async (state) => {
      const remaining = [];
      for (const entry of state.trash) {
        try {
          await rm(join(atlasTrashDir(this.dshHome), entry.id), { recursive: true, force: true });
          await this.dropProjectionCache(entry.sessionId);
          delete state.tags[entry.sessionId];
          delete state.notes[entry.sessionId];
          delete state.pending[entry.sessionId];
          report.completed.push(entry.id);
          sessionIds.push(entry.sessionId);
          if (entry.workspaceId) {
            workspaces.set(entry.workspaceId, { id: entry.workspaceId, title: entry.workspaceTitle || '' });
          }
        } catch (error) {
          remaining.push(entry);
          report.errors.push({
            entryId: entry.id,
            sessionId: entry.sessionId,
            code: 'atlas/purge-failed',
            message: errorMessage(error),
          });
        }
      }
      state.trash = remaining;
      return report;
    });
    const audited = await this.safeAudit({
      action: 'trash.empty',
      outcome: report.errors.length > 0
        ? (report.completed.length > 0 ? 'partial' : 'failed')
        : 'success',
      entryIds: report.completed,
      sessionIds,
      completed: report.completed.length,
      workspaces: [...workspaces.values()],
      counts: { requested: report.completed.length + report.errors.length, completed: report.completed.length, failed: report.errors.length },
      errors: report.errors.slice(0, 20),
    });
    if (!audited) report.warnings = [{ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' }];
    return report;
  }

  /**
   * Permanently delete one batch of Sessions.
   * @param {unknown} input - requested session ids.
   * @returns {Promise<{ kind: 'sessions', requested: string[], deleted: string[], errors: any[] }>} deletion report.
   */
  async deleteSessions(input) {
    const ids = normalizeSessionIds(input);
    const plans = await this.preflight(ids);
    const workspaces = new Map();
    for (const id of ids) {
      const snapshot = this.workspaceSnapshotFor(id);
      if (snapshot.workspaceId) {
        workspaces.set(snapshot.workspaceId, {
          id: snapshot.workspaceId,
          title: snapshot.workspaceTitle || '',
        });
      }
    }
    const deleted = [];
    const errors = [];
    for (const plan of plans) {
      try {
        await this.deletePlan(plan);
        deleted.push(plan.id);
      } catch (error) {
        errors.push({
          sessionId: plan.id,
          code: error && error.code ? error.code : 'atlas/delete-failed',
          message: errorMessage(error),
        });
      }
    }
    if (deleted.length > 0) await this.removeSessionMetadataFor(deleted);
    const warnings = [];
    const audited = await this.safeAudit({
      action: 'delete.sessions',
      outcome: errors.length > 0
        ? (deleted.length > 0 ? 'partial' : 'failed')
        : 'success',
      sessionIds: ids,
      deleted: deleted.length,
      workspaces: [...workspaces.values()],
      counts: { requested: ids.length, completed: deleted.length, failed: errors.length },
      errors: errors.slice(0, 20),
    });
    if (!audited) warnings.push({ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' });
    return { kind: 'sessions', requested: ids, deleted, errors, warnings };
  }

  /**
   * Delete a Workspace registration, optionally erasing all Sessions it accounts.
   * If any accounted Session is busy, nothing is deleted: neither Sessions nor
   * the Workspace registration.
   * @param {unknown} workspaceId - workspace identity.
   * @param {{ deleteSessions?: boolean }} [options] - whether to erase its sessions.
   * @returns {Promise<any>} deletion report.
   */
  async deleteWorkspace(workspaceId, options = {}) {
    if (!isSafeWorkspaceId(workspaceId)) {
      throw new AtlasHostError(400, 'atlas/invalid-request', 'invalid workspace id');
    }
    const entity = this.registryEntities().find(candidate => candidate && candidate.id === workspaceId);
    if (!entity) {
      throw new AtlasHostError(404, 'atlas/workspace-not-found', 'the workspace does not exist', { workspaceId });
    }
    const workspaceTitle = typeof entity.title === 'string' ? entity.title.slice(0, 500) : '';
    const deleteSessions = options.deleteSessions !== false;
    if (!deleteSessions) {
      const removed = await this.ctx.workspaceRegistry.delete(workspaceId);
      const audited = await this.safeAudit({
        action: 'workspace.remove',
        outcome: removed === true ? 'success' : 'failed',
        workspaceId,
        workspaceTitle,
        workspaces: [{ id: workspaceId, title: workspaceTitle }],
        counts: { requested: 1, completed: removed === true ? 1 : 0, failed: removed === true ? 0 : 1 },
      });
      return {
        kind: 'workspace',
        workspaceId,
        workspaceDeleted: removed === true,
        deleted: [],
        errors: [],
        warnings: audited ? [] : [{ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' }],
      };
    }
    const sessionIds = this.workspaceSessionIds(entity).filter(value => typeof value === 'string');
    let report = { deleted: [], errors: [] };
    if (sessionIds.length > 0) {
      report = await this.deleteSessions(sessionIds);
      if (report.errors.length > 0) {
        await this.safeAudit({
          action: 'delete.workspace',
          outcome: report.deleted.length > 0 ? 'partial' : 'failed',
          workspaceId,
          workspaceTitle,
          sessionIds,
          deleted: report.deleted.length,
          workspaces: [{ id: workspaceId, title: workspaceTitle }],
          counts: {
            requested: sessionIds.length,
            completed: report.deleted.length,
            failed: report.errors.length,
          },
          errors: report.errors.slice(0, 20),
        });
        throw new AtlasHostError(
          500,
          'atlas/delete-failed',
          'some sessions could not be deleted; the workspace registration was kept',
          { phase: 'sessions', total: sessionIds.length, deleted: report.deleted, errors: report.errors },
        );
      }
    }
    let workspaceDeleted = false;
    try {
      workspaceDeleted = (await this.ctx.workspaceRegistry.delete(workspaceId)) === true;
    } catch (error) {
      await this.safeAudit({
        action: 'delete.workspace',
        outcome: 'partial',
        workspaceId,
        workspaceTitle,
        sessionIds,
        deleted: report.deleted.length,
        workspaces: [{ id: workspaceId, title: workspaceTitle }],
        counts: {
          requested: sessionIds.length,
          completed: report.deleted.length,
          failed: Math.max(0, sessionIds.length - report.deleted.length),
        },
        errors: [{ sessionId: null, message: errorMessage(error) }],
      });
      throw new AtlasHostError(
        500,
        'atlas/delete-failed',
        'sessions were deleted, but the workspace registration could not be removed',
        {
          phase: 'workspace',
          total: sessionIds.length,
          deleted: report.deleted,
          errors: [{ sessionId: null, code: 'atlas/delete-failed', message: errorMessage(error) }],
        },
      );
    }
    if (!workspaceDeleted) {
      await this.safeAudit({
        action: 'delete.workspace',
        outcome: 'failed',
        workspaceId,
        workspaceTitle,
        sessionIds,
        deleted: report.deleted.length,
        workspaces: [{ id: workspaceId, title: workspaceTitle }],
        counts: {
          requested: sessionIds.length,
          completed: report.deleted.length,
          failed: Math.max(0, sessionIds.length - report.deleted.length),
        },
        errors: [{ sessionId: null, message: 'workspace disappeared before deletion completed' }],
      });
      throw new AtlasHostError(
        404,
        'atlas/workspace-not-found',
        'the workspace disappeared before deletion completed',
        { workspaceId, deleted: report.deleted },
      );
    }
    const audited = await this.safeAudit({
      action: 'delete.workspace',
      outcome: 'success',
      workspaceId,
      workspaceTitle,
      sessionIds,
      deleted: report.deleted.length,
      workspaces: [{ id: workspaceId, title: workspaceTitle }],
      counts: { requested: sessionIds.length, completed: report.deleted.length, failed: 0 },
    });
    return {
      kind: 'workspace',
      workspaceId,
      workspaceDeleted: true,
      deleted: report.deleted,
      errors: [],
      warnings: [
        ...(report.warnings || []),
        ...(audited ? [] : [{ code: 'atlas/audit-failed', message: 'the deletion audit entry could not be written' }]),
      ],
    };
  }
}

function jsonResponse(statusCode, body) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
    },
  });
}

function serializeError(error) {
  if (error instanceof AtlasHostError) {
    return {
      statusCode: error.statusCode,
      body: {
        ok: false,
        error: {
          code: error.code,
          message: error.message,
          ...(error.details === undefined ? {} : { details: error.details }),
        },
      },
    };
  }
  return undefined;
}

async function readAtlasJsonRequest(request) {
  if (request.headers.get(REQUEST_HEADER) !== REQUEST_HEADER_VALUE) {
    throw new AtlasHostError(403, 'atlas/forbidden', 'missing Atlas request header');
  }
  let body;
  try {
    body = await request.json();
  } catch {
    throw invalidRequest('request body must be valid JSON');
  }
  if (!plainObject(body)) throw invalidRequest('request body must be an object');
  return body;
}

/**
 * Create the authenticated connection-fetch route handler.
 * @param {any} ctx - Host context.
 * @param {AtlasDeletionEngine} engine - deletion engine.
 * @returns {(request: Request) => Promise<Response>} route handler.
 */
function createRouteHandler(ctx, engine) {
  return async function handleDeleteRequest(request) {
    try {
      const body = await readAtlasJsonRequest(request);
      if (body.kind === 'sessions') {
        const value = await engine.deleteSessions(body.sessionIds);
        return jsonResponse(200, { ok: true, value });
      }
      if (body.kind === 'workspace') {
        if (typeof body.workspaceId !== 'string') {
          throw new AtlasHostError(400, 'atlas/invalid-request', 'workspaceId must be a string');
        }
        const value = await engine.deleteWorkspace(body.workspaceId, {
          deleteSessions: body.deleteSessions !== false,
        });
        return jsonResponse(200, { ok: true, value });
      }
      throw new AtlasHostError(400, 'atlas/invalid-request', 'unknown deletion kind');
    } catch (error) {
      const serialized = serializeError(error);
      if (serialized) return jsonResponse(serialized.statusCode, serialized.body);
      ctx.logger?.warn?.('session-atlas: deletion request failed: %s',
        error instanceof Error ? (error.stack ?? error.message) : String(error));
      return jsonResponse(500, {
        ok: false,
        error: { code: 'atlas/internal', message: 'unexpected host failure while deleting' },
      });
    }
  };
}

/**
 * Fold a session's usage projection as a cold read. The Session query keeps
 * prepared reads cheap to repeat and avoids making the conversation live;
 * the projection registry computes only the Atlas usage unit for that read.
 * @param {any} ctx - Host context.
 * @param {readonly string[]} sessionIds - validated unique session ids.
 * @returns {Promise<Record<string, { usage: any | null, error?: string }>>}
 */
async function readSessionUsage(ctx, sessionIds) {
  const sessionQuery = typeof ctx.get === 'function' ? ctx.get('sessionQuery') : ctx.sessionQuery;
  const projections = typeof ctx.get === 'function' ? ctx.get('sessionProjections') : ctx.sessionProjections;
  if (!sessionQuery || typeof sessionQuery.observeSession !== 'function') {
    throw new Error('sessionQuery service is unavailable');
  }
  if (!projections || typeof projections.getProjections !== 'function') {
    throw new Error('sessionProjections service is unavailable');
  }
  const items = {};
  for (const sessionId of sessionIds) {
    let observation;
    try {
      observation = await sessionQuery.observeSession(sessionId, { projectionMode: 'none' });
      const snapshot = projections.getProjections(observation.data, new Set([ATLAS_USAGE_PROJECTION_KEY]));
      if (snapshot && snapshot.error) throw snapshot.error;
      const usage = snapshot && snapshot.values ? snapshot.values[ATLAS_USAGE_PROJECTION_KEY] : undefined;
      items[sessionId] = { usage: usage && typeof usage === 'object' ? usage : null };
    } catch (error) {
      const message = errorMessage(error);
      items[sessionId] = {
        usage: null,
        error: message.length > 240 ? message.slice(0, 240) : message,
      };
    } finally {
      if (observation && typeof observation[Symbol.dispose] === 'function') {
        try {
          observation[Symbol.dispose]();
        } catch {
          // Best-effort release; the failed read already carries its outcome.
        }
      }
    }
  }
  return items;
}

/**
 * Create the authenticated usage-read route handler used by the Atlas client
 * only for sessions whose cached list summary has no Atlas usage projection.
 * @param {any} ctx - Host context.
 * @returns {(request: Request) => Promise<Response>} route handler.
 */
function createUsageRouteHandler(ctx) {
  return async function handleUsageRequest(request) {
    try {
      const body = await readAtlasJsonRequest(request);
      if (!Array.isArray(body.sessionIds)) {
        throw new AtlasHostError(400, 'atlas/invalid-request', 'sessionIds must be an array');
      }
      if (body.sessionIds.length > MAX_USAGE_SESSION_BATCH) {
        throw new AtlasHostError(400, 'atlas/too-many-sessions', 'too many sessions in one usage request');
      }
      const sessionIds = [];
      for (const sessionId of body.sessionIds) {
        if (!isSafeSessionId(sessionId)) {
          throw new AtlasHostError(400, 'atlas/invalid-request', 'invalid session id');
        }
        if (!sessionIds.includes(sessionId)) sessionIds.push(sessionId);
      }
      const items = await readSessionUsage(ctx, sessionIds);
      return jsonResponse(200, { ok: true, value: { items } });
    } catch (error) {
      const serialized = serializeError(error);
      if (serialized) return jsonResponse(serialized.statusCode, serialized.body);
      ctx.logger?.warn?.('session-atlas: usage request failed: %s',
        error instanceof Error ? (error.stack ?? error.message) : String(error));
      return jsonResponse(500, {
        ok: false,
        error: { code: 'atlas/internal', message: 'unexpected host failure while reading token usage' },
      });
    }
  };
}

function normalizeExportRequest(body) {
  if (body.format !== 'markdown' && body.format !== 'json') {
    throw invalidRequest('export format must be markdown or json');
  }
  const sessionIds = normalizeSessionIds(body.sessionIds);
  if (sessionIds.length > MAX_EXPORT_SESSIONS) {
    throw new AtlasHostError(400, 'atlas/too-many-exports',
      `at most ${MAX_EXPORT_SESSIONS} sessions can be exported at once`);
  }
  return { format: body.format, sessionIds };
}

function contentText(content) {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content.map((block) => {
    if (typeof block === 'string') return block;
    if (!plainObject(block)) return '';
    if (block.type === 'text' && typeof block.text === 'string') return block.text;
    if (block.type === 'image') return '[image]';
    if (block.type === 'file') {
      const name = block.name || (block.attachment && block.attachment.name);
      return name ? `[file: ${name}]` : '[file]';
    }
    if (block.type === 'tool-call') return `[tool call: ${block.name || block.tool || 'tool'}]`;
    return '';
  }).filter(Boolean).join('\n');
}

function exportWorkspaceLabel(ctx, sessionId) {
  const registry = ctx.get('workspaceRegistry');
  if (!registry) return '';
  let entities = [];
  try {
    if (registry.entities && typeof registry.entities.values === 'function') {
      entities = [...registry.entities.values()];
    } else if (typeof registry.list === 'function') {
      entities = registry.list();
    }
  } catch {
    return '';
  }
  for (const entity of entities || []) {
    let ids = [];
    try {
      if (entity && entity.record && Array.isArray(entity.record.sessionIds)) {
        ids = entity.record.sessionIds;
      } else if (entity && entity.sessionIds && typeof entity.sessionIds[Symbol.iterator] === 'function') {
        ids = [...entity.sessionIds];
      }
    } catch {
      ids = [];
    }
    if (ids.includes(sessionId)) {
      return typeof entity.title === 'string' && entity.title
        ? entity.title
        : (typeof entity.path === 'string' ? entity.path : '');
    }
  }
  return '';
}

function eventMessage(event) {
  if (!plainObject(event) || !plainObject(event.data)) return null;
  if (event.type === 'user/message') {
    return plainObject(event.data.message) ? event.data.message : event.data;
  }
  if (event.type === 'assistant/message' || event.type === 'tool/result') {
    return plainObject(event.data.message) ? event.data.message : null;
  }
  return null;
}

function markdownForSession(title, sessionId, events, exportedAt, workspace) {
  const singleLine = String(title || sessionId).replace(/\s+/g, ' ').trim() || sessionId;
  const lines = [
    `# ${singleLine}`,
    '',
    `- Session ID: \`${sessionId}\``,
    `- Workspace: ${workspace || 'Unfiled'}`,
    `- Exported: ${exportedAt}`,
    '',
  ];
  let blocks = 0;
  for (const event of events || []) {
    const message = eventMessage(event);
    if (!message) continue;
    const text = contentText(message.content);
    if (!text.trim()) continue;
    const label = event.type === 'user/message'
      ? 'User'
      : event.type === 'assistant/message'
        ? 'Assistant'
        : 'Tool result';
    lines.push(`## ${label}`, '', text.trim(), '');
    blocks += 1;
  }
  if (blocks === 0) {
    lines.push('_No user, assistant, or tool-result text was available in the current surface._', '');
  }
  return lines.join('\n');
}

async function sessionTitleForExport(sessionQuery, sessionId) {
  try {
    if (typeof sessionQuery.readTitle === 'function') {
      const snapshot = await sessionQuery.readTitle(sessionId);
      if (snapshot && typeof snapshot.title === 'string' && snapshot.title.trim()) {
        return snapshot.title.trim();
      }
    }
  } catch {
    // The session id is still a stable export title.
  }
  return sessionId;
}

async function exportSessions(ctx, body) {
  const { format, sessionIds } = normalizeExportRequest(body);
  const sessionQuery = typeof ctx.get === 'function' ? ctx.get('sessionQuery') : ctx.sessionQuery;
  if (!sessionQuery || typeof sessionQuery.readSession !== 'function') {
    throw new AtlasHostError(501, 'atlas/export-unavailable', 'session history is unavailable for export');
  }
  const exportedAt = new Date().toISOString();
  const stamp = exportedAt.replace(/[:.]/g, '-');
  if (format === 'json') {
    const sessions = [];
    for (const sessionId of sessionIds) {
      let snapshot;
      try {
        snapshot = await sessionQuery.readSession(sessionId);
      } catch (error) {
        throw new AtlasHostError(404, 'atlas/session-not-found',
          `session "${sessionId}" could not be read for export: ${errorMessage(error)}`);
      }
      sessions.push({
        title: await sessionTitleForExport(sessionQuery, sessionId),
        workspace: exportWorkspaceLabel(ctx, sessionId),
        ...snapshot,
      });
    }
    const content = `${JSON.stringify(
      sessions.length === 1 ? { exportedAt, ...sessions[0] } : { exportedAt, sessions },
      null,
      2,
    )}\n`;
    return {
      filename: sessionIds.length === 1
        ? `atlas-${sessionIds[0]}-${stamp}.json`
        : `atlas-export-${stamp}.json`,
      mime: 'application/json;charset=utf-8',
      content,
    };
  }
  const parts = [];
  for (const sessionId of sessionIds) {
    let events = null;
    try {
      if (typeof sessionQuery.readSurface === 'function') {
        const surface = await sessionQuery.readSurface(sessionId);
        if (surface && Array.isArray(surface.events)) events = surface.events;
      }
    } catch {
      events = null;
    }
    if (!events) {
      let snapshot;
      try {
        snapshot = await sessionQuery.readSession(sessionId);
      } catch (error) {
        throw new AtlasHostError(404, 'atlas/session-not-found',
          `session "${sessionId}" could not be read for export: ${errorMessage(error)}`);
      }
      events = (snapshot.events || []).filter(event => event
        && (event.type === 'user/message' || event.type === 'assistant/message'
          || event.type === 'tool/result'));
    }
    const title = await sessionTitleForExport(sessionQuery, sessionId);
    const workspace = exportWorkspaceLabel(ctx, sessionId);
    parts.push(markdownForSession(title, sessionId, events, exportedAt, workspace));
  }
  return {
    filename: sessionIds.length === 1
      ? `atlas-${sessionIds[0]}-${stamp}.md`
      : `atlas-export-${stamp}.md`,
    mime: 'text/markdown;charset=utf-8',
    content: `${parts.join('\n\n---\n\n')}\n`,
  };
}

/**
 * Create the authenticated route that reads and writes the panel's price
 * overrides. Reads fall back to the built-in prices when the saved file is
 * missing or malformed; writes validate before replacing the file.
 * @param {any} ctx - Host context.
 * @returns {(request: Request) => Promise<Response>} route handler.
 */
function createPricingRouteHandler(ctx) {
  return async function handlePricingRequest(request) {
    try {
      const body = await readAtlasJsonRequest(request);
      const home = resolveDshHome();
      if (body.action === 'read') {
        let config = null;
        try {
          config = await readPricingConfig(home);
        } catch (error) {
          ctx.logger?.warn?.('session-atlas: ignored unreadable price settings: %s', errorMessage(error));
        }
        return jsonResponse(200, { ok: true, value: { config } });
      }
      if (body.action === 'write') {
        const config = await writePricingConfig(home, body.config);
        return jsonResponse(200, { ok: true, value: { config } });
      }
      throw new AtlasHostError(400, 'atlas/invalid-request', 'unknown price settings action');
    } catch (error) {
      const serialized = serializeError(error);
      if (serialized) return jsonResponse(serialized.statusCode, serialized.body);
      ctx.logger?.warn?.('session-atlas: price settings request failed: %s',
        error instanceof Error ? (error.stack ?? error.message) : String(error));
      return jsonResponse(500, {
        ok: false,
        error: { code: 'atlas/internal', message: 'unexpected host failure while saving price settings' },
      });
    }
  };
}

/**
 * Create the authenticated route for tags, notes, pending marks, saved views,
 * recycle-bin operations, deletion audit reads, and read-only session export.
 */
function createDataRouteHandler(ctx, engine, store) {
  return async function handleDataRequest(request) {
    try {
      const body = await readAtlasJsonRequest(request);
      if (typeof body.action !== 'string') {
        throw invalidRequest('request body must be an object with an action');
      }
      switch (body.action) {
        case 'state': {
          return jsonResponse(200, { ok: true, value: { state: await store.publicState() } });
        }
        case 'tags.update': {
          const updates = normalizeTagUpdates(body.updates);
          const outcome = await store.update((state) => {
            applyTagUpdates(state, updates);
          });
          return jsonResponse(200, { ok: true, value: { state: publicAtlasState(outcome.state) } });
        }
        case 'notes.update': {
          const update = normalizeNoteUpdate(body);
          const outcome = await store.update((state) => {
            applyNoteUpdate(state, update);
          });
          return jsonResponse(200, { ok: true, value: { state: publicAtlasState(outcome.state) } });
        }
        case 'pending.update': {
          const updates = normalizePendingUpdates(body.updates);
          const outcome = await store.update((state) => {
            applyPendingUpdates(state, updates);
          });
          return jsonResponse(200, { ok: true, value: { state: publicAtlasState(outcome.state) } });
        }
        case 'views.save': {
          const outcome = await store.update((state) => saveViewInState(state, body.view));
          return jsonResponse(200, { ok: true, value: { state: publicAtlasState(outcome.state) } });
        }
        case 'views.delete': {
          const outcome = await store.update((state) => deleteViewInState(state, body.id));
          return jsonResponse(200, { ok: true, value: { state: publicAtlasState(outcome.state) } });
        }
        case 'trash.move': {
          const report = await engine.trashSessions(body.sessionIds);
          return jsonResponse(200, { ok: true, value: { state: await store.publicState(), report } });
        }
        case 'trash.restore': {
          const report = await engine.restoreTrash(body.entryIds);
          return jsonResponse(200, { ok: true, value: { state: await store.publicState(), report } });
        }
        case 'trash.purge': {
          const report = await engine.purgeTrash(body.entryIds);
          return jsonResponse(200, { ok: true, value: { state: await store.publicState(), report } });
        }
        case 'trash.empty': {
          const report = await engine.emptyTrash();
          return jsonResponse(200, { ok: true, value: { state: await store.publicState(), report } });
        }
        case 'audit.list': {
          const limit = body.limit === undefined ? DEFAULT_AUDIT_LIMIT : body.limit;
          if (!Number.isInteger(limit) || limit < 1 || limit > MAX_AUDIT_LIMIT) {
            throw invalidRequest(`limit must be an integer between 1 and ${MAX_AUDIT_LIMIT}`);
          }
          const audit = await store.listAudit(limit);
          return jsonResponse(200, { ok: true, value: audit });
        }
        case 'export': {
          const file = await exportSessions(ctx, body);
          return jsonResponse(200, { ok: true, value: { file } });
        }
        default:
          throw invalidRequest('unknown data action');
      }
    } catch (error) {
      const serialized = serializeError(error);
      if (serialized) return jsonResponse(serialized.statusCode, serialized.body);
      ctx.logger?.warn?.('session-atlas: data request failed: %s',
        error instanceof Error ? (error.stack ?? error.message) : String(error));
      return jsonResponse(500, {
        ok: false,
        error: { code: 'atlas/internal', message: 'unexpected host failure while handling panel data' },
      });
    }
  };
}

/**
 * Mount the Host half: a Host service for programmatic callers and one
 * authenticated connection-fetch route family for the Atlas page.
 * @param {any} ctx - this plugin's Host context.
 */
export function apply(ctx) {
  const store = new AtlasDataStore(resolveDshHome());
  const engine = new AtlasDeletionEngine(ctx, store);
  try {
    ctx.effect(
      () => ctx.provide(HOST_SERVICE_NAME, {
        deleteSessions: sessionIds => engine.deleteSessions(sessionIds),
        deleteWorkspace: (workspaceId, options) => engine.deleteWorkspace(workspaceId, options),
      }),
      'session-atlas: host service',
    );
  } catch (error) {
    ctx.logger?.warn?.('session-atlas: could not provide the host service: %s', errorMessage(error));
  }
  const connection = ctx.connection;
  if (!connection || !connection.fetch || typeof connection.fetch.register !== 'function') {
    throw new Error('session-atlas: this Host has no authenticated connection.fetch route registry');
  }
  ctx.effect(
    () => connection.fetch.register({
      path: ROUTE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: createRouteHandler(ctx, engine),
    }),
    'session-atlas: deletion route',
  );
  ctx.effect(
    () => connection.fetch.register({
      path: USAGE_ROUTE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: createUsageRouteHandler(ctx),
    }),
    'session-atlas: usage route',
  );
  ctx.effect(
    () => connection.fetch.register({
      path: PRICING_ROUTE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: createPricingRouteHandler(ctx),
    }),
    'session-atlas: price settings route',
  );
  ctx.effect(
    () => connection.fetch.register({
      path: DATA_ROUTE_PATH,
      methods: ['POST'],
      requestBody: 'buffered',
      fetch: createDataRouteHandler(ctx, engine, store),
    }),
    'session-atlas: workspace data route',
  );
  installAtlasUsageProjection(ctx);
  ctx.logger?.info?.('session-atlas: deletion, usage, pricing, and workspace data host ready');
}
