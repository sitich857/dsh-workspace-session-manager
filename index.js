/**
 * Workspace & Session Manager host loader shim.
 *
 * The implementation lives in `host/impl.js`. This entry stays byte-stable and
 * imports the implementation through a content-addressed URL, so editing the
 * host half while the harness is running loads fresh code on the next
 * recomposition instead of being hidden by Node's ESM module cache.
 *
 * Keep this file free of any default export: the loader unwraps
 * `exports.default ?? exports`, and a default export would discard `inject`
 * and `apply`.
 */
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';

const IMPL_URL = new URL('./host/impl.js', import.meta.url);

/** Services the host implementation needs before it may run. */
export const inject = ['connection', 'workspaceRegistry', 'sessionPersistence'];

/**
 * Import the implementation with a cache-busting digest of its bytes.
 * @returns {Promise<{ apply(ctx: unknown): unknown }>} the implementation namespace.
 */
async function loadImplementation() {
  let digest = '';
  try {
    const bytes = await readFile(IMPL_URL);
    digest = createHash('sha256').update(bytes).digest('hex').slice(0, 16);
  } catch {
    // The import below surfaces the real read error.
  }
  const href = digest === '' ? IMPL_URL.href : `${IMPL_URL.href}?v=${digest}`;
  return import(/* @vite-ignore */ href);
}

/**
 * Mount the host half after its required services are available.
 * @param {import('@deepseek-ai/cordis').Context} ctx - this plugin's context.
 */
export async function apply(ctx) {
  const implementation = await loadImplementation();
  await implementation.apply(ctx);
}
