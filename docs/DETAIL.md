![Workspace & Session Manager](preview.svg)

# Workspace & Session Manager

**Workspace & Session Manager** brings the scattered workspace and session controls of DeepSeek Harness into one panel behind its sidebar entry. The left rail indexes workspaces and their session counts, the middle holds a searchable, filterable, sortable session list, and the right side is an inspector that follows the selected session.

## At a glance

- **Browse by workspace.** See every registered workspace, its path, and its session count. Running workspaces carry a live indicator.
- **Find a session.** Search titles, workspace names and paths, session IDs, and conversation text from two characters upward. Filter by All, Active, Pinned, Running, or Archived, and sort by recent activity, oldest first, or title.
- **Act on a session.** Open, rename, fork, pin, archive, restore, copy its ID, or delete it. Archived sessions are restored before they can be opened.
- **See token spend.** Every session row shows its total token usage; a session using a pricing-eligible DeepSeek model also shows an estimated cost. Selecting a session expands the input, cache, and output breakdown, per-model rows, and the pricing note in the inspector. Other models show tokens only.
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

**Execution failures.** If an unexpected filesystem failure interrupts a multi-session delete, the panel reports the completed count and error instead of claiming success. If a workspace-and-sessions deletion is interrupted, the report states how many sessions were removed and that the workspace registration was kept, so the next attempt starts from a known state. Permanent deletion has no recycle bin and no undo.

### Storage safety

The Host half is written for DSH 0.3.x's JSONL session storage. It validates session and workspace IDs, scans every configured session root, and refuses a cold persisted session that has no matching JSONL log directory rather than reporting a false success. If a later DSH release changes the storage or lifecycle interfaces, the panel fails closed instead of guessing.

## Token usage and cost estimates

- **What is counted.** Total tokens come from DSH's durable `tokenUsage` session projection: uncached input, cache-hit input, cache-write input, and output (reasoning tokens are already included in output). They cover the complete session, not just the current context occupancy.
- **Official prices.** The embedded estimate uses DeepSeek's official API list prices checked on 2026-12-14 ([Chinese](https://api-docs.deepseek.com/zh-cn/quick_start/pricing/) / [English](https://api-docs.deepseek.com/quick_start/pricing/)). `deepseek-flash` and `deepseek-v4-pro` have separate peak and off-peak rates for cache-hit input, cache-miss input, and output. Cache-write tokens use the cache-miss input rate because the official table has no separate write tier.
- **Peak and off-peak.** Peak is Beijing time (UTC+8), Monday–Friday 09:00–12:00 and 14:00–18:00, excluding Mainland Chinese public holidays; all other hours are off-peak, including weekends and public holidays. Each model request is classified by its start time (the DSH step start, or a retry start). Public holiday dates for 2026 and 2027 are embedded from the State Council notices ([2026](https://www.gov.cn/zhengce/content/202511/content_7047090.htm), [2027](https://www.gov.cn/zhengce/content/202611/content_7085101.htm)); dates outside that table follow the weekday windows without holiday exclusions.
- **Currency and models.** The Chinese UI shows CNY from the Chinese price list; the English UI shows USD from the English list. No currency conversion is applied. Priced models are `deepseek-flash`, `deepseek-v4-pro`, the official legacy names `deepseek-v4-flash` and `deepseek-v4-flash-vision-exp`, and the common custom-relay alias `deepseek-v4.1-flash` (mapped to Flash). Other models show token usage only. For a third-party provider serving a priced model, the inspector explicitly notes that the amount is an official-price reference, not that provider's bill.
- **Estimate, not an invoice.** The amount excludes balances, grants, discounts, currency settlement, and provider-specific markups, and actual charges may differ. Update the price table and the displayed date when DeepSeek changes its prices.
- **Cold sessions.** Per-model peak/off-peak usage lives in the panel's `atlasUsage` session projection. When a session's cached list summary predates that projection, the client lazily reads the missing value through the owner-only `POST /api/session-atlas/usage` route. That read is read-only, does not open the conversation, and makes no model request.

## How it fits into DSH

- The interface uses DSH's built-in workspace, session, and session-status client services for normal reads and writes, with two narrow exceptions: permanent deletion and lazy reads of missing token-usage projections. It adds no agent tools and makes no model requests.
- The Host half exposes a small `sessionAtlas` service, an `atlasUsage` session projection, and two authenticated, owner-only routes over DSH's connection fetch layer: `POST /api/session-atlas/delete` and the read-only `POST /api/session-atlas/usage`. Both require `x-dsh-atlas: 1` and accept only safe IDs.
- The Host half cleans workspace accounting through the live Workspace registry and takes idle live Agents offline with the same lifecycle teardown DSH uses, so the list, workspace snapshots, and inspector update together.
- The Host implementation is loaded by a content-hashed entry shim, so a Host reload picks up the current source rather than a cached module.

## Compatibility

Requires DSH `0.3.0-rc.2` or a compatible 0.3.x release. Designed for the desktop Harness profile.
