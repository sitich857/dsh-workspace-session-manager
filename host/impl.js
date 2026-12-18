/**
 * Workspace & Session Manager host half — permanent deletion of sessions and
 * workspace+sessions, plus the token usage projection.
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

import { readdir, rm, rmdir, stat } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';

export const ROUTE_PATH = '/api/session-atlas/delete';
export const USAGE_ROUTE_PATH = '/api/session-atlas/usage';
export const HOST_SERVICE_NAME = 'sessionAtlas';

const REQUEST_HEADER = 'x-dsh-atlas';
const REQUEST_HEADER_VALUE = '1';
const MAX_SESSION_BATCH = 500;
const MAX_USAGE_SESSION_BATCH = 100;
const EFFECT_META = Symbol.for('cordis.effect');
const ROOT_CONTEXT = Symbol.for('cordis.root');
const SESSION_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/;
const WORKSPACE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]*$/;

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
    && !value.includes('..');
}

/**
 * @param {unknown} value - candidate workspace id.
 * @returns {boolean} whether the value is a safe workspace id.
 */
export function isSafeWorkspaceId(value) {
  return typeof value === 'string'
    && WORKSPACE_ID_PATTERN.test(value)
    && !value.includes('..');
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

/** Deletion engine shared by the HTTP route and the provided Host service. */
export class AtlasDeletionEngine {
  /**
   * @param {any} ctx - the Host context carrying Workspace and Session services.
   */
  constructor(ctx) {
    this.ctx = ctx;
    this.dshHome = resolveDshHome();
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

  /**
   * Permanently delete one batch of Sessions.
   * @param {unknown} input - requested session ids.
   * @returns {Promise<{ kind: 'sessions', requested: string[], deleted: string[], errors: any[] }>} deletion report.
   */
  async deleteSessions(input) {
    const ids = normalizeSessionIds(input);
    const plans = await this.preflight(ids);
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
    return { kind: 'sessions', requested: ids, deleted, errors };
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
    const deleteSessions = options.deleteSessions !== false;
    if (!deleteSessions) {
      const removed = await this.ctx.workspaceRegistry.delete(workspaceId);
      return { kind: 'workspace', workspaceId, workspaceDeleted: removed === true, deleted: [], errors: [] };
    }
    const sessionIds = this.workspaceSessionIds(entity).filter(value => typeof value === 'string');
    let report = { deleted: [], errors: [] };
    if (sessionIds.length > 0) {
      report = await this.deleteSessions(sessionIds);
      if (report.errors.length > 0) {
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
      throw new AtlasHostError(
        404,
        'atlas/workspace-not-found',
        'the workspace disappeared before deletion completed',
        { workspaceId, deleted: report.deleted },
      );
    }
    return {
      kind: 'workspace',
      workspaceId,
      workspaceDeleted: true,
      deleted: report.deleted,
      errors: [],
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

/**
 * Create the authenticated connection-fetch route handler.
 * @param {any} ctx - Host context.
 * @param {AtlasDeletionEngine} engine - deletion engine.
 * @returns {(request: Request) => Promise<Response>} route handler.
 */
function createRouteHandler(ctx, engine) {
  return async function handleDeleteRequest(request) {
    try {
      if (request.headers.get(REQUEST_HEADER) !== REQUEST_HEADER_VALUE) {
        throw new AtlasHostError(403, 'atlas/forbidden', 'missing plugin request header');
      }
      let body;
      try {
        body = await request.json();
      } catch {
        throw new AtlasHostError(400, 'atlas/invalid-request', 'request body must be valid JSON');
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new AtlasHostError(400, 'atlas/invalid-request', 'request body must be an object');
      }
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
      if (request.headers.get(REQUEST_HEADER) !== REQUEST_HEADER_VALUE) {
        throw new AtlasHostError(403, 'atlas/forbidden', 'missing Atlas request header');
      }
      let body;
      try {
        body = await request.json();
      } catch {
        throw new AtlasHostError(400, 'atlas/invalid-request', 'request body must be valid JSON');
      }
      if (!body || typeof body !== 'object' || Array.isArray(body)) {
        throw new AtlasHostError(400, 'atlas/invalid-request', 'request body must be an object');
      }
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

/**
 * Mount the Host half: a Host service for programmatic callers and one
 * authenticated connection-fetch route for the Atlas page.
 * @param {any} ctx - this plugin's Host context.
 */
export function apply(ctx) {
  const engine = new AtlasDeletionEngine(ctx);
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
  installAtlasUsageProjection(ctx);
  ctx.logger?.info?.('session-atlas: deletion host ready at %s', ROUTE_PATH);
}
