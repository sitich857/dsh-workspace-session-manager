# Workspace & Session Manager

English | [简体中文](README.md)

**Workspace & Session Manager** is a workspace and session command center for DeepSeek Harness. It gathers the workspaces, sessions, and archive states that otherwise live in the sidebar into one page: a workspace index on the left, a searchable, filterable, multi-select session list in the middle, and an inspector that follows the selected session on the right.

## Usage

After installation, **Workspace & Session Manager** appears in the sidebar. Click it to open:

- **Browse by workspace.** The left rail lists every workspace and its session count; running workspaces carry a green dot. The top search covers session titles, workspace names and paths, session IDs, and conversation text (server-side content search starts at two characters).
- **Filter and sort.** All, active, pinned, running, and archived; sort by recent activity, oldest first, or title.
- **Inspector.** Select any session to see its workspace, status, recent activity, agent preset, session ID, token usage, and estimated cost, then open, rename, fork, pin, archive / restore, copy ID, or delete it.
- **Tokens and cost.** Every session row shows total tokens consumed. Sessions using a priced official DeepSeek model also show an estimate based on the official public price list. Selecting a session expands the total, input (cache miss / hit / write), output, per-model breakdown, and estimate note. Other models show tokens only.
- **Bulk selection.** Use the checkboxes or “Select all visible sessions” to select multiple rows. A selection action bar appears above the list with archive, delete, and clear actions; checking a session does not open the inspector by itself. The full bulk panel still offers pin, unpin, archive, restore, and delete, and on narrow screens “More bulk actions” in the selection bar opens it. Long-running work reports determinate progress.
- **Workspace actions.** The `…` menu at the top right renames a workspace, copies its path, archives all its sessions, removes the workspace (keeping its sessions), or permanently deletes the workspace and its sessions. Removal and permanent deletion are separate menu items with different icons and severity levels.
- **Delete confirmation.** Permanently deleting one or more sessions, or a workspace and its sessions, always shows an explicit confirmation. Single-session and bulk deletions list the target sessions; permanent workspace deletion shows the workspace name, path, affected session count, and the number of sessions hidden from the list. Sessions with active work are refused rather than silently deleting a partial result.
- **Add workspace / new session.** “Add workspace” opens the host directory picker. “New session” creates or reuses a blank session in the current workspace.
- **Archive confirmation.** Archiving a session that still has running work first asks whether to stop its current turn, subagents, background jobs, and reminders. The Toast’s “Undo” after archiving restores the session, but not the stopped work.

## Deletion semantics

Permanent deletion is **irreversible**: there is no recycle bin or undo. “Remove workspace (keep sessions)” only removes the registry entry; session history remains.

- **Delete session.** Removes that session’s DSH log directory, projection cache, and workspace, archive, and pin accounting. An idle live Agent is first taken offline through its own lifecycle, then its files are removed.
- **Remove workspace (keep sessions).** Removes only the workspace registration. Session logs stay in DSH and move to “Unfiled”; project files are untouched.
- **Permanently delete workspace and sessions.** Removes the workspace registration and permanently deletes every session the workspace accounts for, including blank, subagent, and side-chat sessions hidden from the list. The confirmation reports the hidden count separately. If any session still has active work, the whole batch is refused before any write and the workspace is kept.
- **Not deleted.** Files in project folders, other workspaces and sessions, attachment storage referenced by a session, and data owned by other plugins.
- **What counts as active work.** A running current turn, active subagents, background jobs, and reminders or scheduled tasks that still point at the session. Wait for them to finish, or archive and stop them first.
- **Storage compatibility.** Deletion follows the DSH 0.3.x JSONL session-log layout. A cold persisted session without a matching JSONL log directory (for example, one stored by another backend) is refused safely instead of reporting a false success. Before deletion, DSH’s archive-admission providers are also asked whether the session has active work.
- **Interrupted deletion.** If a filesystem error occurs during a multi-session delete, failed items are skipped and the completed count plus the error are reported. If a workspace-and-sessions deletion fails partway, the number of sessions permanently deleted is reported and the workspace registration is kept; failure is never reported as success.

## Token usage and cost estimates

- **What is counted.** Token totals come from DSH’s `tokenUsage` session projection: uncached input, cache-hit input, cache-write input, and output (reasoning tokens are already included in output). They cover the whole session, not current context occupancy.
- **Official prices.** The embedded rates are from the DeepSeek official API price list checked on 2026-12-14 ([Chinese](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) / [English](https://api-docs.deepseek.com/quick_start/pricing/)). `deepseek-flash` and `deepseek-v4-pro` have separate peak and off-peak rates for cache-hit input, cache-miss input, and output. Cache-write tokens use the cache-miss input price because the official table has no separate write tier.
- **Peak and off-peak.** Beijing time (UTC+8), Monday–Friday 09:00–12:00 and 14:00–18:00, excluding Mainland Chinese public holidays, is peak; all other hours — including weekends and public holidays — are off-peak at half the peak rate. Each model request is classified by its start time (the DSH step start, or retry start). The 2026 and 2027 public holidays are embedded from the [2026](https://www.gov.cn/zhengce/content/202511/content_7047090.htm) and [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm) State Council notices; other years use the weekday windows without holiday exclusions.
- **Currency and models.** The Chinese UI shows CNY (¥) and the English UI shows USD ($), using the matching official price page with no currency conversion. `deepseek-flash`, `deepseek-v4-pro`, the legacy official names `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp`, and the common custom-relay alias `deepseek-v4.1-flash` are priced as shown above. Other models show tokens only. For a third-party provider serving a priced model, the inspector explicitly notes that the amount is an official-price reference only.
- **Estimate, not an invoice.** The amount excludes balances, grants, discounts, currency settlement, and provider-specific markups; actual charges can differ. Update the price table and the displayed price date when DeepSeek changes its prices.
- **Cold sessions.** Per-model peak/off-peak usage lives in this panel’s `atlasUsage` session projection. When a cold session’s cached list summary predates that projection, the panel reads the missing value through the owner-only, read-only route `POST /api/session-atlas/usage`; it does not open the conversation or make a model request.

## Behavior boundaries

- Archived sessions cannot be opened directly; restore them first.
- Like DSH’s native sidebar, blank sessions, subagent sessions, and side-chat sessions are hidden.
- The UI name is “Workspace & Session Manager”; the internal package name `@local/dsh-atlas`, Host service `sessionAtlas`, `atlasUsage` projection, `/api/session-atlas/*` routes, and `x-dsh-atlas` request header keep their older names for compatibility with existing registrations, links, and projection caches.
- The Host half provides a `sessionAtlas` service and two same-origin, connection-layer-authenticated, owner-only POST routes: `/api/session-atlas/delete` (permanent deletion) and `/api/session-atlas/usage` (read-only lazy fetch of a missing token-usage split). Both validate the custom request header and input IDs. All other UI reads and writes go through DSH’s built-in `uiWorkspace`, `workspaces`, and `sessions` client services.
- The plugin adds no agent tools and makes no model requests.
- Deletion relies on DSH 0.3.x’s session-log layout, Workspace registry, and Agent lifecycle APIs. It refuses unsafe state rather than guessing.
- Requires DSH `0.3.0-rc.2` or a compatible 0.3.x release.

## Installation

In DSH, open **Plugins** → **Add plugin** and choose this directory, or ask the plugin manager to install the local package `@local/dsh-atlas`. A new installation loads both the Client and Host halves; if a page is already open, refresh it once to load the new UI.

You can also clone the public repository and install the cloned folder:

```sh
git clone https://github.com/sitich857/dsh-workspace-session-manager.git
```

Then choose the cloned folder in DSH’s **Plugins** → **Add plugin**.

## Structure

| File | Purpose |
| --- | --- |
| `index.js` | Host entry point; loads `host/impl.js` through a content-hash URL so plugin reloads pick up the latest Host source without a restart |
| `host/impl.js` | Host half: session/workspace deletion engine, `sessionAtlas` service, `atlasUsage` session projection, and authenticated delete/usage routes |
| `client.js` | Browser half: panel, components, embedded styles, and official-price cost estimation |
| `cordis.patch.yml` | Inserts the `session-atlas` plugin row |
| `locale/*.json` | Plugin Manager titles, descriptions, and detail links |
| `docs/` | Plugin detail illustration and documentation |
| `icon.svg` | Plugin icon |
| `README.en.md` | English README |
| `test/` | Unit tests using Node.js’s built-in test runner |
| `.github/workflows/ci.yml` | GitHub Actions test and package checks |

The UI uses only host theme semantic tokens such as `--dsw-alias-*` and container queries, so it follows the host’s light/dark theme and adapts to the panel width. It does not import any Harness Client package.

## Development

The source needs no build step and has no third-party dependencies. Use Node.js 24 to run the tests:

```sh
npm test
```

The tests cover Host ID validation, peak/off-peak time and usage-projection logic, plus Client cost estimation and safe deletion of local session directories. CI also checks the `npm pack` output.
