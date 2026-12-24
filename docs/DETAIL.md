![Workspace & Session Manager](preview.svg)

# Workspace & Session Manager

**Workspace & Session Manager** brings the scattered workspace and session controls of DeepSeek Harness into one panel behind its sidebar entry. The left rail indexes workspaces and their session counts, the middle holds a searchable, filterable, sortable session list, and the right side is an inspector that follows the selected session.

## At a glance

- **Browse by workspace.** See every registered workspace, its path, and its session count. Running workspaces carry a live indicator.
- **Find a session.** Search titles, workspace names and paths, session IDs, tags, notes, and conversation text from two characters upward; `/` or `Ctrl/Cmd+K` opens quick search with `tag:`, `note:`, and `is:` operators, quick suggestions, recent searches, and keyboard selection among top matches. Filter by All, Active, Pending, Pinned, Running, or Archived, and sort by recent activity, oldest first, title, token usage, or estimated cost.
- **Pending center and notes.** The top-bar Pending button groups sessions waiting for you, failed, unread, or manually marked as pending; complete manual marks, view details, or open conversations from there. The inspector edits one note per session (up to 2000 characters) and toggles the pending mark; rows show pending and note indicators.
- **Act on a session.** Open, rename, fork, pin, archive, restore, copy its ID, or delete it. Archived sessions are restored before they can be opened.
- **See token spend.** Every session row shows its total token usage; a session using a model in the current price table also shows an estimated cost. Selecting a session expands the input, cache, and output breakdown, per-model rows, and the pricing note in the inspector. Unpriced models show tokens only.
- **Usage overview and price settings.** The strip above the list totals tokens, estimated cost, and unpriced tokens for the current scope; when search or filters are active it summarizes every session in the final filtered results, not only the visible page, and shows the result count. Price settings adjust Flash and V4 Pro peak rates and the off-peak multiplier separately for CNY and USD, and maintain one model-alias map shared by both currencies, so a custom-relay model ID can map to a base price row. Settings live at `session-atlas/pricing.json` under the DSH home and only affect this panel's estimates.
- **Tags, saved views, and advanced filters.** Edit tags per session in the inspector or add/remove them for checked sessions in the bulk inspector; rows show a short tag summary. Save the current scope, search, filters, sort, and advanced filters as named views and apply them later. Advanced filters cover tags, model, preset, activity date range, token bounds, needs-migration, and unpriced tokens; the date area offers Today, Yesterday, Last 7 / 30 / 90 days relative presets calculated on the local calendar and kept relative in saved views, while editing the date inputs switches to a custom range.
- **Recycle bin, export, and deletion audit.** Move sessions to the recycle bin to restore or permanently delete them later. Restore tries to return the session to its workspace position and archive / pin state. Export Markdown, JSON, or CSV from the inspector or bulk inspector. The top-bar Delete audit view shows Host-recorded recycle-bin and permanent-deletion operations.
- **Act on many sessions.** Checking sessions reveals a selection bar above the list with immediate Archive, Delete, and Clear actions; checking does not open the detail drawer by itself. The full bulk panel still offers pin, unpin, archive, restore, and delete, and on narrow layouts the More button in the selection bar opens it. Long-running archive work shows determinate progress.
- **Act on a workspace.** Rename it, copy its path, archive all its sessions, remove its registration (sessions remain in DSH and move to Unfiled), or permanently delete the workspace together with every session it accounts for.
- **Stay in context.** Dialogs, menus, and drawers trap focus and respond to the keyboard. Permanent-delete confirmations focus Cancel by default, announce in-flight work, and hand focus to a stable landmark after completion. Live updates reconnect automatically.

## Deletion, precisely

Deletion is deliberately explicit. The panel separates the three outcomes so removing a workspace never quietly discards a conversation, and permanently deleting a workspace and its sessions never leaves the workspace behind by accident.

| Action | Result |
| --- | --- |
| **Delete session** | Permanently removes that session's DSH log, projection cache, workspace membership, and archive/pin entries. |
| **Remove workspace (keep sessions)** | Removes only the registration. Session logs, history, and project files remain untouched; sessions move to Unfiled. |
| **Permanently delete workspace and sessions** | Removes the registration and permanently deletes every session accounted to that workspace, including hidden sessions. The confirmation names the workspace, shows its path, counts the accounted sessions, and discloses how many are hidden from the list. |

### What is removed

- The session's log directory under DSH's session store.
- Its persisted projection-cache record and cache file.
- Its workspace membership and its entries in the archive and pin sets.
- An idle live Agent is first taken offline through its own lifecycle; a session with active work is never cut loose.

### What is left untouched

- Project files and folders on disk.
- Workspaces and sessions other than the selected ones.
- Attachment storage referenced by a session.
- Any other plugin's own data.

### What blocks deletion

The panel asks DSH's archive-admission providers whether a session still has work: a running turn, active subagents, running jobs, or active reminders and schedules. It also checks the session's Agent directly. If any selected session is busy, the whole request is refused **before anything is written** — no partial deletion, no half-removed workspace. The dialog explains why and keeps itself open so the user can finish or stop that work first.

**Execution failures.** If an unexpected filesystem failure interrupts a multi-session delete, the panel reports the completed count and error instead of claiming success. If a workspace-and-sessions deletion is interrupted, the report states how many sessions were removed and that the workspace registration was kept, so the next attempt starts from a known state. Permanent deletion cannot be undone; move sessions to the recycle bin first when you want a recovery path.

### Recycle bin and panel-owned data

- Moving to the recycle bin moves the complete session directory to `$DSH_HOME/session-atlas/trash/`. It uses the same activity preflight as deletion, takes idle live Agents offline, and cleans workspace accounting while keeping the projection cache until permanent deletion so restored sessions retain their title and list summary. Project files and attachments stay untouched.
- Restore checks for an occupied session ID or target directory and rolls back failed moves where possible. It tries to restore the original workspace, ordering, archive, and pin state; parts that cannot be restored come back as warnings while the session files are still restored. It emits `api-session/added` when it can obtain a live summary; reload the page if an open view does not refresh.
- `state.json` stores tags, notes, pending marks, views, and recycle-bin metadata (legacy files without notes / pending load with empty maps); `audit.jsonl` is append-only. State updates are serialized and atomically replaced; a damaged state file is never treated as empty and overwritten. The recycle bin keeps notes and pending marks and cleans them on permanent deletion or emptying; recent searches stay only in browser `localStorage`. The recycle bin never expires automatically and its sessions cannot be exported until restored.

### Storage safety

The Host half is written for DSH 0.3.x's JSONL session storage. It validates session and workspace IDs, scans every configured session root, and refuses a cold persisted session that has no matching JSONL log directory rather than reporting a false success. If a later DSH release changes the storage or lifecycle interfaces, the panel fails closed instead of guessing.

## Token usage and cost estimates

- **What is counted.** Total tokens come from DSH's durable `tokenUsage` session projection: uncached input, cache-hit input, cache-write input, and output (reasoning tokens are already included in output). They cover the complete session, not just the current context occupancy.
- **Official prices.** The embedded estimate uses DeepSeek's official API list prices checked on 2026-12-14 ([Chinese](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) / [English](https://api-docs.deepseek.com/quick_start/pricing/)). `deepseek-flash` and `deepseek-v4-pro` have separate peak and off-peak rates for cache-hit input, cache-miss input, and output. Cache-write tokens use the cache-miss input rate because the official table has no separate write tier.
- **Peak and off-peak.** Peak is Beijing time (UTC+8), Monday–Friday 09:00–12:00 and 14:00–18:00, excluding Mainland Chinese public holidays; all other hours are off-peak, including weekends and public holidays. Each model request is classified by its start time (the DSH step start, or a retry start). Public holiday dates for 2026 and 2027 are embedded from the State Council notices ([2026](https://www.gov.cn/zhengce/content/202511/content_7047090.htm), [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm)); dates outside that table follow the weekday windows without holiday exclusions.
- **Currency and models.** The Chinese UI shows CNY from the Chinese default table; the English UI shows USD from the English default table. No currency conversion is applied. Default priced models are `deepseek-flash`, `deepseek-v4-pro`, the official legacy names `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp`, and the built-in alias `deepseek-v4.1-flash` (mapped to Flash). Other models show token usage only. For a third-party provider serving a priced model, the inspector explicitly notes that the amount is a price reference, not that provider's bill.
- **Price settings.** The default table comes from the official pages above. After a change, the panel uses the saved peak rates, off-peak multiplier, and alias map. Price settings are panel-wide preferences, not session data; rates and the multiplier are stored separately per currency while aliases are shared. Values and alias names are validated before an atomic replacement of `$DSH_HOME/session-atlas/pricing.json`. A missing or malformed file falls back to the built-in official prices without blocking the page.
- **Estimate, not an invoice.** The amount excludes balances, grants, discounts, currency settlement, and provider-specific markups, and actual charges may differ. Update the price table and the displayed date when DeepSeek changes its prices.
- **Cold sessions.** Per-model peak/off-peak usage lives in the panel's `atlasUsage` session projection. When a session's cached list summary predates that projection, the client lazily reads the missing value through the owner-only `POST /api/session-atlas/usage` route. That read is read-only, does not open the conversation, and makes no model request. Until those reads complete, the scope cost is a lower bound and the strip notes how many sessions lack details.

## How it fits into DSH

- The interface uses DSH's built-in workspace, session, and session-status client services for normal reads and writes, with narrow exceptions: permanent deletion and workspace registration removal, recycle-bin file moves and restores, lazy reads of missing token-usage projections, price settings, and panel state such as tags, notes, pending marks, views, audit, and export. It adds no agent tools and makes no model requests.
- The Host half exposes a small `sessionAtlas` service, an `atlasUsage` session projection, and four authenticated, owner-only routes over DSH's connection fetch layer: `POST /api/session-atlas/delete`, the read-only `POST /api/session-atlas/usage`, `POST /api/session-atlas/pricing` for price settings, and `POST /api/session-atlas/data` for tags, notes, pending marks, views, recycle-bin operations, audit reads, and read-only export. All four require `x-dsh-atlas: 1`; the delete, usage, and data routes validate their input IDs and payloads.
- The Host half cleans workspace accounting through the live Workspace registry and takes idle live Agents offline with the same lifecycle teardown DSH uses, so the list, workspace snapshots, and inspector update together.
- The Host implementation is loaded by a content-hashed entry shim, so a Host reload picks up the current source rather than a cached module.

## Compatibility

Requires DSH `0.3.0-rc.2` or a compatible 0.3.x release. Designed for the desktop Harness profile.
