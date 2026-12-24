# Workspace & Session Manager

English | [简体中文](README.md)

**Workspace & Session Manager** is a workspace and session command center for DeepSeek Harness. It gathers the workspaces, sessions, and archive states that otherwise live in the sidebar into one page: a workspace index on the left, a searchable, filterable, multi-select session list in the middle, and an inspector that follows the selected session on the right. A usage strip above the list totals the token usage and estimated cost of the current scope or filtered results, and the panel adds a pending center, session notes, quick search, relative date filters, tags, saved views, advanced filters, a recycle bin, export, and a deletion audit.

## Usage

After installation, **Workspace & Session Manager** appears in the sidebar. Click it to open:

- **Browse by workspace.** The left rail lists every workspace and its session count; running workspaces carry a green dot. The top search covers session titles, workspace names and paths, session IDs, tags, notes, and conversation text (server-side content search starts at two characters).
- **Quick search.** Press `/` or `Ctrl/Cmd+K` to focus the search box and open the quick panel; it supports `tag:name`, `note:text`, and `is:pending|noted|archived|pinned|running|waiting|failed|unread` operators, quick filter / tag suggestions, and recent searches. With a query, `↑` / `↓` choose among the top five matches, `Enter` inspects, and `Ctrl/Cmd+Enter` opens the conversation.
- **Pending center and notes.** The top-bar Pending button collects sessions that are waiting for you, failed, unread, or manually marked as pending; complete manual marks, view details, or open conversations there. The inspector edits or deletes one session note (up to 2000 characters) and toggles the pending mark; rows show pending and note indicators.
- **Filter and sort.** All, active, pending, pinned, running, and archived; sort by recent activity, oldest first, title, token usage, or estimated cost.
- **Inspector.** Select any session to see its workspace, status, recent activity, agent preset, session ID, token usage, and estimated cost, then open, rename, fork, pin, archive / restore, copy ID, or delete it.
- **Tokens and cost.** Every session row shows total tokens consumed. Sessions using a model in the current price table also show an estimate. Selecting a session expands the total, input (cache miss / hit / write), output, per-model breakdown, and estimate note. Unpriced models show tokens only.
- **Usage overview and price settings.** The strip above the list totals tokens, estimated cost, and unpriced tokens for the current scope (all workspaces, one workspace, or Unfiled). When search or filters are active, it summarizes the final filtered results across every matching session instead of only the current page and shows the result count. Price settings edit Flash and V4 Pro peak rates and the off-peak multiplier separately for CNY and USD, and maintain one model-alias map shared by both currencies. A custom-relay model ID can be mapped to either base price row. Settings are stored at `session-atlas/pricing.json` under the DSH home and only affect this panel's estimates.
- **Bulk selection.** Use the checkboxes or “Select all visible sessions” to select multiple rows. A selection action bar appears above the list with archive, delete, and clear actions; checking a session does not open the inspector by itself. The full bulk panel still offers pin, unpin, archive, restore, and delete, and on narrow screens “More bulk actions” in the selection bar opens it. Long-running work reports determinate progress.
- **Tags and saved views.** Add or remove tags in the inspector, or add/remove tags for all checked sessions in the bulk inspector; each row shows up to two tag chips. A utility bar below the toolbar saves the current scope, search, filters, sort, and advanced filters as a named view that can be applied, updated, or deleted.
- **Advanced filters and relative dates.** Expand Advanced filters to narrow by any selected tag, model, agent preset, last-activity date range, token bounds, Needs migration, or Has unpriced tokens. The date area offers Today, Yesterday, Last 7 days, Last 30 days, and Last 90 days presets calculated on the local calendar and kept relative when saved in a view; editing the date inputs switches to a custom range. Filters compose with search and the top filter chips.
- **Recycle bin and export.** Move one or many sessions to the recycle bin, then restore or permanently delete them from the Recycle bin button in the top bar; a toast Undo can restore sessions immediately after moving. Restore preserves the original workspace, order, and archive / pin state. The bin never expires automatically. Export from the inspector or bulk inspector as Markdown, JSON, or CSV; Markdown and JSON are read-only log exports produced by the Host (up to 50 sessions at a time), while CSV is generated in the browser with current price estimates, model summaries, and tags (up to 500 rows).
- **Deletion audit.** The Delete audit button in the top bar shows the latest 200 recycle-bin and permanent-deletion records (up to 500 can be requested), including action, outcome, session or entry IDs, workspace information, and error summaries.
- **Workspace actions.** The `…` menu at the top right renames a workspace, copies its path, archives all its sessions, removes the workspace (keeping its sessions), or permanently deletes the workspace and its sessions. Removal and permanent deletion are separate menu items with different icons and severity levels.
- **Delete confirmation.** Permanently deleting one or more sessions, or a workspace and its sessions, always shows an explicit confirmation. Single-session and bulk deletions list the target sessions; permanent workspace deletion shows the workspace name, path, affected session count, and the number of sessions hidden from the list. Sessions with active work are refused rather than silently deleting a partial result.
- **Add workspace / new session.** “Add workspace” opens the host directory picker. “New session” creates or reuses a blank session in the current workspace.
- **Archive confirmation.** Archiving a session that still has running work first asks whether to stop its current turn, subagents, background jobs, and reminders. The Toast’s “Undo” after archiving restores the session, but not the stopped work.

## Deletion semantics

Permanent deletion is **irreversible**. Ordinary deletion can first move sessions to the **recycle bin**, where the user explicitly restores them or deletes them permanently; the bin never empties automatically. “Remove workspace (keep sessions)” only removes the registry entry; session history remains.

- **Delete session.** Removes that session’s DSH log directory, projection cache, and workspace, archive, and pin accounting. An idle live Agent is first taken offline through its own lifecycle, then its files are removed.
- **Remove workspace (keep sessions).** Removes only the workspace registration. Session logs stay in DSH and move to “Unfiled”; project files are untouched.
- **Permanently delete workspace and sessions.** Removes the workspace registration and permanently deletes every session the workspace accounts for, including blank, subagent, and side-chat sessions hidden from the list. The confirmation reports the hidden count separately. If any session still has active work, the whole batch is refused before any write and the workspace is kept.
- **Not deleted.** Files in project folders, other workspaces and sessions, attachment storage referenced by a session, and data owned by other plugins.
- **What counts as active work.** A running current turn, active subagents, background jobs, and reminders or scheduled tasks that still point at the session. Wait for them to finish, or archive and stop them first.
- **Storage compatibility.** Deletion follows the DSH 0.3.x JSONL session-log layout. A cold persisted session without a matching JSONL log directory (for example, one stored by another backend) is refused safely instead of reporting a false success. Before deletion, DSH’s archive-admission providers are also asked whether the session has active work.
- **Interrupted deletion.** If a filesystem error occurs during a multi-session delete, failed items are skipped and the completed count plus the error are reported. If a workspace-and-sessions deletion fails partway, the number of sessions permanently deleted is reported and the workspace registration is kept; failure is never reported as success.

### Recycle-bin data boundaries

- Moving a session to the recycle bin moves its complete JSONL session directory (including compressed logs and lock files) to `$DSH_HOME/session-atlas/trash/<entryId>/` and cleans workspace accounting. Its projection cache is kept until the entry is permanently deleted or the bin is emptied, so the title and list summary survive a restore. Idle live Agents are taken offline safely first; sessions with active work are refused.
- Project folders, attachments, and other sessions stay untouched. Tags are kept while a session is in the recycle bin and remain after restore; they are cleared when the entry is permanently deleted or the bin is emptied.
- Restore first checks that the target path and session ID are free and that the stored relative paths stay inside their original roots; a failed move is rolled back best-effort. It tries to reattach the original workspace (recreating it by original path when that workspace was removed but its folder still exists), restore ordering, and restore archive / pin flags. Unavailable workspace or flag restoration is returned as a warning while the session files are still restored.
- Restore emits `api-session/added` with a live summary when possible. If the open page does not refresh on the current DSH version, reload the page to see the restored session. Sessions inside the recycle bin cannot be exported directly; restore first.
- Each recycle-bin entry has a unique entry ID and one session ID; a session must be restored before it can be moved to the bin again. Permanently deleting an entry deletes only that entry's recycled files and metadata, never an active session.

## Tags, views, and local data

- Tags, notes, pending marks, saved views, recycle-bin metadata, and the deletion audit are owned by the Host under `$DSH_HOME/session-atlas/`: `state.json` (version 1; files without `notes` / `pending` load with empty maps), `trash/` with session files, and append-only `audit.jsonl`. Price settings remain in the separate `pricing.json`. Recent searches live only in browser `localStorage`, not in Host state.
- State updates are serialized and written with a temporary file plus atomic replacement; files use `0600` and directories `0700`. If an existing `state.json` cannot be parsed or validated, the panel refuses the affected operations and shows a data error instead of treating the damaged state as empty and overwriting it.
- A session can have at most 12 tags of up to 32 characters each, deduplicated case-insensitively. Up to 50 saved views are allowed; names are at most 60 characters and unique case-insensitively. Views store interface filter state only, never checked rows or the open session.
- Each session has at most one note of up to 2000 characters; line breaks are allowed and unsupported control characters are rejected. Pending marks are one per session and keep their first marked time. The recycle bin preserves notes and pending marks, while permanent session deletion, purging a bin entry, or emptying the bin clears them. Archived sessions stay out of the pending center and reappear when restored.
- The deletion audit records `trash.move`, `trash.restore`, `trash.purge`, `trash.empty`, `delete.sessions`, `delete.workspace`, and `workspace.remove`. Each entry carries the action, outcome (success / partial / failed), relevant IDs, workspace information, and error summaries; requests refused by preflight before any write are not logged. Damaged audit lines are skipped while the remaining entries stay readable.

## Token usage and cost estimates

- **What is counted.** Token totals come from DSH’s `tokenUsage` session projection: uncached input, cache-hit input, cache-write input, and output (reasoning tokens are already included in output). They cover the whole session, not current context occupancy. Scope totals and usage sorting cover only the sessions this panel lists; blank, subagent, and side-chat sessions are excluded, so they can differ from account-wide usage.
- **Official prices.** The embedded rates are from the DeepSeek official API price list checked on 2026-12-14 ([Chinese](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) / [English](https://api-docs.deepseek.com/quick_start/pricing/)). `deepseek-flash` and `deepseek-v4-pro` have separate peak and off-peak rates for cache-hit input, cache-miss input, and output. Cache-write tokens use the cache-miss input price because the official table has no separate write tier.
- **Peak and off-peak.** Beijing time (UTC+8), Monday–Friday 09:00–12:00 and 14:00–18:00, excluding Mainland Chinese public holidays, is peak; all other hours — including weekends and public holidays — are off-peak at half the peak rate. Each model request is classified by its start time (the DSH step start, or retry start). The 2026 and 2027 public holidays are embedded from the [2026](https://www.gov.cn/zhengce/content/202511/content_7047090.htm) and [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm) State Council notices; other years use the weekday windows without holiday exclusions.
- **Currency and models.** The Chinese UI shows CNY (¥) and the English UI shows USD ($), using the matching default price table with no currency conversion. `deepseek-flash`, `deepseek-v4-pro`, the legacy official names `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp`, and the built-in alias `deepseek-v4.1-flash` are priced as shown above. Other models show tokens only.
- **Price settings.** The default table comes from the official pages above. After a change, the panel uses the saved peak rates, off-peak multiplier, and alias map. Price settings are panel-wide preferences, not session data; rates and the multiplier are stored separately per currency while aliases are shared. Values and alias names are validated before an atomic write to `$DSH_HOME/session-atlas/pricing.json` (default `~/.dsh/session-atlas/pricing.json`). A missing or malformed file falls back to the built-in official prices without blocking the page.
- **Estimate, not an invoice.** The amount excludes balances, grants, discounts, currency settlement, and provider-specific markups; actual charges can differ. Update the price table and the displayed price date when DeepSeek changes its prices.
- **Cold sessions.** Per-model peak/off-peak usage lives in this panel’s `atlasUsage` session projection. When a cold session’s cached list summary predates that projection, the panel reads the missing value through the owner-only, read-only route `POST /api/session-atlas/usage`; it does not open the conversation or make a model request. Until those reads complete, the scope cost is shown as a lower bound and the strip notes how many sessions still lack details.

## Behavior boundaries

- Archived sessions cannot be opened directly; restore them first.
- Like DSH’s native sidebar, blank sessions, subagent sessions, and side-chat sessions are hidden.
- The UI name is “Workspace & Session Manager”; the internal package name `@local/dsh-atlas`, Host service `sessionAtlas`, `atlasUsage` projection, `/api/session-atlas/*` routes, and `x-dsh-atlas` request header keep their older names for compatibility with existing registrations, links, and projection caches.
- The Host half provides a `sessionAtlas` service and four same-origin, connection-layer-authenticated, owner-only POST routes: `/api/session-atlas/delete` (permanent deletion and workspace registration removal), `/api/session-atlas/usage` (read-only lazy fetch of a missing token-usage split), `/api/session-atlas/pricing` (read and write this panel’s price settings), and `/api/session-atlas/data` (tags, notes, pending marks, saved views, recycle bin, deletion audit, and read-only export). All four validate the custom request header; the delete, usage, and data routes also validate IDs, entries, views, tags, notes, or pending updates. Deletion, recycle-bin operations, tags, notes, pending marks, views, audit, export, price settings, and lazy usage reads use these routes; session lists, status, rename, archive/pin, new sessions, and workspace create/rename still use DSH’s built-in `uiWorkspace`, `workspaces`, and `sessions` client services.
- The plugin adds no agent tools and makes no model requests.
- Deletion relies on DSH 0.3.x’s session-log layout, Workspace registry, and Agent lifecycle APIs. It refuses unsafe state rather than guessing.
- Requires DSH `0.3.0-rc.2` or a compatible 0.3.x release.

## Installation

In DSH, open **Plugins** → **Add plugin** and choose this directory, or ask the plugin manager to install the local package `@local/dsh-atlas`. A new installation loads both the Client and Host halves; if a page is already open, refresh it once to load the new UI.

When updating a local installation, if an old feature remains or the recycle bin is unavailable after a refresh, disable and re-enable this plugin in Plugins (or restart DSH) so the running Host half also loads the new code.

You can also clone the public repository and install the cloned folder:

```sh
git clone https://github.com/sitich857/dsh-workspace-session-manager.git
```

Then choose the cloned folder in DSH’s **Plugins** → **Add plugin**.

## Structure

| File | Purpose |
| --- | --- |
| `index.js` | Host entry point; loads `host/impl.js` through a content-hash URL so plugin reloads pick up the latest Host source without a restart |
| `host/impl.js` | Host half: session/workspace deletion engine, `sessionAtlas` service, `atlasUsage` session projection, state store (tags, notes, pending marks, views, recycle bin), export, plus authenticated delete, usage, pricing, and data routes |
| `client.js` | Browser half: panel, components, embedded styles, quick search, pending center, notes, scope / filtered usage overview, price settings, tags, saved views, relative date and advanced filters, recycle bin, export, and audit UI |
| `cordis.patch.yml` | Inserts the `session-atlas` plugin row |
| `locale/*.json` | Plugin Manager titles, descriptions, and detail links |
| `docs/` | Plugin detail illustration and documentation; `DESIGN-FEATURES.md` / `DESIGN-V1.1.md` record the data model, routes, and safety boundaries, and `REVIEW-FEATURES.md` / `REVIEW-V1.1.md` record the post-implementation review |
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

The tests cover Host ID validation, peak/off-peak time, usage projection, price-settings persistence, the state store (including notes, pending marks, and legacy state compatibility), relative-date view validation, recycle-bin file moves and restore, audit, export, and route logic, plus Client cost estimation, custom prices and aliases, tags, notes, pending grouping, quick-search parsing, relative date filtering, filtered cost summaries, saved-view snapshots, recent searches, CSV, and route actions. CI also checks the `npm pack` output.
