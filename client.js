/**
 * Workspace & Session Manager — a workspace and session command center for DeepSeek Harness.
 *
 * This browser half is a plain Module Loader package: it draws its own controls
 * and styles, reads the framework's standard snapshot hooks, and performs every
 * mutation through the shipped Workspace and Session Client services, while
 * keeping scope usage totals, sorting, price settings, tags, saved views,
 * advanced filters, recycle-bin controls, export, and deletion-audit views in
 * this panel. Panel-owned data goes through the authenticated Atlas Host route.
 * It never imports a Harness Client package, touches another plugin's DOM, or
 * adds model request surface.
 */
window.__ModuleLoader__.load({
  id: '@local/dsh-atlas',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const {
      Fragment, useCallback, useEffect, useId, useMemo, useRef, useState,
    } = React;

    const NS = 'atlas';
    const PANEL_ID = 'session-atlas';
    const NARROW_QUERY = 1120;
    const LIST_BATCH = 60;
    const IDENTITY = value => value;
    const FOCUSABLE = [
      'button:not([disabled])',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      'a[href]',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');

    const MESSAGES = {
      en: {
        "nav.label": "Workspace & Session Manager",
        "top.subtitle": "Search, archive, clean up, and track usage",
        "top.addWorkspace": "Add workspace",
        "top.searchLabel": "Search sessions and workspaces",
        "top.searchPlaceholder": "Search sessions, tags, notes…",
        "top.clearSearch": "Clear search",
        "top.pending": "Pending",
        "top.pendingCount": "Pending ({count})",
        "top.pendingTitle": "Open pending center",
        "rail.label": "Workspace navigation",
        "rail.workspaces": "Workspaces",
        "rail.all": "All workspaces",
        "rail.unfiled": "Unfiled",
        "rail.add": "Add workspace",
        "scope.kicker.overview": "Overview",
        "scope.kicker.workspace": "Workspace",
        "scope.all.title": "All workspaces",
        "scope.all.meta": "{workspaces} workspaces · {sessions} sessions",
        "scope.unfiled.title": "Unfiled",
        "scope.unfiled.meta": "{sessions} sessions outside every workspace",
        "scope.workspace.meta": "{sessions} sessions",
        "scope.menu": "Workspace actions",
        "scope.rename": "Rename workspace",
        "scope.copyPath": "Copy workspace path",
        "scope.archiveAll": "Archive all sessions",
        "scope.delete": "Remove workspace (keep sessions)",
        "scope.deleteWithSessions": "Permanently delete workspace and sessions",
        "scope.newSession": "New session",
        "filter.label": "Filter sessions",
        "filter.all": "All",
        "filter.active": "Active",
        "filter.pending": "Pending",
        "filter.pinned": "Pinned",
        "filter.running": "Running",
        "filter.archived": "Archived",
        "metrics.label": "Current scope totals",
        "metrics.sessions": "Sessions",
        "metrics.running": "Running",
        "metrics.pinned": "Pinned",
        "metrics.archived": "Archived",
        "metrics.usageLabel": "Token usage in this scope",
        "metrics.tokens": "Tokens",
        "metrics.cost": "Estimated cost",
        "metrics.tokensTitle": "Total {tokens} tokens across {sessions} sessions with recorded usage.",
        "metrics.costTitle": "Estimated {cost} using the current prices for {priced} priced tokens. {unpriced} tokens have no price.",
        "metrics.costTitleAll": "Estimated {cost} using the current prices.",
        "metrics.noUsage": "No token usage recorded in this scope.",
        "metrics.incomplete": "{count} sessions lack usage details",
        "metrics.costIncomplete": "Some sessions lack usage details, so this cost may be incomplete.",
        "metrics.partial": "{tokens} unpriced",
        "metrics.usageLabelFiltered": "Token usage in filtered results",
        "metrics.filteredScope": "Filtered results · {visible} / {total} sessions",
        "metrics.filteredNoUsage": "No token usage recorded in the filtered results.",
        "metrics.filteredEmpty": "No sessions match the current filters.",
        "metrics.filteredTokensTitle": "Filtered results: {tokens} tokens across {sessions} sessions with recorded usage.",
        "metrics.filteredPrefix": "Filtered results.",
        "metrics.prices": "Price settings",
        "metrics.pricesTitle": "Edit model prices and aliases",
        "sort.label": "Sort sessions",
        "sort.recent": "Recent activity",
        "sort.oldest": "Oldest first",
        "sort.title": "Title A–Z",
        "sort.tokens": "Token usage (high to low)",
        "sort.cost": "Estimated cost (high to low)",
        "list.label": "Session list",
        "list.selectAll": "Select all {count} visible sessions",
        "list.check": "Select {title}",
        "list.open": "Open conversation",
        "list.pin": "Pin session",
        "list.unpin": "Unpin session",
        "list.archive": "Archive session",
        "list.restore": "Restore session",
        "list.showMore": "Show more ({count} remaining)",
        "list.waiting": "Waiting for you",
        "list.failed": "Update failed",
        "tag.pinned": "Pinned",
        "tag.migration": "Needs migration",
        "status.idle": "Idle",
        "status.running": "Running",
        "status.waiting": "Waiting for you",
        "status.failed": "Update failed",
        "status.unread": "Unread update",
        "status.archived": "Archived",
        "search.found": "Found in conversations",
        "search.also": "Also mentioned in conversations",
        "search.searching": "Searching conversation text…",
        "search.unavailable": "Conversation search is unavailable.",
        "search.hits": "{count} matches",
        "search.clear": "Clear search",
        "search.everywhere": "Search all sessions",
        "quick.label": "Quick search",
        "quick.filters": "Quick filters",
        "quick.pending": "Pending",
        "quick.noted": "With notes",
        "quick.running": "Running",
        "quick.archived": "Archived",
        "quick.tags": "Filter by tag",
        "quick.recent": "Recent searches",
        "quick.clearRecent": "Clear recent searches",
        "quick.results": "Matches",
        "quick.noMatches": "No title, tag, or note matches in this scope.",
        "quick.tip": "Use tag:, note:, and is: in the search box to narrow results.",
        "quick.hint": "↑↓ move · Enter inspect · {mod}+Enter open",
        "empty.search.title": "No matches",
        "empty.search.body": "Try a shorter title, a workspace name, or a phrase from the conversation.",
        "empty.search.scopedBody": "There are matches outside this view. Search every workspace and session.",
        "empty.archived.title": "No archived sessions",
        "empty.archived.body": "When you archive a session, it waits here until you restore it.",
        "empty.filter.title": "Nothing in this view",
        "empty.filter.body": "No sessions match the current filter.",
        "empty.showAll": "Show all",
        "empty.workspace.title": "This workspace is quiet",
        "empty.workspace.body": "Start a new session here and it will appear in this list.",
        "empty.unfiled.title": "Nothing unfiled",
        "empty.unfiled.body": "Sessions that do not belong to any workspace appear here.",
        "empty.noWorkspace.title": "Add your first workspace",
        "empty.noWorkspace.body": "Register a folder to group its sessions. You can add more workspaces whenever you like.",
        "empty.all.title": "No sessions yet",
        "empty.all.body": "Start a conversation in one of your workspaces.",
        "dialog.cancel": "Cancel",
        "dialog.renameWorkspace.title": "Rename workspace",
        "dialog.renameWorkspace.description": "Choose a clear name. It does not have to match the folder name.",
        "dialog.renameWorkspace.label": "Workspace name",
        "dialog.renameWorkspace.placeholder": "Workspace name",
        "dialog.renameWorkspace.confirm": "Save name",
        "dialog.renameSession.title": "Rename session",
        "dialog.renameSession.description": "A clear title makes this session easier to find in this list.",
        "dialog.renameSession.label": "Session title",
        "dialog.renameSession.placeholder": "Untitled session",
        "dialog.renameSession.confirm": "Save title",
        "dialog.deleteWorkspace.title": "Remove this workspace?",
        "dialog.deleteWorkspace.body": "The workspace registration is removed. Its sessions remain in DSH and move to Unfiled; its session logs and project files are untouched.",
        "dialog.deleteWorkspace.confirm": "Remove workspace",
        "dialog.deleteWorkspaceSessions.title": "Permanently delete “{title}” and its sessions?",
        "dialog.deleteWorkspaceSessions.titleOne": "Permanently delete “{title}” and its session?",
        "dialog.deleteWorkspaceSessions.descriptionOne": "The workspace at “{path}” and its single session will be permanently deleted, including the session’s conversation log and projection cache. Sessions in other workspaces are not affected. Files and folders inside this workspace’s project directory are untouched. This cannot be undone.",
        "dialog.deleteWorkspaceSessions.descriptionMany": "The workspace at “{path}” and all {count} sessions it accounts for will be permanently deleted, including each session’s conversation log and projection cache. Sessions in other workspaces are not affected. Files and folders inside this workspace’s project directory are untouched. This cannot be undone.",
        "dialog.deleteWorkspaceSessions.hiddenOne": "This also deletes 1 session that is not shown in this list, such as a blank, subagent, or side-chat session.",
        "dialog.deleteWorkspaceSessions.hiddenMany": "This also deletes {count} sessions that are not shown in this list, such as blank, subagent, or side-chat sessions.",
        "dialog.deleteWorkspaceSessions.confirm": "Delete permanently",
        "dialog.deleteSession.title": "Permanently delete this session?",
        "dialog.deleteSession.titleMany": "Permanently delete {count} sessions?",
        "dialog.deleteSession.description": "The conversation log, its projection cache, and its workspace accounting are permanently removed. Files and folders in the workspace are not affected. This cannot be undone.",
        "dialog.deleteSession.listLabel": "Will be permanently deleted",
        "dialog.deleteSession.confirm": "Delete permanently",
        "dialog.deleteSession.working": "Deleting…",
        "dialog.working": "Working…",
        "dialog.stopArchive.title": "Stop running work?",
        "dialog.stopArchive.bodyOne": "This session is still working. Stopping its turn, subagents, jobs, and reminders archives it; the stopped work does not resume.",
        "dialog.stopArchive.bodyMany": "{count} selected sessions still have running work. Stop that work and archive them. The stopped work does not resume.",
        "dialog.stopArchive.bodyWorkspace": "Some sessions in “{title}” still have running work. Stop that work, then archive every session in this workspace. The stopped work does not resume.",
        "dialog.stopArchive.listLabel": "Sessions with running work",
        "dialog.stopArchive.confirmOne": "Stop & archive",
        "dialog.stopArchive.confirmMany": "Stop & archive all",
        "dialog.stopArchive.working": "Working…",
        "toast.workspaceRenamed": "Workspace renamed",
        "toast.workspaceDeleted": "Workspace removed; sessions kept in Unfiled",
        "toast.workspaceSessionsDeletedOne": "Workspace and its session permanently deleted",
        "toast.workspaceSessionsDeletedMany": "Workspace and its {count} sessions permanently deleted",
        "toast.workspaceAdded": "Workspace added",
        "toast.workspaceFound": "Workspace already registered",
        "toast.pathCopied": "Workspace path copied",
        "toast.sessionRenamed": "Session renamed",
        "toast.sessionPinned": "Session pinned",
        "toast.sessionUnpinned": "Session unpinned",
        "toast.sessionArchived": "Session archived",
        "toast.sessionUnarchived": "Session restored",
        "toast.sessionForked": "Fork created",
        "toast.sessionIdCopied": "Session ID copied",
        "toast.sessionDeleted": "Session permanently deleted",
        "toast.deletedMany": "Permanently deleted {count} sessions",
        "toast.deletePartial": "Permanently deleted {done} of {total} sessions",
        "toast.undo": "Undo",
        "toast.dismiss": "Dismiss notification",
        "toast.actionFailed": "That didn't work",
        "toast.copyFailed": "Could not copy",
        "toast.nothingToArchive": "There are no active sessions to archive",
        "toast.workspaceArchived": "Archived {count} sessions",
        "toast.bulkPinned": "Pinned {count} sessions",
        "toast.bulkUnpinned": "Unpinned {count} sessions",
        "toast.bulkArchived": "Archived {count} sessions",
        "toast.bulkRestored": "Restored {count} sessions",
        "toast.partial": "{done} completed, {failed} failed.",
        "progress.archiveAll": "Archiving sessions in “{title}”…",
        "bulk.title": "{count} selected",
        "bulk.body": "Actions apply to every selected session. Use the checkboxes in the list to adjust the selection.",
        "bulk.summary": "{active} active · {archived} archived · {pinned} pinned",
        "bulk.barLabel": "Selection actions",
        "bulk.more": "More bulk actions",
        "bulk.listMore": "and {count} more",
        "bulk.pin": "Pin ({count})",
        "bulk.unpin": "Unpin ({count})",
        "bulk.archive": "Archive ({count})",
        "bulk.restore": "Restore ({count})",
        "bulk.delete": "Delete ({count})",
        "bulk.clear": "Clear selection",
        "bulk.progressPin": "Pinning sessions…",
        "bulk.progressUnpin": "Unpinning sessions…",
        "bulk.progressArchive": "Archiving sessions…",
        "bulk.progressRestore": "Restoring sessions…",
        "inspector.label": "Inspector",
        "inspector.close": "Close details",
        "inspector.open": "Open conversation",
        "inspector.restore": "Restore session",
        "inspector.rename": "Rename",
        "inspector.fork": "Fork",
        "inspector.copyId": "Copy ID",
        "inspector.pin": "Pin",
        "inspector.unpin": "Unpin",
        "inspector.archive": "Archive session",
        "inspector.delete": "Delete session",
        "inspector.archivedNote": "Archived sessions stay out of the way until restored. Restore this one to open its conversation.",
        "inspector.workspaceSection": "Workspace",
        "inspector.detailsSection": "Details",
        "inspector.viewWorkspace": "Show workspace sessions",
        "inspector.lastActivity": "Last activity",
        "inspector.agentPreset": "Agent preset",
        "inspector.sessionId": "Session ID",
        "inspector.status": "Status",
        "inspector.noSelectionTitle": "Nothing selected",
        "inspector.noSelectionBody": "Select a session in the list to see its workspace, status, and actions.",
        "usage.tokens": "{value} tokens",
        "usage.cost": "≈ {amount}",
        "usage.tooltip": "Token usage: {tokens}. Estimated cost: {cost}.",
        "usage.tooltipNoCost": "Token usage: {tokens}.",
        "usage.unpriced": "Not priced",
        "inspector.usageSection": "Token usage",
        "inspector.usageTotal": "Total",
        "inspector.usageUncached": "Input · cache miss",
        "inspector.usageCacheRead": "Input · cache hit",
        "inspector.usageCacheWrite": "Input · cache write",
        "inspector.usageOutput": "Output",
        "inspector.usageEmpty": "No token usage recorded yet.",
        "inspector.usageModels": "Models",
        "inspector.cost": "Estimated cost",
        "inspector.costPending": "Calculating an estimate…",
        "inspector.costUnavailable": "Cost data is unavailable for this session.",
        "inspector.costNote": "Estimated from DeepSeek's official list prices as of 2026-12-14, including cache and peak / off-peak rates. Actual charges may differ.",
        "inspector.costThirdParty": "This session includes models served by a third-party provider. Their cost comes from this panel's price table as a reference, not that provider's bill.",
        "inspector.costUnpriced": "The models in this session are not priced in the current price table, so no cost is shown.",
        "inspector.costPartial": "The estimate includes only priced models; {tokens} more tokens are not included.",
        "inspector.costCustom": "Estimated from the prices you set in Price settings. Official rates were last checked 2026-12-14.",
        "pricing.title": "Price settings",
        "pricing.description": "Set peak rates per one million tokens. Off-peak rates are the peak rates multiplied by the off-peak multiplier. These values only affect this panel's estimates.",
        "pricing.currency": "Currency",
        "pricing.currencyCny": "CNY (¥)",
        "pricing.currencyUsd": "USD ($)",
        "pricing.model.flash": "DeepSeek Flash",
        "pricing.model.pro": "DeepSeek V4 Pro",
        "pricing.peakRates": "Peak rates / 1M tokens",
        "pricing.miss": "Cache miss",
        "pricing.hit": "Cache hit",
        "pricing.write": "Cache write",
        "pricing.output": "Output",
        "pricing.factor": "Off-peak multiplier",
        "pricing.factorHint": "0.5 means off-peak rates are half of peak.",
        "pricing.aliases": "Model aliases",
        "pricing.aliasesHint": "Map another model ID to a priced model. Matching is case-insensitive.",
        "pricing.aliasModel": "Model ID",
        "pricing.aliasTarget": "Priced as",
        "pricing.aliasAdd": "Add alias",
        "pricing.aliasRemove": "Remove alias",
        "pricing.aliasEmpty": "No custom aliases yet.",
        "pricing.aliasInvalid": "Use a model ID with letters, digits, dots, dashes, underscores, colons, slashes, or plus signs.",
        "pricing.aliasDuplicate": "Model IDs must be unique.",
        "pricing.invalid": "Price settings are invalid. Check the rates and alias names.",
        "pricing.invalidRate": "Enter a non-negative number for every rate.",
        "pricing.invalidFactor": "The off-peak multiplier must be between 0 and 1.",
        "pricing.loading": "Loading prices…",
        "pricing.reset": "Restore official rates",
        "pricing.resetTitle": "Restore the official peak rates and the 0.5 off-peak multiplier for this currency.",
        "pricing.save": "Save prices",
        "pricing.saving": "Saving…",
        "pricing.storageNote": "Saved in your DSH home folder. Estimates only; actual charges come from your provider.",
        "pricing.unavailable": "Price settings are unavailable. Check that the plugin's Host half is loaded.",
        "toast.pricesSaved": "Price settings saved",
        "top.trash": "Recycle bin",
        "top.trashCount": "Recycle bin ({count})",
        "top.trashTitle": "Open recycle bin",
        "top.audit": "Delete audit",
        "top.auditTitle": "View deletion audit",
        "tags.section": "Tags",
        "tags.placeholder": "Add a tag…",
        "tags.add": "Add tag",
        "tags.remove": "Remove tag {tag}",
        "tags.empty": "No tags yet.",
        "tags.invalid": "Tags must be 1–32 characters with no control characters.",
        "tags.limit": "A session can have at most 12 tags.",
        "tags.bulkPlaceholder": "Tag checked sessions…",
        "tags.bulkAdd": "Add to all",
        "tags.bulkRemove": "Remove from all",
        "tags.saved": "Tags updated",
        "tags.failed": "Tags could not be updated.",
        "views.label": "Saved views",
        "views.none": "No saved view",
        "views.save": "Save view",
        "views.delete": "Delete view",
        "views.saveTitle": "Save current view",
        "views.description": "The view stores the current scope, search, filters, and sort order, not selected sessions.",
        "views.nameLabel": "View name",
        "views.namePlaceholder": "e.g. High-token cleanup",
        "views.saveConfirm": "Save view",
        "views.saved": "View saved",
        "views.deleted": "View deleted",
        "views.nameInvalid": "Enter a view name of up to 60 characters.",
        "filters.advanced": "Advanced filters",
        "filters.clear": "Clear advanced filters",
        "filters.tags": "Tags",
        "filters.tagsHint": "Matches any selected tag.",
        "filters.model": "Model",
        "filters.anyModel": "Any model",
        "filters.preset": "Agent preset",
        "filters.anyPreset": "Any preset",
        "filters.date": "Last active",
        "filters.dateAny": "Any time",
        "filters.dateToday": "Today",
        "filters.dateYesterday": "Yesterday",
        "filters.date7d": "Last 7 days",
        "filters.date30d": "Last 30 days",
        "filters.date90d": "Last 90 days",
        "filters.dateHint": "Relative ranges use your local calendar and stay relative when saved in a view. Editing the dates below switches to a custom range.",
        "filters.from": "Active from",
        "filters.to": "Active until",
        "filters.minTokens": "Min tokens",
        "filters.maxTokens": "Max tokens",
        "filters.needsMigration": "Needs migration",
        "filters.hasUnpriced": "Has unpriced tokens",
        "filters.noTags": "No tags available yet.",
        "filters.invalidRange": "Minimum tokens cannot exceed maximum tokens.",
        "pending.section": "Pending",
        "pending.mark": "Mark as pending",
        "pending.markDone": "Mark as done",
        "pending.badge": "Pending",
        "pending.markedAt": "Marked {time}",
        "pending.archivedHint": "Restore this session to add it to the pending center.",
        "pending.centerTitle": "Pending center",
        "pending.centerDescription": "Sessions waiting for your attention and sessions you marked for follow-up.",
        "pending.close": "Close",
        "pending.emptyTitle": "Nothing pending",
        "pending.emptyBody": "Sessions waiting for you or marked as pending appear here.",
        "pending.groupAttention": "Needs attention",
        "pending.groupAttentionHint": "Waiting for you, unread updates, or failed turns.",
        "pending.groupFollowUps": "Marked as pending",
        "pending.groupFollowUpsHint": "Sessions you chose to follow up on.",
        "pending.complete": "Mark done",
        "pending.inspect": "Details",
        "pending.open": "Open",
        "pending.completeLabel": "Mark {title} as done",
        "pending.inspectLabel": "View details for {title}",
        "pending.openLabel": "Open conversation for {title}",
        "pending.completed": "Marked as done",
        "pending.markedToast": "Marked as pending",
        "pending.unmarkedToast": "Removed from pending",
        "notes.section": "Note",
        "notes.placeholder": "Add context, next steps, or a reminder…",
        "notes.label": "Session note",
        "notes.save": "Save note",
        "notes.saving": "Saving…",
        "notes.delete": "Delete note",
        "notes.saved": "Note saved",
        "notes.deleted": "Note deleted",
        "notes.updatedAt": "Updated {time}",
        "notes.invalid": "Notes can be up to 2000 characters and cannot contain unsupported control characters.",
        "notes.counter": "{count}/{max}",
        "notes.rowHint": "Note: {text}",
        "trash.title": "Recycle bin",
        "trash.description": "Sessions here are removed from DSH but their files stay in this recycle bin until you restore them or delete them permanently.",
        "trash.emptyTitle": "Recycle bin is empty",
        "trash.emptyBody": "Use Move to recycle bin in the inspector or bulk actions; sessions you move here can be restored from this panel.",
        "trash.close": "Close",
        "trash.restore": "Restore",
        "trash.restoreOne": "Restore {title}",
        "trash.purge": "Delete permanently",
        "trash.purgeOne": "Permanently delete {title}",
        "trash.empty": "Empty recycle bin",
        "trash.movedAt": "Moved {time}",
        "trash.workspace": "Workspace: {workspace}",
        "trash.unfiled": "Unfiled",
        "trash.working": "Working…",
        "trash.move": "Move to recycle bin",
        "trash.moveBulk": "Move {count} to recycle bin",
        "dialog.purgeTrash.title": "Delete permanently?",
        "dialog.purgeTrash.body": "The session “{title}” and its stored files will be permanently deleted from the recycle bin. This cannot be undone.",
        "dialog.purgeTrash.confirm": "Delete permanently",
        "dialog.emptyTrash.title": "Empty recycle bin?",
        "dialog.emptyTrash.body": "All {count} sessions in the recycle bin and their stored files will be permanently deleted. This cannot be undone.",
        "dialog.emptyTrash.confirm": "Empty recycle bin",
        "audit.title": "Deletion audit",
        "audit.description": "Recent recycle-bin and permanent-deletion operations recorded by this panel.",
        "audit.empty": "No deletion activity recorded yet.",
        "audit.loading": "Loading audit…",
        "audit.close": "Close",
        "audit.refresh": "Refresh",
        "audit.total": "{count} records",
        "audit.sessions": "{count} sessions",
        "audit.workspace": "Workspace {title}",
        "audit.workspaces": "{count} workspaces",
        "audit.ids": "IDs: {ids}",
        "audit.action.trash.move": "Moved to recycle bin",
        "audit.action.trash.restore": "Restored from recycle bin",
        "audit.action.trash.purge": "Permanently deleted from recycle bin",
        "audit.action.trash.empty": "Emptied recycle bin",
        "audit.action.delete.sessions": "Permanently deleted sessions",
        "audit.action.delete.workspace": "Permanently deleted workspace and sessions",
        "audit.action.workspace.remove": "Removed workspace (kept sessions)",
        "audit.outcome.success": "Completed",
        "audit.outcome.partial": "Partially completed",
        "audit.outcome.failed": "Failed",
        "export.title": "Export sessions",
        "export.titleOne": "Export session",
        "export.description": "Markdown and JSON read the stored session logs. CSV includes session metadata, tags, and the current usage estimate.",
        "export.format": "Format",
        "export.formatMarkdown": "Markdown",
        "export.formatMarkdownHint": "Readable current conversation surface.",
        "export.formatJson": "JSON",
        "export.formatJsonHint": "Complete stored header and raw event log.",
        "export.formatCsv": "CSV",
        "export.formatCsvHint": "One metadata and usage row per session.",
        "export.confirm": "Export",
        "export.working": "Preparing export…",
        "export.done": "Export downloaded",
        "export.failed": "Export failed",
        "export.tooMany": "Markdown and JSON export support up to 50 sessions at a time. Use CSV for a larger selection.",
        "actions.export": "Export",
        "toast.trashMoved": "Moved to recycle bin",
        "toast.trashMovedMany": "Moved {count} sessions to recycle bin",
        "toast.trashRestored": "Session restored",
        "toast.trashRestoredMany": "Restored {count} sessions",
        "toast.refreshRequired": "Refresh the page if the restored session does not appear.",
        "toast.trashPurged": "Permanently deleted from recycle bin",
        "toast.trashEmptied": "Recycle bin emptied",
        "toast.trashActionFailed": "Recycle bin action failed",
        "toast.auditUnavailable": "The action completed, but the deletion audit entry could not be written.",
        "error.dataUnavailable": "Saved tags, notes, pending marks, views, and recycle-bin data are unavailable. Refresh the page; if it still fails, restart DSH so the updated Host half loads.",
        "error.dataInvalid": "Saved panel data is invalid and was not changed.",
        "error.viewDuplicate": "A saved view with that name already exists.",
        "error.viewLimit": "You can save at most 50 views.",
        "error.viewNotFound": "That saved view no longer exists.",
        "error.restoreConflict": "A session with that ID already exists; nothing was restored.",
        "error.trashEntryMissing": "That recycle-bin entry no longer exists.",
        "error.trashActionFailed": "Recycle-bin operation failed.",
        "error.noSessionFiles": "A session has no stored files that can be moved to the recycle bin.",
        "error.trashFull": "The recycle bin is full.",
        "error.exportUnavailable": "Export is unavailable in this DSH host.",
        "error.exportSessionMissing": "A selected session could not be read for export.",
        "error.exportTooMany": "Markdown and JSON export support up to 50 sessions at a time.",
        "error.exportCsvTooMany": "CSV export supports up to 500 sessions at a time.",
        "error.exportLocal": "The export could not be downloaded.",
        "error.required": "Enter a name first.",
        "error.generic": "Something went wrong. Please try again.",
        "error.nameConflict": "A workspace with that name already exists.",
        "error.invalidPath": "That folder can't be used as a workspace.",
        "error.workspaceGone": "That workspace no longer exists.",
        "error.sessionGone": "That session no longer exists.",
        "error.sessionActive": "This session still has running work.",
        "error.titleInvalid": "That title can't be used.",
        "error.migrationRequired": "This session needs to be migrated before it can be forked. Open it first, then try again.",
        "error.writerHeld": "This session is being edited in another window.",
        "error.forkUnavailable": "This session can't be forked yet.",
        "error.pickerUnavailable": "Folder picking isn't available in this DSH host.",
        "error.pickerUnreadable": "That folder couldn't be opened.",
        "error.workspaceSync": "Live workspace updates are temporarily unavailable. The page will reconnect automatically.",
        "error.deleteBusy": "One or more sessions still have running work. Wait for that work to finish, or stop it first. Nothing was deleted.",
        "error.deleteLive": "The live session couldn't be taken offline safely. Restart DSH and try again. Nothing was deleted.",
        "error.deleteUnsupported": "This DSH installation stores sessions in a format that can't be deleted yet. Nothing was deleted.",
        "error.deleteFailed": "Some deletion work did not finish. Check the list and try again.",
        "error.deleteUnavailable": "Permanent deletion is unavailable right now. Refresh the page or restart DSH and try again.",
        "error.deleteTooMany": "At most 500 sessions can be deleted at a time. Select fewer sessions and try again.",
        "error.workspaceDeletePartial": "Some sessions could not be deleted. Permanently deleted {done} of {total}; the workspace was kept.",
        "error.workspaceRegistrationDeleteFailed": "All sessions were deleted, but the workspace registration could not be removed. Try again."
      },
      zh: {
        "nav.label": "工作区与会话管理",
        "top.subtitle": "搜索、归档、清理与 Token 用量",
        "top.addWorkspace": "添加工作区",
        "top.searchLabel": "搜索会话和工作区",
        "top.searchPlaceholder": "搜索会话、标签、备注…",
        "top.clearSearch": "清除搜索",
        "top.pending": "待处理",
        "top.pendingCount": "待处理（{count}）",
        "top.pendingTitle": "打开待处理中心",
        "rail.label": "工作区导航",
        "rail.workspaces": "工作区",
        "rail.all": "全部工作区",
        "rail.unfiled": "未归类",
        "rail.add": "添加工作区",
        "scope.kicker.overview": "总览",
        "scope.kicker.workspace": "工作区",
        "scope.all.title": "全部工作区",
        "scope.all.meta": "{workspaces} 个工作区 · {sessions} 个会话",
        "scope.unfiled.title": "未归类",
        "scope.unfiled.meta": "{sessions} 个未归类会话",
        "scope.workspace.meta": "{sessions} 个会话",
        "scope.menu": "工作区操作",
        "scope.rename": "重命名工作区",
        "scope.copyPath": "复制工作区路径",
        "scope.archiveAll": "归档全部会话",
        "scope.delete": "移除工作区（保留会话）",
        "scope.deleteWithSessions": "永久删除工作区及其会话",
        "scope.newSession": "新建会话",
        "filter.label": "筛选会话",
        "filter.all": "全部",
        "filter.active": "活跃",
        "filter.pending": "待处理",
        "filter.pinned": "已置顶",
        "filter.running": "运行中",
        "filter.archived": "已归档",
        "metrics.label": "当前范围统计",
        "metrics.sessions": "会话",
        "metrics.running": "运行中",
        "metrics.pinned": "已置顶",
        "metrics.archived": "已归档",
        "metrics.usageLabel": "当前范围 Token 用量",
        "metrics.tokens": "Token",
        "metrics.cost": "估算费用",
        "metrics.tokensTitle": "当前范围已记录用量的 {sessions} 个会话共 {tokens} Token。",
        "metrics.costTitle": "按当前单价估算为 {cost}，统计 {priced} 个已计价 Token；另有 {unpriced} Token 未计价。",
        "metrics.costTitleAll": "按当前单价估算为 {cost}。",
        "metrics.noUsage": "当前范围还没有 Token 用量记录。",
        "metrics.incomplete": "{count} 个会话缺少用量明细",
        "metrics.costIncomplete": "部分会话缺少用量明细，费用可能不完整。",
        "metrics.partial": "{tokens} Token 未计价",
        "metrics.usageLabelFiltered": "筛选结果 Token 用量",
        "metrics.filteredScope": "筛选结果 · {visible}/{total} 个会话",
        "metrics.filteredNoUsage": "筛选结果中还没有 Token 用量记录。",
        "metrics.filteredEmpty": "当前筛选条件下没有会话。",
        "metrics.filteredTokensTitle": "筛选结果中已记录用量的 {sessions} 个会话共 {tokens} Token。",
        "metrics.filteredPrefix": "筛选结果：",
        "metrics.prices": "价格设置",
        "metrics.pricesTitle": "编辑模型价格与别名",
        "sort.label": "排序方式",
        "sort.recent": "最近活跃",
        "sort.oldest": "最早优先",
        "sort.title": "标题 A–Z",
        "sort.tokens": "Token 用量（从高到低）",
        "sort.cost": "估算费用（从高到低）",
        "list.label": "会话列表",
        "list.selectAll": "选择全部 {count} 个可见会话",
        "list.check": "选择 {title}",
        "list.open": "打开对话",
        "list.pin": "置顶会话",
        "list.unpin": "取消置顶",
        "list.archive": "归档会话",
        "list.restore": "恢复会话",
        "list.showMore": "显示更多（剩余 {count} 个）",
        "list.waiting": "等待你处理",
        "list.failed": "更新失败",
        "tag.pinned": "已置顶",
        "tag.migration": "需要迁移",
        "status.idle": "空闲",
        "status.running": "运行中",
        "status.waiting": "等待你处理",
        "status.failed": "更新失败",
        "status.unread": "有未读更新",
        "status.archived": "已归档",
        "search.found": "对话中命中",
        "search.also": "对话中也有提及",
        "search.searching": "正在搜索对话内容…",
        "search.unavailable": "对话内容搜索暂不可用。",
        "search.hits": "{count} 条结果",
        "search.clear": "清除搜索",
        "search.everywhere": "搜索全部会话",
        "quick.label": "快捷搜索",
        "quick.filters": "快捷筛选",
        "quick.pending": "待处理",
        "quick.noted": "有备注",
        "quick.running": "运行中",
        "quick.archived": "已归档",
        "quick.tags": "按标签筛选",
        "quick.recent": "最近搜索",
        "quick.clearRecent": "清除最近搜索",
        "quick.results": "匹配结果",
        "quick.noMatches": "当前范围内没有标题、标签或备注匹配。",
        "quick.tip": "可在搜索框中使用 tag:、note: 和 is: 进一步筛选。",
        "quick.hint": "↑↓ 选择 · Enter 查看 · {mod}+Enter 打开对话",
        "empty.search.title": "没有找到匹配项",
        "empty.search.body": "试试更短的关键词、工作区名称，或对话中的一句话。",
        "empty.search.scopedBody": "当前视图之外还有匹配项，可在全部工作区和会话中继续搜索。",
        "empty.archived.title": "没有已归档的会话",
        "empty.archived.body": "归档后的会话会保留在这里，直到你取消归档。",
        "empty.filter.title": "此视图暂无会话",
        "empty.filter.body": "没有符合当前筛选条件的会话。",
        "empty.showAll": "查看全部",
        "empty.workspace.title": "这个工作区还没有会话",
        "empty.workspace.body": "在这里新建会话后，它会出现在此列表中。",
        "empty.unfiled.title": "没有未归类会话",
        "empty.unfiled.body": "不属于任何工作区的会话会出现在这里。",
        "empty.noWorkspace.title": "添加第一个工作区",
        "empty.noWorkspace.body": "注册一个文件夹来整理其中的会话，之后也可以随时添加更多工作区。",
        "empty.all.title": "还没有会话",
        "empty.all.body": "在任意工作区中开始第一段对话。",
        "dialog.cancel": "取消",
        "dialog.renameWorkspace.title": "重命名工作区",
        "dialog.renameWorkspace.description": "选择一个清晰的名称，不必与文件夹名称一致。",
        "dialog.renameWorkspace.label": "工作区名称",
        "dialog.renameWorkspace.placeholder": "工作区名称",
        "dialog.renameWorkspace.confirm": "保存名称",
        "dialog.renameSession.title": "重命名会话",
        "dialog.renameSession.description": "清晰的标题能帮你在列表中更快找到它。",
        "dialog.renameSession.label": "会话标题",
        "dialog.renameSession.placeholder": "未命名会话",
        "dialog.renameSession.confirm": "保存标题",
        "dialog.deleteWorkspace.title": "移除这个工作区？",
        "dialog.deleteWorkspace.body": "将移除工作区注册；其中的会话会保留并移入“未归类”，会话日志与项目文件都不受影响。",
        "dialog.deleteWorkspace.confirm": "移除工作区",
        "dialog.deleteWorkspaceSessions.title": "永久删除“{title}”及其全部会话？",
        "dialog.deleteWorkspaceSessions.titleOne": "永久删除“{title}”及其会话？",
        "dialog.deleteWorkspaceSessions.descriptionOne": "“{path}”工作区及其唯一的会话将被永久删除，包括该会话的对话日志与投影缓存；其他工作区中的会话不受影响，该工作区项目目录里的文件和文件夹不会被改动。此操作无法撤销。",
        "dialog.deleteWorkspaceSessions.descriptionMany": "“{path}”工作区及其全部 {count} 个会话将被永久删除，包括各会话的对话日志与投影缓存；其他工作区中的会话不受影响，该工作区项目目录里的文件和文件夹不会被改动。此操作无法撤销。",
        "dialog.deleteWorkspaceSessions.hiddenOne": "这还会删除 1 个当前列表里不显示的会话（例如空白会话、子代理会话或侧聊会话）。",
        "dialog.deleteWorkspaceSessions.hiddenMany": "这还会删除 {count} 个当前列表里不显示的会话（例如空白会话、子代理会话或侧聊会话）。",
        "dialog.deleteWorkspaceSessions.confirm": "永久删除",
        "dialog.deleteSession.title": "永久删除这个会话？",
        "dialog.deleteSession.titleMany": "永久删除 {count} 个会话？",
        "dialog.deleteSession.description": "会话日志、投影缓存及其在工作区中的归属记录都会被永久移除。工作区里的文件与文件夹不受影响。此操作无法撤销。",
        "dialog.deleteSession.listLabel": "将被永久删除",
        "dialog.deleteSession.confirm": "永久删除",
        "dialog.deleteSession.working": "正在删除…",
        "dialog.working": "正在处理…",
        "dialog.stopArchive.title": "停止正在运行的工作？",
        "dialog.stopArchive.bodyOne": "这个会话仍有工作在进行。停止其当前回合、子代理、后台任务和提醒后再归档；被停止的工作不会自动恢复。",
        "dialog.stopArchive.bodyMany": "{count} 个所选会话仍有工作在进行。停止这些工作后再归档；被停止的工作不会自动恢复。",
        "dialog.stopArchive.bodyWorkspace": "“{title}”中仍有会话在工作。停止这些工作后归档该工作区的全部会话；被停止的工作不会自动恢复。",
        "dialog.stopArchive.listLabel": "仍有工作进行的会话",
        "dialog.stopArchive.confirmOne": "停止并归档",
        "dialog.stopArchive.confirmMany": "全部停止并归档",
        "dialog.stopArchive.working": "正在处理…",
        "toast.workspaceRenamed": "工作区已重命名",
        "toast.workspaceDeleted": "工作区已移除，会话已保留并移入“未归类”",
        "toast.workspaceSessionsDeletedOne": "工作区及其会话已永久删除",
        "toast.workspaceSessionsDeletedMany": "工作区及其 {count} 个会话已永久删除",
        "toast.workspaceAdded": "工作区已添加",
        "toast.workspaceFound": "该工作区已在列表中",
        "toast.pathCopied": "已复制工作区路径",
        "toast.sessionRenamed": "会话已重命名",
        "toast.sessionPinned": "会话已置顶",
        "toast.sessionUnpinned": "已取消置顶",
        "toast.sessionArchived": "会话已归档",
        "toast.sessionUnarchived": "会话已恢复",
        "toast.sessionForked": "已创建分支",
        "toast.sessionIdCopied": "已复制会话 ID",
        "toast.sessionDeleted": "会话已永久删除",
        "toast.deletedMany": "已永久删除 {count} 个会话",
        "toast.deletePartial": "已永久删除 {done}/{total} 个会话",
        "toast.undo": "撤销",
        "toast.dismiss": "关闭通知",
        "toast.actionFailed": "操作未完成",
        "toast.copyFailed": "复制失败",
        "toast.nothingToArchive": "没有可归档的会话",
        "toast.workspaceArchived": "已归档 {count} 个会话",
        "toast.bulkPinned": "已置顶 {count} 个会话",
        "toast.bulkUnpinned": "已取消置顶 {count} 个会话",
        "toast.bulkArchived": "已归档 {count} 个会话",
        "toast.bulkRestored": "已恢复 {count} 个会话",
        "toast.partial": "已完成 {done} 个，失败 {failed} 个。",
        "progress.archiveAll": "正在归档“{title}”中的会话…",
        "bulk.title": "已选择 {count} 个会话",
        "bulk.body": "操作会应用到所有已选会话；可通过列表中的复选框调整选择。",
        "bulk.summary": "{active} 个活跃 · {archived} 个已归档 · {pinned} 个已置顶",
        "bulk.barLabel": "选择操作",
        "bulk.more": "更多批量操作",
        "bulk.listMore": "以及另外 {count} 个",
        "bulk.pin": "置顶（{count}）",
        "bulk.unpin": "取消置顶（{count}）",
        "bulk.archive": "归档（{count}）",
        "bulk.restore": "恢复（{count}）",
        "bulk.delete": "删除（{count}）",
        "bulk.clear": "清除选择",
        "bulk.progressPin": "正在置顶会话…",
        "bulk.progressUnpin": "正在取消置顶…",
        "bulk.progressArchive": "正在归档会话…",
        "bulk.progressRestore": "正在恢复会话…",
        "inspector.label": "详情",
        "inspector.close": "关闭详情",
        "inspector.open": "打开对话",
        "inspector.restore": "恢复会话",
        "inspector.rename": "重命名",
        "inspector.fork": "创建分支",
        "inspector.copyId": "复制 ID",
        "inspector.pin": "置顶",
        "inspector.unpin": "取消置顶",
        "inspector.archive": "归档会话",
        "inspector.delete": "删除会话",
        "inspector.archivedNote": "已归档的会话不会打扰日常使用；恢复后即可打开对话。",
        "inspector.workspaceSection": "工作区",
        "inspector.detailsSection": "详情信息",
        "inspector.viewWorkspace": "查看该工作区会话",
        "inspector.lastActivity": "最近活跃",
        "inspector.agentPreset": "智能体预设",
        "inspector.sessionId": "会话 ID",
        "inspector.status": "状态",
        "inspector.noSelectionTitle": "未选择会话",
        "inspector.noSelectionBody": "在列表中选择一个会话，即可查看其工作区、状态与操作。",
        "usage.tokens": "{value} Token",
        "usage.cost": "≈ {amount}",
        "usage.tooltip": "Token 用量：{tokens}。估算费用：{cost}。",
        "usage.tooltipNoCost": "Token 用量：{tokens}。",
        "usage.unpriced": "未定价",
        "inspector.usageSection": "Token 用量",
        "inspector.usageTotal": "总计",
        "inspector.usageUncached": "输入 · 缓存未命中",
        "inspector.usageCacheRead": "输入 · 缓存命中",
        "inspector.usageCacheWrite": "输入 · 缓存写入",
        "inspector.usageOutput": "输出",
        "inspector.usageEmpty": "还没有 Token 用量记录。",
        "inspector.usageModels": "模型明细",
        "inspector.cost": "估算费用",
        "inspector.costPending": "正在计算估算费用…",
        "inspector.costUnavailable": "此会话暂时无法获取费用估算。",
        "inspector.costNote": "按 DeepSeek 官方公开价（2026-12-14）估算，含缓存与峰谷时段差异；实际扣费以平台为准。",
        "inspector.costThirdParty": "本会话包含第三方渠道提供的模型；对应费用只是按本面板价格表估算的参考，不代表该渠道的实际扣费。",
        "inspector.costUnpriced": "当前会话的模型不在当前价格表中，因此不显示金额。",
        "inspector.costPartial": "以上金额只统计已定价的模型；另有 {tokens} Token 未计入。",
        "inspector.costCustom": "按你在“价格设置”中填写的单价估算；官方牌价核对日期为 2026-12-14。",
        "pricing.title": "价格设置",
        "pricing.description": "设置每百万 Token 的峰时单价；空闲时段单价为峰时单价乘以空闲倍率。这些数值只影响本面板的估算。",
        "pricing.currency": "计价货币",
        "pricing.currencyCny": "人民币（¥）",
        "pricing.currencyUsd": "美元（$）",
        "pricing.model.flash": "DeepSeek Flash",
        "pricing.model.pro": "DeepSeek V4 Pro",
        "pricing.peakRates": "峰时单价 / 百万 Token",
        "pricing.miss": "缓存未命中",
        "pricing.hit": "缓存命中",
        "pricing.write": "缓存写入",
        "pricing.output": "输出",
        "pricing.factor": "空闲时段倍率",
        "pricing.factorHint": "0.5 表示空闲时段单价为峰时的一半。",
        "pricing.aliases": "模型别名",
        "pricing.aliasesHint": "把其他模型 ID 映射到可计价模型，匹配不区分大小写。",
        "pricing.aliasModel": "模型 ID",
        "pricing.aliasTarget": "按此计价",
        "pricing.aliasAdd": "添加别名",
        "pricing.aliasRemove": "移除别名",
        "pricing.aliasEmpty": "还没有自定义别名。",
        "pricing.aliasInvalid": "模型 ID 只能包含字母、数字、点、短横线、下划线、冒号、斜杠或加号。",
        "pricing.aliasDuplicate": "模型 ID 不能重复。",
        "pricing.invalid": "价格设置无效，请检查单价和别名。",
        "pricing.invalidRate": "请为每项单价输入非负数。",
        "pricing.invalidFactor": "空闲时段倍率需在 0 到 1 之间。",
        "pricing.loading": "正在读取价格…",
        "pricing.reset": "恢复官方单价",
        "pricing.resetTitle": "把当前货币恢复为官方峰时单价与 0.5 空闲倍率。",
        "pricing.save": "保存价格",
        "pricing.saving": "正在保存…",
        "pricing.storageNote": "保存在 DSH 主目录，仅用于估算；实际扣费以服务商账单为准。",
        "pricing.unavailable": "价格设置暂不可用，请确认插件 Host 半部已加载。",
        "toast.pricesSaved": "价格设置已保存",
        "top.trash": "回收站",
        "top.trashCount": "回收站（{count}）",
        "top.trashTitle": "打开回收站",
        "top.audit": "删除审计",
        "top.auditTitle": "查看删除审计",
        "tags.section": "标签",
        "tags.placeholder": "添加标签…",
        "tags.add": "添加标签",
        "tags.remove": "移除标签 {tag}",
        "tags.empty": "还没有标签。",
        "tags.invalid": "标签需为 1–32 个字符，且不能包含控制字符。",
        "tags.limit": "每个会话最多 12 个标签。",
        "tags.bulkPlaceholder": "给选中的会话添加或移除标签…",
        "tags.bulkAdd": "为全部添加",
        "tags.bulkRemove": "从全部移除",
        "tags.saved": "标签已更新",
        "tags.failed": "标签更新失败。",
        "views.label": "保存的视图",
        "views.none": "未应用视图",
        "views.save": "保存视图",
        "views.delete": "删除视图",
        "views.saveTitle": "保存当前视图",
        "views.description": "视图只保存当前范围、搜索词、筛选条件和排序方式，不保存勾选状态。",
        "views.nameLabel": "视图名称",
        "views.namePlaceholder": "例如：高消耗待清理",
        "views.saveConfirm": "保存视图",
        "views.saved": "视图已保存",
        "views.deleted": "视图已删除",
        "views.nameInvalid": "请输入不超过 60 个字符的视图名称。",
        "filters.advanced": "高级筛选",
        "filters.clear": "清除高级筛选",
        "filters.tags": "标签",
        "filters.tagsHint": "匹配任一已选标签。",
        "filters.model": "模型",
        "filters.anyModel": "不限模型",
        "filters.preset": "智能体预设",
        "filters.anyPreset": "不限预设",
        "filters.date": "最近活跃",
        "filters.dateAny": "不限时间",
        "filters.dateToday": "今天",
        "filters.dateYesterday": "昨天",
        "filters.date7d": "近 7 天",
        "filters.date30d": "近 30 天",
        "filters.date90d": "近 90 天",
        "filters.dateHint": "相对日期按本地日历计算，保存为视图后仍保持相对；修改下方日期会切换为自定义范围。",
        "filters.from": "活跃起始日期",
        "filters.to": "活跃截止日期",
        "filters.minTokens": "最少 Token",
        "filters.maxTokens": "最多 Token",
        "filters.needsMigration": "需要迁移",
        "filters.hasUnpriced": "含未计价 Token",
        "filters.noTags": "还没有可用标签。",
        "filters.invalidRange": "最少 Token 不能大于最多 Token。",
        "pending.section": "待处理",
        "pending.mark": "标记为待处理",
        "pending.markDone": "标记为已完成",
        "pending.badge": "待处理",
        "pending.markedAt": "标记于 {time}",
        "pending.archivedHint": "恢复此会话后才能加入待处理中心。",
        "pending.centerTitle": "待处理中心",
        "pending.centerDescription": "汇总等待你处理的会话，以及你标记为待跟进的会话。",
        "pending.close": "关闭",
        "pending.emptyTitle": "没有待处理会话",
        "pending.emptyBody": "等待你处理、有未读更新或标记为待处理的会话会出现在这里。",
        "pending.groupAttention": "需要关注",
        "pending.groupAttentionHint": "等待你处理、未读更新或更新失败的会话。",
        "pending.groupFollowUps": "已标记待处理",
        "pending.groupFollowUpsHint": "你手动标记为待处理的会话。",
        "pending.complete": "完成",
        "pending.inspect": "详情",
        "pending.open": "打开",
        "pending.completeLabel": "将 {title} 标记为已完成",
        "pending.inspectLabel": "查看 {title} 的详情",
        "pending.openLabel": "打开 {title} 的对话",
        "pending.completed": "已完成待处理",
        "pending.markedToast": "已标记为待处理",
        "pending.unmarkedToast": "已取消待处理",
        "notes.section": "备注",
        "notes.placeholder": "添加背景、下一步或提醒…",
        "notes.label": "会话备注",
        "notes.save": "保存备注",
        "notes.saving": "保存中…",
        "notes.delete": "删除备注",
        "notes.saved": "备注已保存",
        "notes.deleted": "备注已删除",
        "notes.updatedAt": "更新于 {time}",
        "notes.invalid": "备注最多 2000 个字符，且不能包含不支持的控制字符。",
        "notes.counter": "{count}/{max}",
        "notes.rowHint": "备注：{text}",
        "trash.title": "回收站",
        "trash.description": "回收站里的会话已从 DSH 列表移除，但文件会保留在这里，直到你恢复或永久删除。",
        "trash.emptyTitle": "回收站是空的",
        "trash.emptyBody": "在检查器或批量操作中选择“移入回收站”的会话会出现在这里，并可随时恢复。",
        "trash.close": "关闭",
        "trash.restore": "恢复",
        "trash.restoreOne": "恢复 {title}",
        "trash.purge": "永久删除",
        "trash.purgeOne": "永久删除 {title}",
        "trash.empty": "清空回收站",
        "trash.movedAt": "移入于 {time}",
        "trash.workspace": "工作区：{workspace}",
        "trash.unfiled": "未归类",
        "trash.working": "处理中…",
        "trash.move": "移入回收站",
        "trash.moveBulk": "移入回收站（{count}）",
        "dialog.purgeTrash.title": "永久删除？",
        "dialog.purgeTrash.body": "会话“{title}”及其存储文件将从回收站永久删除，且无法恢复。",
        "dialog.purgeTrash.confirm": "永久删除",
        "dialog.emptyTrash.title": "清空回收站？",
        "dialog.emptyTrash.body": "回收站中的 {count} 个会话及其存储文件将被永久删除，且无法恢复。",
        "dialog.emptyTrash.confirm": "清空回收站",
        "audit.title": "删除审计",
        "audit.description": "本面板记录的最近回收站与永久删除操作。",
        "audit.empty": "还没有删除操作记录。",
        "audit.loading": "正在读取审计记录…",
        "audit.close": "关闭",
        "audit.refresh": "刷新",
        "audit.total": "共 {count} 条记录",
        "audit.sessions": "{count} 个会话",
        "audit.workspace": "工作区 {title}",
        "audit.workspaces": "{count} 个工作区",
        "audit.ids": "ID：{ids}",
        "audit.action.trash.move": "移入回收站",
        "audit.action.trash.restore": "从回收站恢复",
        "audit.action.trash.purge": "从回收站永久删除",
        "audit.action.trash.empty": "清空回收站",
        "audit.action.delete.sessions": "永久删除会话",
        "audit.action.delete.workspace": "永久删除工作区及其会话",
        "audit.action.workspace.remove": "移除工作区（保留会话）",
        "audit.outcome.success": "已完成",
        "audit.outcome.partial": "部分完成",
        "audit.outcome.failed": "失败",
        "export.title": "导出会话",
        "export.titleOne": "导出会话",
        "export.description": "Markdown 和 JSON 会读取存储的会话日志；CSV 包含会话元数据、标签和当前用量估算。",
        "export.format": "格式",
        "export.formatMarkdown": "Markdown",
        "export.formatMarkdownHint": "可读的当前对话内容。",
        "export.formatJson": "JSON",
        "export.formatJsonHint": "完整会话头与原始事件日志。",
        "export.formatCsv": "CSV",
        "export.formatCsvHint": "每条会话一行元数据与用量。",
        "export.confirm": "导出",
        "export.working": "正在准备导出…",
        "export.done": "导出文件已下载",
        "export.failed": "导出失败",
        "export.tooMany": "Markdown 和 JSON 一次最多导出 50 个会话；更大的选择请使用 CSV。",
        "actions.export": "导出",
        "toast.trashMoved": "已移入回收站",
        "toast.trashMovedMany": "已将 {count} 个会话移入回收站",
        "toast.trashRestored": "会话已恢复",
        "toast.trashRestoredMany": "已恢复 {count} 个会话",
        "toast.refreshRequired": "如果恢复的会话未出现在列表中，请刷新页面。",
        "toast.trashPurged": "已从回收站永久删除",
        "toast.trashEmptied": "回收站已清空",
        "toast.trashActionFailed": "回收站操作失败",
        "toast.auditUnavailable": "操作已完成，但删除审计记录未能写入。",
        "error.dataUnavailable": "标签、备注、待处理标记、保存视图和回收站数据暂时不可用。请刷新页面；如果仍然不可用，请重启 DSH 以加载更新后的 Host 半部。",
        "error.dataInvalid": "保存的面板数据无效，未做任何修改。",
        "error.viewDuplicate": "已有同名的保存视图。",
        "error.viewLimit": "最多只能保存 50 个视图。",
        "error.viewNotFound": "该保存视图已不存在。",
        "error.restoreConflict": "已存在相同 ID 的会话，未恢复任何内容。",
        "error.trashEntryMissing": "该回收站条目已不存在。",
        "error.trashActionFailed": "回收站操作失败。",
        "error.noSessionFiles": "会话没有可移入回收站的存储文件。",
        "error.trashFull": "回收站已满。",
        "error.exportUnavailable": "当前 DSH 宿主无法导出。",
        "error.exportSessionMissing": "所选会话无法读取，导出失败。",
        "error.exportTooMany": "Markdown 和 JSON 一次最多导出 50 个会话。",
        "error.exportCsvTooMany": "CSV 一次最多导出 500 个会话。",
        "error.exportLocal": "导出文件无法下载。",
        "error.required": "请先输入名称。",
        "error.generic": "操作未完成，请稍后重试。",
        "error.nameConflict": "已有同名工作区。",
        "error.invalidPath": "无法使用该文件夹作为工作区。",
        "error.workspaceGone": "该工作区已不存在。",
        "error.sessionGone": "该会话已不存在。",
        "error.sessionActive": "该会话仍有工作在运行。",
        "error.titleInvalid": "无法使用这个标题。",
        "error.migrationRequired": "这个会话需要先迁移才能创建分支。请先打开它，再重试。",
        "error.writerHeld": "该会话正在另一个窗口中编辑。",
        "error.forkUnavailable": "该会话暂时无法创建分支。",
        "error.pickerUnavailable": "当前 DSH 宿主无法打开文件夹选择器。",
        "error.pickerUnreadable": "无法打开该文件夹。",
        "error.workspaceSync": "工作区实时更新暂时不可用，页面会自动重连。",
        "error.deleteBusy": "仍有会话在工作。请等待其结束，或先停止并归档它们；本次未删除任何内容。",
        "error.deleteLive": "无法安全地让某个在线会话下线。请重启 DSH 后再试；本次未删除任何内容。",
        "error.deleteUnsupported": "当前 DSH 的会话存储方式暂不支持永久删除；本次未删除任何内容。",
        "error.deleteFailed": "部分删除操作未能完成，请检查列表后重试。",
        "error.deleteUnavailable": "永久删除暂时不可用。请刷新页面或重启 DSH 后再试。",
        "error.deleteTooMany": "一次最多删除 500 个会话，请减少选择后重试。",
        "error.workspaceDeletePartial": "部分会话未能删除：已永久删除 {done}/{total} 个会话，工作区已保留。",
        "error.workspaceRegistrationDeleteFailed": "会话已全部删除，但工作区注册未能移除，请重试。"
      }
    };

    const FILTER_KEYS = {
      all: 'filter.all',
      active: 'filter.active',
      pending: 'filter.pending',
      pinned: 'filter.pinned',
      running: 'filter.running',
      archived: 'filter.archived',
    };
    const FILTER_ORDER = ['all', 'active', 'pending', 'pinned', 'running', 'archived'];
    const SORT_KEYS = {
      recent: 'sort.recent',
      oldest: 'sort.oldest',
      title: 'sort.title',
      tokens: 'sort.tokens',
      cost: 'sort.cost',
    };
    const MAX_TAG_LENGTH = 32;
    const MAX_TAGS_PER_SESSION = 12;
    const MAX_TAGS_PER_VIEW = 20;
    const MAX_EXPORT_SESSIONS = 50;
    const MAX_CSV_EXPORT_ROWS = 500;
    const MAX_NOTE_LENGTH = 2000;
    const MAX_SEARCH_QUERY_LENGTH = 500;
    const MAX_RECENT_SEARCHES = 6;
    const RECENT_SEARCH_STORAGE_KEY = 'atlas.recentSearches.v1';
    const AUDIT_LIMIT = 200;
    const TAG_PATTERN = /^[^\u0000-\u001f\u007f]+$/;
    const NOTE_CONTROL_PATTERN = /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/;
    const DATE_PRESET_ORDER = ['', 'today', 'yesterday', '7d', '30d', '90d'];
    const DATE_PRESET_KEYS = {
      '': 'filters.dateAny',
      today: 'filters.dateToday',
      yesterday: 'filters.dateYesterday',
      '7d': 'filters.date7d',
      '30d': 'filters.date30d',
      '90d': 'filters.date90d',
    };
    const QUICK_SEARCH_FLAGS = new Set([
      'pending', 'noted', 'archived', 'pinned', 'running', 'waiting', 'failed', 'unread',
    ]);
    const EXPORT_FORMATS = [
      { value: 'markdown', label: 'export.formatMarkdown', hint: 'export.formatMarkdownHint' },
      { value: 'json', label: 'export.formatJson', hint: 'export.formatJsonHint' },
      { value: 'csv', label: 'export.formatCsv', hint: 'export.formatCsvHint' },
    ];
    const STATUS_KEYS = {
      idle: 'status.idle',
      running: 'status.running',
      waiting: 'status.waiting',
      failed: 'status.failed',
      unread: 'status.unread',
      archived: 'status.archived',
    };
    const TONES = ['accent', 'amber', 'green', 'rose', 'neutral'];
    const BRAND_COLORS = {
      folder: '#3F63E8',
      card: '#FFFDF6',
      ink: '#26324D',
      softInk: '#6D7A98',
      amber: '#F2B441',
    };

    // ---------------------------------------------------------------- helpers

    function cx() {
      return Array.prototype.filter.call(arguments, Boolean).join(' ');
    }

    function foldText(value) {
      let text = String(value == null ? '' : value);
      try {
        text = text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').normalize('NFKC');
      } catch (_) {
        // Older engines still compare the original text.
      }
      return text.toLocaleLowerCase();
    }

    function tokenizeSearchQuery(query) {
      const text = String(query == null ? '' : query);
      const tokens = [];
      let current = '';
      let started = false;
      let quoted = false;
      for (let index = 0; index < text.length; index += 1) {
        const char = text[index];
        if (quoted && char === '\\' && index + 1 < text.length) {
          index += 1;
          current += text[index];
          started = true;
          continue;
        }
        if (char === '"') {
          quoted = !quoted;
          started = true;
          continue;
        }
        if (!quoted && /\s/.test(char)) {
          if (current !== '' || started) tokens.push(current);
          current = '';
          started = false;
          continue;
        }
        current += char;
        started = true;
      }
      if (current !== '' || started) tokens.push(current);
      return tokens;
    }

    /**
     * Parse free text plus the quick-search operators tag:, note:, and is:.
     * Unknown prefixes stay part of the free-text search.
     */
    function parseQuickSearch(query) {
      const raw = String(query == null ? '' : query).trim();
      const free = [];
      const tags = [];
      const notes = [];
      const flags = [];
      for (const token of tokenizeSearchQuery(raw)) {
        const match = /^([A-Za-z]+):(.*)$/.exec(token);
        if (match) {
          const prefix = match[1].toLowerCase();
          const value = match[2];
          if (prefix === 'tag' && value.trim() !== '') {
            tags.push(value.trim().replace(/\s+/g, ' '));
            continue;
          }
          if (prefix === 'note' && value.trim() !== '') {
            notes.push(value.trim());
            continue;
          }
          if (prefix === 'is') {
            const flag = value.toLowerCase();
            if (QUICK_SEARCH_FLAGS.has(flag)) {
              flags.push(flag);
              continue;
            }
          }
        }
        if (token.trim() !== '') free.push(token);
      }
      return {
        raw,
        free,
        tags,
        notes,
        flags,
        active: free.length > 0 || tags.length > 0 || notes.length > 0 || flags.length > 0,
        serverQuery: free.join(' ').trim(),
      };
    }

    function noteTextOf(row) {
      return row && row.note && typeof row.note.text === 'string' ? row.note.text : '';
    }

    function rowMatchesFlag(row, flag) {
      if (flag === 'pending') return isPendingRow(row);
      if (flag === 'noted') return noteTextOf(row).length > 0;
      if (flag === 'archived') return Boolean(row.archived);
      if (flag === 'pinned') return Boolean(row.pinned) && !row.archived;
      if (flag === 'running') return Boolean(row.running) && !row.archived;
      if (flag === 'waiting') return Boolean(row.pending) && !row.archived;
      if (flag === 'failed') return Boolean(row.failed) && !row.archived;
      if (flag === 'unread') return Boolean(row.unread) && !row.archived;
      return true;
    }

    function rowMatchesParsedQuery(row, parsed, workspaceById) {
      if (!parsed || !parsed.active) return true;
      const note = noteTextOf(row);
      const rowTags = Array.isArray(row.tags) ? row.tags : [];
      if (parsed.tags.length > 0) {
        const available = new Set(rowTags.map(tag => foldText(tag)));
        if (!parsed.tags.every(tag => available.has(foldText(tag)))) return false;
      }
      if (parsed.notes.length > 0) {
        const haystack = foldText(note);
        if (!parsed.notes.every(needle => haystack.includes(foldText(needle)))) return false;
      }
      if (parsed.flags.length > 0 && !parsed.flags.every(flag => rowMatchesFlag(row, flag))) {
        return false;
      }
      if (parsed.free.length > 0) {
        const workspace = row.workspaceId == null || !workspaceById
          ? null
          : workspaceById.get(row.workspaceId);
        const haystack = foldText([
          row.title,
          row.s && row.s.title,
          row.id,
          row.s && row.s.cwd,
          row.preset,
          workspace ? workspace.title : '',
          workspace ? workspace.path : '',
          rowTags.join(' '),
          note,
        ].join(' '));
        if (!parsed.free.every(token => haystack.includes(foldText(token)))) return false;
      }
      return true;
    }

    function formatSearchFilter(prefix, value) {
      const text = String(value == null ? '' : value);
      const needsQuotes = /[\s"\\]/.test(text);
      const escaped = text.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
      return `${prefix}:${needsQuotes ? `"${escaped}"` : escaped}`;
    }

    function appendQuickOperator(query, operator) {
      const base = String(query == null ? '' : query).trim();
      const current = parseQuickSearch(base);
      const addition = parseQuickSearch(operator);
      if (!addition.active) return base;
      const hasTag = addition.tags.length > 0 && addition.tags.every(tag => (
        current.tags.some(existing => existing.toLowerCase() === tag.toLowerCase())
      ));
      const hasNote = addition.notes.length > 0 && addition.notes.every(note => (
        current.notes.some(existing => existing.toLowerCase() === note.toLowerCase())
      ));
      const hasFlag = addition.flags.length > 0 && addition.flags.every(flag => (
        current.flags.includes(flag)
      ));
      if (hasTag || hasNote || hasFlag) return base;
      return base === '' ? operator : `${base} ${operator}`;
    }

    function cleanNoteText(value) {
      if (typeof value !== 'string') return null;
      const text = value.replace(/\r\n?/g, '\n').trim();
      if (text.length === 0) return '';
      if (text.length > MAX_NOTE_LENGTH || NOTE_CONTROL_PATTERN.test(text)) return null;
      return text;
    }

    function pushRecentSearch(list, query, limit = MAX_RECENT_SEARCHES) {
      const text = String(query == null ? '' : query).trim();
      const current = Array.isArray(list)
        ? list.filter(item => typeof item === 'string' && item.trim() !== '')
        : [];
      if (!text) return current.slice(0, limit);
      const lower = text.toLowerCase();
      return [
        text,
        ...current.filter(item => item.trim().toLowerCase() !== lower),
      ].slice(0, limit);
    }

    function loadRecentSearches() {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return [];
        const parsed = JSON.parse(window.localStorage.getItem(RECENT_SEARCH_STORAGE_KEY) || '[]');
        if (!Array.isArray(parsed)) return [];
        const output = [];
        for (const item of parsed) {
          if (typeof item !== 'string') continue;
          const text = item.trim();
          if (!text || text.length > MAX_SEARCH_QUERY_LENGTH) continue;
          if (output.some(existing => existing.toLowerCase() === text.toLowerCase())) continue;
          output.push(text);
          if (output.length >= MAX_RECENT_SEARCHES) break;
        }
        return output;
      } catch (_) {
        return [];
      }
    }

    function saveRecentSearches(list) {
      try {
        if (typeof window === 'undefined' || !window.localStorage) return;
        window.localStorage.setItem(RECENT_SEARCH_STORAGE_KEY, JSON.stringify(list.slice(0, MAX_RECENT_SEARCHES)));
      } catch (_) {
        // Search history is a convenience; storage failures stay silent.
      }
    }

    function escapeRegExp(value) {
      return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    }

    function highlightParts(text, tokens) {
      const source = String(text == null ? '' : text);
      if (!tokens || tokens.length === 0) return [source];
      try {
        const pattern = new RegExp('(' + tokens.map(escapeRegExp).join('|') + ')', 'gi');
        return source.split(pattern);
      } catch (_) {
        return [source];
      }
    }

    function initialOf(title, locale) {
      const cleaned = String(title == null ? '' : title).trim();
      if (!cleaned) return '·';
      try {
        if (typeof Intl.Segmenter === 'function') {
          const segmenter = new Intl.Segmenter(locale, { granularity: 'grapheme' });
          const first = segmenter.segment(cleaned)[Symbol.iterator]().next();
          if (!first.done) return first.value.segment.toLocaleUpperCase(locale);
        }
      } catch (_) {
        // Fall through to the code-point approximation.
      }
      return (Array.from(cleaned)[0] || '·').toLocaleUpperCase(locale);
    }

    function hashString(value) {
      let hash = 0;
      const text = String(value == null ? '' : value);
      for (let index = 0; index < text.length; index += 1) {
        hash = ((hash << 5) - hash + text.charCodeAt(index)) | 0;
      }
      return hash >>> 0;
    }

    function toneForWorkspace(id) {
      return TONES[hashString(id) % TONES.length];
    }

    function shortSessionId(id) {
      return String(id == null ? '' : id).replace(/^session-/, '').slice(0, 8);
    }

    function formatRelative(timestamp, now, locale) {
      if (!Number.isFinite(timestamp) || timestamp <= 0) return '—';
      const diff = timestamp - now;
      const absolute = Math.abs(diff);
      let formatter;
      try {
        formatter = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
      } catch (_) {
        formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
      }
      if (absolute < 45000) return formatter.format(0, 'second');
      const units = [
        ['year', 31536000000],
        ['month', 2592000000],
        ['week', 604800000],
        ['day', 86400000],
        ['hour', 3600000],
        ['minute', 60000],
      ];
      for (const pair of units) {
        if (absolute >= pair[1]) return formatter.format(Math.round(diff / pair[1]), pair[0]);
      }
      return formatter.format(Math.round(diff / 1000), 'second');
    }

    function formatAbsolute(timestamp, locale) {
      if (!Number.isFinite(timestamp) || timestamp <= 0) return '';
      try {
        return new Intl.DateTimeFormat(locale, {
          year: 'numeric', month: 'short', day: 'numeric',
          hour: '2-digit', minute: '2-digit',
        }).format(new Date(timestamp));
      } catch (_) {
        return new Date(timestamp).toLocaleString();
      }
    }

    function makeCollator(locale) {
      try {
        return new Intl.Collator(locale, { numeric: true, sensitivity: 'base' });
      } catch (_) {
        return new Intl.Collator('en', { numeric: true, sensitivity: 'base' });
      }
    }

    /**
     * Resolve a relative date preset against the local calendar. Presets include
     * today, so "Last 7 days" covers today plus the previous six local days.
     */
    function relativeDateBounds(preset, now = Date.now()) {
      if (!Object.prototype.hasOwnProperty.call(DATE_PRESET_KEYS, preset) || preset === '') return null;
      const base = new Date(Number.isFinite(now) ? now : Date.now());
      const startOfDay = (offset) => new Date(
        base.getFullYear(),
        base.getMonth(),
        base.getDate() + offset,
      ).getTime();
      if (preset === 'today') return { from: startOfDay(0), to: startOfDay(1) - 1 };
      if (preset === 'yesterday') return { from: startOfDay(-1), to: startOfDay(0) - 1 };
      const days = { '7d': 7, '30d': 30, '90d': 90 }[preset];
      if (!days) return null;
      return { from: startOfDay(-(days - 1)), to: startOfDay(1) - 1 };
    }

    function emptyAdvancedFilters() {
      return {
        tags: [],
        model: '',
        preset: '',
        datePreset: '',
        from: '',
        to: '',
        minTokens: '',
        maxTokens: '',
        needsMigration: false,
        hasUnpriced: false,
      };
    }

    function cleanTagName(value) {
      if (typeof value !== 'string') return null;
      const name = value.trim().replace(/\s+/g, ' ');
      if (name.length === 0 || name.length > MAX_TAG_LENGTH || !TAG_PATTERN.test(name)) return null;
      return name;
    }

    function cleanTagList(input, limit = MAX_TAGS_PER_SESSION) {
      if (!Array.isArray(input)) return [];
      const tags = [];
      const seen = new Set();
      for (const raw of input) {
        const name = cleanTagName(raw);
        if (name === null) continue;
        const lower = name.toLowerCase();
        if (seen.has(lower)) continue;
        seen.add(lower);
        tags.push(name);
        if (tags.length >= limit) break;
      }
      return tags;
    }

    function addTagToList(tags, raw) {
      const current = Array.isArray(tags) ? tags : [];
      const name = cleanTagName(raw);
      if (name === null) return { tags: current, error: 'invalid' };
      if (current.some(tag => tag.toLowerCase() === name.toLowerCase())) {
        return { tags: current, error: null };
      }
      if (current.length >= MAX_TAGS_PER_SESSION) return { tags: current, error: 'limit' };
      return { tags: [...current, name], error: null };
    }

    function removeTagFromList(tags, raw) {
      const current = Array.isArray(tags) ? tags : [];
      const lower = String(raw == null ? '' : raw).trim().toLowerCase();
      return current.filter(tag => String(tag).toLowerCase() !== lower);
    }

    function normalizeClientAdvanced(input) {
      const source = input && typeof input === 'object' ? input : {};
      const datePreset = typeof source.datePreset === 'string'
        && Object.prototype.hasOwnProperty.call(DATE_PRESET_KEYS, source.datePreset)
        ? source.datePreset
        : '';
      return {
        tags: cleanTagList(source.tags, MAX_TAGS_PER_VIEW),
        model: typeof source.model === 'string' ? source.model : '',
        preset: typeof source.preset === 'string' ? source.preset : '',
        datePreset,
        from: datePreset === '' && typeof source.from === 'string' ? source.from : '',
        to: datePreset === '' && typeof source.to === 'string' ? source.to : '',
        minTokens: source.minTokens === null || source.minTokens === undefined ? '' : String(source.minTokens),
        maxTokens: source.maxTokens === null || source.maxTokens === undefined ? '' : String(source.maxTokens),
        needsMigration: source.needsMigration === true,
        hasUnpriced: source.hasUnpriced === true,
      };
    }

    function advancedToViewState(advanced) {
      const source = normalizeClientAdvanced(advanced);
      const bound = (value) => {
        const text = String(value == null ? '' : value).trim();
        if (text === '') return null;
        const number = Number(text);
        return Number.isFinite(number) && number >= 0 ? Math.floor(number) : null;
      };
      return {
        tags: [...source.tags],
        model: source.model.trim(),
        preset: source.preset.trim(),
        datePreset: source.datePreset,
        from: source.from,
        to: source.to,
        minTokens: bound(source.minTokens),
        maxTokens: bound(source.maxTokens),
        needsMigration: source.needsMigration,
        hasUnpriced: source.hasUnpriced,
      };
    }

    function countAdvancedFilters(advanced) {
      let count = 0;
      if (advanced.tags.length > 0) count += 1;
      if (advanced.model) count += 1;
      if (advanced.preset) count += 1;
      if (advanced.datePreset) count += 1;
      else {
        if (advanced.from) count += 1;
        if (advanced.to) count += 1;
      }
      if (String(advanced.minTokens).trim() !== '') count += 1;
      if (String(advanced.maxTokens).trim() !== '') count += 1;
      if (advanced.needsMigration) count += 1;
      if (advanced.hasUnpriced) count += 1;
      return count;
    }

    function matchesAdvancedFilters(row, advanced, now = Date.now()) {
      if (advanced.tags.length > 0) {
        const wanted = new Set(advanced.tags.map(tag => tag.toLowerCase()));
        if (!row.tags || !row.tags.some(tag => wanted.has(String(tag).toLowerCase()))) return false;
      }
      if (advanced.model) {
        const models = row.usage && Array.isArray(row.usage.models) ? row.usage.models : [];
        if (!models.some(model => model.model === advanced.model)) return false;
      }
      if (advanced.preset && row.preset !== advanced.preset) return false;
      const updatedAt = Number(row.s && row.s.updatedAt) || 0;
      const relative = advanced.datePreset ? relativeDateBounds(advanced.datePreset, now) : null;
      if (relative) {
        if (updatedAt < relative.from || updatedAt > relative.to) return false;
      } else {
        if (advanced.from) {
          const start = new Date(`${advanced.from}T00:00:00`).getTime();
          if (Number.isFinite(start) && updatedAt < start) return false;
        }
        if (advanced.to) {
          const end = new Date(`${advanced.to}T23:59:59.999`).getTime();
          if (Number.isFinite(end) && updatedAt > end) return false;
        }
      }
      const tokens = Number(row.usage && row.usage.totalTokens) || 0;
      const minText = String(advanced.minTokens == null ? '' : advanced.minTokens).trim();
      const maxText = String(advanced.maxTokens == null ? '' : advanced.maxTokens).trim();
      if (minText !== '' && Number.isFinite(Number(minText)) && tokens < Number(minText)) return false;
      if (maxText !== '' && Number.isFinite(Number(maxText)) && tokens > Number(maxText)) return false;
      if (advanced.needsMigration && !row.migration) return false;
      if (advanced.hasUnpriced && !(row.usage && row.usage.unpricedTokens > 0)) return false;
      return true;
    }

    function normalizeClientViewState(input) {
      const source = input && typeof input === 'object' ? input : {};
      const scope = typeof source.scope === 'string'
        && (source.scope === 'all' || source.scope === 'unfiled'
          || /^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(source.scope))
        ? source.scope
        : 'all';
      const filter = Object.prototype.hasOwnProperty.call(FILTER_KEYS, source.filter)
        ? source.filter
        : 'all';
      const sort = Object.prototype.hasOwnProperty.call(SORT_KEYS, source.sort)
        ? source.sort
        : 'recent';
      const query = typeof source.query === 'string' ? source.query : '';
      return { scope, filter, sort, query, advanced: normalizeClientAdvanced(source.advanced) };
    }

    function viewStateKey(input) {
      const view = normalizeClientViewState(input);
      return JSON.stringify({
        scope: view.scope,
        filter: view.filter,
        sort: view.sort,
        query: view.query,
        advanced: advancedToViewState(view.advanced),
      });
    }

    function clientStateFromHost(value) {
      const source = value && typeof value === 'object' ? value : {};
      const tagEntries = [];
      if (source.tags && typeof source.tags === 'object' && !Array.isArray(source.tags)) {
        for (const [sessionId, names] of Object.entries(source.tags)) {
          if (Array.isArray(names)) tagEntries.push([sessionId, cleanTagList(names)]);
        }
      }
      const noteEntries = [];
      if (source.notes && typeof source.notes === 'object' && !Array.isArray(source.notes)) {
        for (const [sessionId, entry] of Object.entries(source.notes)) {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          const text = cleanNoteText(entry.text);
          const updatedAt = entry.updatedAt;
          if (text && typeof updatedAt === 'number' && Number.isFinite(updatedAt) && updatedAt >= 0) {
            noteEntries.push([sessionId, { text, updatedAt }]);
          }
        }
      }
      const pendingEntries = [];
      if (source.pending && typeof source.pending === 'object' && !Array.isArray(source.pending)) {
        for (const [sessionId, entry] of Object.entries(source.pending)) {
          if (!entry || typeof entry !== 'object' || Array.isArray(entry)) continue;
          const markedAt = entry.markedAt;
          if (typeof markedAt === 'number' && Number.isFinite(markedAt) && markedAt >= 0) {
            pendingEntries.push([sessionId, { markedAt }]);
          }
        }
      }
      const tags = Object.fromEntries(tagEntries);
      const notes = Object.fromEntries(noteEntries);
      const pending = Object.fromEntries(pendingEntries);
      const views = Array.isArray(source.views)
        ? source.views.filter(view => view && typeof view.id === 'string'
          && typeof view.name === 'string').map(view => ({
          ...view,
          state: normalizeClientViewState(view.state),
        }))
        : [];
      const trash = Array.isArray(source.trash)
        ? source.trash.filter(entry => entry && typeof entry.id === 'string'
          && typeof entry.sessionId === 'string')
        : [];
      return { tags, views, trash, notes, pending };
    }

    function csvCell(value) {
      let text = String(value == null ? '' : value);
      // Spreadsheet applications evaluate leading formula characters even in
      // quoted cells; keep exported user text inert.
      if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
      return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
    }

    function rowsToCsv(rows) {
      const headers = [
        'sessionId', 'title', 'workspace', 'path', 'archived', 'pinned',
        'running', 'status', 'preset', 'updatedAt', 'totalTokens', 'pricedTokens',
        'unpricedTokens', 'estimatedCostCny', 'estimatedCostUsd', 'models', 'tags',
      ];
      const lines = [headers.map(csvCell).join(',')];
      for (const row of rows || []) {
        const usage = row.usage || null;
        const models = usage && Array.isArray(usage.models)
          ? usage.models.map(model => `${model.provider}/${model.model}:${model.tokens}`).join('|')
          : '';
        const updatedAt = Number(row.s && row.s.updatedAt);
        lines.push([
          row.id,
          row.title,
          row.workspaceTitle || '',
          row.workspacePath || '',
          row.archived ? 'true' : 'false',
          row.pinned ? 'true' : 'false',
          row.running ? 'true' : 'false',
          statusOf(row),
          row.preset || '',
          Number.isFinite(updatedAt) && updatedAt > 0 ? new Date(updatedAt).toISOString() : '',
          usage ? usage.totalTokens : '',
          usage ? usage.pricedTokens : '',
          usage ? usage.unpricedTokens : '',
          usage ? (Number(usage.costCnyNanos) / 1e9).toFixed(6) : '',
          usage ? (Number(usage.costUsdNanos) / 1e9).toFixed(6) : '',
          models,
          row.tags ? row.tags.join(';') : '',
        ].map(csvCell).join(','));
      }
      return `${lines.join('\r\n')}\r\n`;
    }

    function downloadTextFile(filename, mime, content) {
      if (typeof document === 'undefined' || typeof Blob === 'undefined'
        || typeof URL === 'undefined' || typeof URL.createObjectURL !== 'function') {
        throw new Error('browser download is unavailable');
      }
      const url = URL.createObjectURL(new Blob([content], { type: mime }));
      try {
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = filename;
        anchor.rel = 'noopener';
        anchor.click();
        anchor.remove?.();
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    }

    // ----------------------------------------------------- token usage & cost

    // DeepSeek official list prices, per one million tokens. The Chinese page
    // (CNY) and English page (USD) were both checked 2026-12-14:
    // https://api-docs.deepseek.com/zh-cn/quick_start/pricing/
    // https://api-docs.deepseek.com/quick_start/pricing/
    // Reasoning tokens are already part of outputTokens. The official tables
    // have no separate cache-write tier, so cache writes use the cache-miss
    // input rate. Keep the date in the UI cost note in sync when updating.
    const OFFICIAL_USAGE_PRICES = {
      CNY: {
        'deepseek-flash': {
          peak: { miss: 2, hit: 0.04, write: 2, output: 8 },
          offPeak: { miss: 1, hit: 0.02, write: 1, output: 4 },
        },
        'deepseek-v4-pro': {
          peak: { miss: 9, hit: 0.30, write: 9, output: 27 },
          offPeak: { miss: 4.5, hit: 0.15, write: 4.5, output: 13.5 },
        },
      },
      USD: {
        'deepseek-flash': {
          peak: { miss: 0.3, hit: 0.006, write: 0.3, output: 1.2 },
          offPeak: { miss: 0.15, hit: 0.003, write: 0.15, output: 0.6 },
        },
        'deepseek-v4-pro': {
          peak: { miss: 1.32, hit: 0.044, write: 1.32, output: 3.96 },
          offPeak: { miss: 0.66, hit: 0.022, write: 0.66, output: 1.98 },
        },
      },
    };

    const OFFICIAL_USAGE_MODEL_KEYS = new Map([
      ['deepseek-flash', 'deepseek-flash'],
      ['deepseek-v4-pro', 'deepseek-v4-pro'],
      // Legacy official names called out by the pricing page footnote.
      ['deepseek-v4-flash', 'deepseek-flash'],
      ['deepseek-v4-flash-vision-exp', 'deepseek-flash'],
      // Common alias used by custom relays for the current Flash release.
      ['deepseek-v4.1-flash', 'deepseek-flash'],
    ]);
    const OFFICIAL_USAGE_PROVIDERS = new Set(['deepseek-account', 'deepseek-official', 'deepseek']);
    const USAGE_BUCKET_KEYS = ['uncachedInputTokens', 'cacheReadTokens', 'cacheWriteTokens', 'outputTokens'];
    const PRICE_CURRENCIES = ['CNY', 'USD'];
    const PRICE_MODEL_KEYS = ['deepseek-flash', 'deepseek-v4-pro'];
    const PRICE_RATE_KEYS = ['miss', 'hit', 'write', 'output'];
    const PRICE_ALIAS_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:/+-]{0,127}$/;
    const RESERVED_PRICE_ALIASES = new Set(['__proto__', 'constructor', 'prototype']);
    const MAX_PRICE_RATE = 1_000_000;
    const MAX_PRICE_ALIASES = 100;

    function usageBucketValue(source, key) {
      const value = source && typeof source === 'object' ? Number(source[key]) : NaN;
      return Number.isFinite(value) && value > 0 ? value : 0;
    }

    function usageBucketsOf(source) {
      const buckets = {};
      for (const key of USAGE_BUCKET_KEYS) buckets[key] = usageBucketValue(source, key);
      return buckets;
    }

    function usageBucketTotal(bucket) {
      if (!bucket || typeof bucket !== 'object') return 0;
      return USAGE_BUCKET_KEYS.reduce((total, key) => total + usageBucketValue(bucket, key), 0);
    }

    function createDefaultPriceConfig() {
      const config = { version: 1, aliases: {} };
      for (const currency of PRICE_CURRENCIES) {
        const models = {};
        for (const modelKey of PRICE_MODEL_KEYS) {
          models[modelKey] = { ...OFFICIAL_USAGE_PRICES[currency][modelKey].peak };
        }
        // DeepSeek's official tables price every off-peak rate at half the
        // matching peak rate; the editor keeps that as an editable multiplier.
        config[currency] = { offPeakFactor: 0.5, models };
      }
      return config;
    }

    const DEFAULT_PRICE_CONFIG = createDefaultPriceConfig();
    const DEFAULT_USAGE_PRICING = {
      prices: OFFICIAL_USAGE_PRICES,
      aliases: OFFICIAL_USAGE_MODEL_KEYS,
    };

    /**
     * Validate a price table received from the Host. Unknown or malformed
     * values return null so the panel can keep using the built-in prices.
     */
    function normalizeClientPriceConfig(value) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) return null;
      if (value.version !== undefined && value.version !== 1) return null;
      const config = { version: 1, aliases: {} };
      for (const currency of PRICE_CURRENCIES) {
        const source = value[currency];
        if (!source || typeof source !== 'object' || Array.isArray(source)) return null;
        const factor = source.offPeakFactor;
        if (typeof factor !== 'number' || !Number.isFinite(factor) || factor < 0 || factor > 1) return null;
        const models = {};
        for (const modelKey of PRICE_MODEL_KEYS) {
          const rates = source.models && source.models[modelKey];
          if (!rates || typeof rates !== 'object' || Array.isArray(rates)) return null;
          const copy = {};
          for (const rateKey of PRICE_RATE_KEYS) {
            const rate = rates[rateKey];
            if (typeof rate !== 'number' || !Number.isFinite(rate) || rate < 0 || rate > MAX_PRICE_RATE) {
              return null;
            }
            copy[rateKey] = rate;
          }
          models[modelKey] = copy;
        }
        config[currency] = { offPeakFactor: factor, models };
      }
      const aliases = value.aliases === undefined ? {} : value.aliases;
      if (!aliases || typeof aliases !== 'object' || Array.isArray(aliases)) return null;
      const names = Object.keys(aliases);
      if (names.length > MAX_PRICE_ALIASES) return null;
      const seen = new Set();
      for (const name of names) {
        if (!PRICE_ALIAS_PATTERN.test(name) || RESERVED_PRICE_ALIASES.has(name)) return null;
        const lower = name.toLowerCase();
        if (seen.has(lower)) return null;
        const target = aliases[name];
        if (typeof target !== 'string' || !PRICE_MODEL_KEYS.includes(target)) return null;
        seen.add(lower);
        config.aliases[name] = target;
      }
      return config;
    }

    /**
     * Expand peak rates and the off-peak multiplier into the per-currency
     * price table plus the case-insensitive model alias map.
     */
    function buildUsagePricing(config) {
      const source = config || DEFAULT_PRICE_CONFIG;
      const prices = { CNY: {}, USD: {} };
      for (const currency of PRICE_CURRENCIES) {
        const entry = source[currency] || DEFAULT_PRICE_CONFIG[currency];
        const factor = Number.isFinite(entry.offPeakFactor) ? entry.offPeakFactor : 0.5;
        for (const modelKey of PRICE_MODEL_KEYS) {
          const rates = entry.models && entry.models[modelKey]
            ? entry.models[modelKey]
            : OFFICIAL_USAGE_PRICES[currency][modelKey].peak;
          const peak = {};
          const offPeak = {};
          for (const rateKey of PRICE_RATE_KEYS) {
            const rate = Number(rates[rateKey]);
            peak[rateKey] = Number.isFinite(rate) && rate >= 0 ? rate : 0;
            offPeak[rateKey] = peak[rateKey] * factor;
          }
          prices[currency][modelKey] = { peak, offPeak };
        }
      }
      const aliases = new Map(OFFICIAL_USAGE_MODEL_KEYS);
      const customAliases = source && source.aliases && typeof source.aliases === 'object' ? source.aliases : {};
      for (const [name, target] of Object.entries(customAliases)) {
        if (typeof target === 'string' && PRICE_MODEL_KEYS.includes(target)) aliases.set(name.toLowerCase(), target);
      }
      return { prices, aliases };
    }

    function isDefaultPriceConfig(config) {
      if (!config) return true;
      const aliases = config.aliases && typeof config.aliases === 'object' ? config.aliases : {};
      if (Object.keys(aliases).length > 0) return false;
      for (const currency of PRICE_CURRENCIES) {
        const entry = config[currency];
        if (!entry || entry.offPeakFactor !== 0.5) return false;
        for (const modelKey of PRICE_MODEL_KEYS) {
          const rates = entry.models && entry.models[modelKey];
          const official = OFFICIAL_USAGE_PRICES[currency][modelKey].peak;
          if (!rates) return false;
          for (const rateKey of PRICE_RATE_KEYS) {
            if (rates[rateKey] !== official[rateKey]) return false;
          }
        }
      }
      return true;
    }

    function addUsageBuckets(left, right) {
      const sum = {};
      for (const key of USAGE_BUCKET_KEYS) {
        sum[key] = usageBucketValue(left, key) + usageBucketValue(right, key);
      }
      return sum;
    }

    /**
     * Price one token bucket. The official rates are per one million tokens; a
     * token's cost in nano-units is rate × 1,000, so the integer result keeps
     * sums exact until display.
     */
    function usageCostNanos(buckets, price) {
      return Math.round(
        usageBucketValue(buckets, 'uncachedInputTokens') * price.miss * 1000
        + usageBucketValue(buckets, 'cacheReadTokens') * price.hit * 1000
        + usageBucketValue(buckets, 'cacheWriteTokens') * price.write * 1000
        + usageBucketValue(buckets, 'outputTokens') * price.output * 1000,
      );
    }

    /**
     * Turn the durable tokenUsage summary and the per-route/per-period
     * projection into display values. Token totals come from tokenUsage when
     * possible; cost uses the current price table and alias map.
     */
    function deriveUsageView(tokenUsage, atlasUsage, pricing = DEFAULT_USAGE_PRICING) {
      const hasTokenUsage = Boolean(tokenUsage && typeof tokenUsage === 'object');
      const hasProjection = Boolean(atlasUsage && typeof atlasUsage === 'object' && !Array.isArray(atlasUsage));
      if (!hasTokenUsage && !hasProjection) return null;
      const tokenBuckets = hasTokenUsage ? usageBucketsOf(tokenUsage) : null;
      const routeList = hasProjection ? Object.values(atlasUsage).filter(route => route && typeof route === 'object') : [];
      const models = [];
      let routeTokens = 0;
      let pricedTokens = 0;
      let costCnyNanos = 0;
      let costUsdNanos = 0;
      let hasThirdPartyPriced = false;
      let routeBucketSum = usageBucketsOf(null);

      for (const route of routeList) {
        const provider = typeof route.provider === 'string' ? route.provider : '';
        const model = typeof route.model === 'string' ? route.model : '';
        if (!provider || !model) continue;
        const peakBuckets = usageBucketsOf(route.peak);
        const offPeakBuckets = usageBucketsOf(route.offPeak);
        const tokens = usageBucketTotal(peakBuckets) + usageBucketTotal(offPeakBuckets);
        if (tokens <= 0) continue;
        routeTokens += tokens;
        routeBucketSum = addUsageBuckets(routeBucketSum, addUsageBuckets(peakBuckets, offPeakBuckets));
        const priceKey = pricing.aliases.get(model.toLowerCase()) || null;
        const cnyPrice = priceKey === null ? null : pricing.prices.CNY[priceKey];
        const usdPrice = priceKey === null ? null : pricing.prices.USD[priceKey];
        const priced = Boolean(cnyPrice && usdPrice);
        const thirdParty = !OFFICIAL_USAGE_PROVIDERS.has(provider);
        let routeCnyNanos = 0;
        let routeUsdNanos = 0;
        if (priced) {
          routeCnyNanos = usageCostNanos(peakBuckets, cnyPrice.peak)
            + usageCostNanos(offPeakBuckets, cnyPrice.offPeak);
          routeUsdNanos = usageCostNanos(peakBuckets, usdPrice.peak)
            + usageCostNanos(offPeakBuckets, usdPrice.offPeak);
          pricedTokens += tokens;
          costCnyNanos += routeCnyNanos;
          costUsdNanos += routeUsdNanos;
          if (thirdParty) hasThirdPartyPriced = true;
        }
        models.push({
          key: provider + '\u001f' + model,
          provider,
          model,
          tokens,
          peakTokens: usageBucketTotal(peakBuckets),
          offPeakTokens: usageBucketTotal(offPeakBuckets),
          priced,
          thirdParty,
          costCnyNanos: routeCnyNanos,
          costUsdNanos: routeUsdNanos,
        });
      }
      models.sort((left, right) => right.tokens - left.tokens
        || left.model.localeCompare(right.model)
        || left.provider.localeCompare(right.provider));

      const totalTokens = tokenBuckets ? usageBucketTotal(tokenBuckets) : routeTokens;
      const unpricedTokens = Math.max(0, totalTokens - pricedTokens);
      return {
        hasUsage: totalTokens > 0,
        hasProjection,
        totalTokens,
        buckets: tokenBuckets || routeBucketSum,
        models,
        pricedTokens,
        unpricedTokens,
        costCnyNanos,
        costUsdNanos,
        hasPriced: pricedTokens > 0,
        hasThirdPartyPriced,
      };
    }

    function formatExactInteger(value, locale) {
      const number = Number(value);
      if (!Number.isFinite(number)) return '0';
      try {
        return Math.round(number).toLocaleString(locale);
      } catch (_) {
        return String(Math.round(number));
      }
    }

    function formatCompactTokens(value, locale) {
      const number = Number(value);
      if (!Number.isFinite(number) || number <= 0) return '0';
      if (number < 1000) return formatExactInteger(number, locale);
      const units = [[1e9, 'B'], [1e6, 'M'], [1e3, 'K']];
      for (const [factor, suffix] of units) {
        if (number < factor) continue;
        const scaled = number / factor;
        try {
          return new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(scaled) + suffix;
        } catch (_) {
          return (Math.round(scaled * 10) / 10) + suffix;
        }
      }
      return formatExactInteger(number, locale);
    }

    function usageCurrencyForLocale(locale) {
      return String(locale || '').toLowerCase().startsWith('zh') ? 'CNY' : 'USD';
    }

    function usageCostForLocale(usage, locale) {
      if (!usage) return 0;
      const value = usageCurrencyForLocale(locale) === 'CNY' ? usage.costCnyNanos : usage.costUsdNanos;
      return Number.isFinite(value) ? value : 0;
    }

    function sortSessionRows(rows, sort, collator, locale) {
      const sorted = rows.slice();
      const byId = (left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0);
      const updatedAt = row => Number(row.s && row.s.updatedAt) || 0;
      const titleOf = row => String(row.title == null ? '' : row.title);
      const tokensOf = row => Number(row.usage && row.usage.totalTokens) || 0;
      if (sort === 'oldest') {
        sorted.sort((left, right) => (
          updatedAt(left) - updatedAt(right)
          || collator.compare(titleOf(left), titleOf(right)) || byId(left, right)
        ));
      } else if (sort === 'title') {
        sorted.sort((left, right) => (
          collator.compare(titleOf(left), titleOf(right))
          || updatedAt(right) - updatedAt(left) || byId(left, right)
        ));
      } else if (sort === 'tokens') {
        sorted.sort((left, right) => (
          tokensOf(right) - tokensOf(left)
          || updatedAt(right) - updatedAt(left)
          || collator.compare(titleOf(left), titleOf(right)) || byId(left, right)
        ));
      } else if (sort === 'cost') {
        sorted.sort((left, right) => (
          usageCostForLocale(right.usage, locale) - usageCostForLocale(left.usage, locale)
          || tokensOf(right) - tokensOf(left)
          || updatedAt(right) - updatedAt(left)
          || collator.compare(titleOf(left), titleOf(right)) || byId(left, right)
        ));
      } else {
        sorted.sort((left, right) => (
          updatedAt(right) - updatedAt(left)
          || collator.compare(titleOf(left), titleOf(right)) || byId(left, right)
        ));
      }
      return sorted;
    }

    function summarizeScopeUsage(rows, locale) {
      let totalTokens = 0;
      let pricedTokens = 0;
      let unpricedTokens = 0;
      let costNanos = 0;
      let sessions = 0;
      let incomplete = 0;
      for (const row of rows || []) {
        const usage = row && row.usage;
        if (!usage || !usage.hasUsage) continue;
        sessions += 1;
        totalTokens += Number(usage.totalTokens) || 0;
        pricedTokens += Number(usage.pricedTokens) || 0;
        unpricedTokens += Number(usage.unpricedTokens) || 0;
        costNanos += usageCostForLocale(usage, locale);
        if (!usage.hasProjection) incomplete += 1;
      }
      return {
        hasUsage: totalTokens > 0,
        hasPriced: pricedTokens > 0,
        sessions,
        totalTokens,
        pricedTokens,
        unpricedTokens,
        costNanos,
        incomplete,
      };
    }

    function formatUsageCost(nanos, locale) {
      const currency = usageCurrencyForLocale(locale);
      const amount = Number(nanos) / 1e9;
      if (!Number.isFinite(amount) || amount <= 0) return '';
      let digits = 2;
      if (amount < 0.0001) digits = 6;
      else if (amount < 0.01) digits = 4;
      else if (amount < 1) digits = 3;
      const symbol = currency === 'CNY' ? '¥' : '$';
      try {
        const threshold = 0.5 * Math.pow(10, -digits);
        if (amount < threshold) return '<' + symbol + Math.pow(10, -digits).toFixed(digits);
        return symbol + new Intl.NumberFormat(locale || 'en', {
          minimumFractionDigits: 2,
          maximumFractionDigits: digits,
        }).format(amount);
      } catch (_) {
        return symbol + amount.toFixed(digits);
      }
    }

    function statusOf(row) {
      if (row.archived) return 'archived';
      if (row.pending) return 'waiting';
      if (row.running) return 'running';
      if (row.failed) return 'failed';
      if (row.unread) return 'unread';
      return 'idle';
    }

    function attentionKind(row) {
      if (!row || row.archived) return null;
      if (row.pending) return 'waiting';
      if (row.failed) return 'failed';
      if (row.unread) return 'unread';
      return null;
    }

    function isPendingRow(row) {
      return Boolean(row) && !row.archived
        && (Boolean(row.markedPending) || attentionKind(row) !== null);
    }

    function pendingCenterGroups(rows) {
      const attention = [];
      const followUps = [];
      for (const row of rows || []) {
        if (!row || row.archived) continue;
        if (row.markedPending) followUps.push(row);
        else if (attentionKind(row) !== null) attention.push(row);
      }
      const updatedDesc = (left, right) => (
        (Number(right.s && right.s.updatedAt) || 0) - (Number(left.s && left.s.updatedAt) || 0)
      );
      followUps.sort((left, right) => (
        (Number(right.pendingMarkedAt) || 0) - (Number(left.pendingMarkedAt) || 0)
        || updatedDesc(left, right)
        || String(left.title || '').localeCompare(String(right.title || ''))
      ));
      const severity = row => ({ waiting: 0, failed: 1, unread: 2 }[attentionKind(row)] ?? 9);
      attention.sort((left, right) => (
        severity(left) - severity(right)
        || updatedDesc(left, right)
        || String(left.title || '').localeCompare(String(right.title || ''))
      ));
      return { attention, followUps };
    }

    function matchesFilter(row, filter) {
      if (filter === 'active') return !row.archived;
      if (filter === 'pending') return isPendingRow(row);
      if (filter === 'pinned') return row.pinned && !row.archived;
      if (filter === 'running') return row.running && !row.archived;
      if (filter === 'archived') return row.archived;
      return true;
    }

    function remoteCode(error) {
      if (!error) return undefined;
      const nested = error.rpcError;
      if (nested && typeof nested.code === 'string') return nested.code;
      if (typeof error.code === 'string' && /^[a-z-]+\/[a-z-]+$/.test(error.code)) return error.code;
      const message = typeof error.message === 'string' ? error.message : String(error);
      const found = /(?:workspace|session|directory-picker|gateway|agent-preset)\/[a-z-]+/.exec(message);
      return found ? found[0] : undefined;
    }

    function describeError(error, t) {
      const code = remoteCode(error);
      switch (code) {
        case 'workspace/name-conflict': return t('error.nameConflict');
        case 'workspace/invalid-path': return t('error.invalidPath');
        case 'workspace/not-found': return t('error.workspaceGone');
        case 'workspace/session-active':
        case 'workspace/sessions-active': return t('error.sessionActive');
        case 'session/title-invalid': return t('error.titleInvalid');
        case 'session/not-found': return t('error.sessionGone');
        case 'session/migration-required': return t('error.migrationRequired');
        case 'session/writer-held': return t('error.writerHeld');
        case 'session/fork-unavailable':
        case 'session/fork-error': return t('error.forkUnavailable');
        case 'directory-picker/unavailable': return t('error.pickerUnavailable');
        case 'directory-picker/unreadable': return t('error.pickerUnreadable');
        case 'atlas/session-busy': return t('error.deleteBusy');
        case 'atlas/live-session': return t('error.deleteLive');
        case 'atlas/unsupported-storage': return t('error.deleteUnsupported');
        case 'atlas/too-many-sessions': return t('error.deleteTooMany');
        case 'atlas/workspace-not-found': return t('error.workspaceGone');
        case 'atlas/delete-failed': return t('error.deleteFailed');
        case 'atlas/unavailable': return t('error.deleteUnavailable');
        case 'atlas/pricing-unavailable': return t('pricing.unavailable');
        case 'atlas/invalid-pricing': return t('pricing.invalid');
        case 'atlas/data-unavailable': return t('error.dataUnavailable');
        case 'atlas/invalid-state': return t('error.dataInvalid');
        case 'atlas/view-duplicate': return t('error.viewDuplicate');
        case 'atlas/view-limit': return t('error.viewLimit');
        case 'atlas/view-not-found': return t('error.viewNotFound');
        case 'atlas/restore-conflict':
        case 'atlas/session-exists': return t('error.restoreConflict');
        case 'atlas/trash-entry-not-found': return t('error.trashEntryMissing');
        case 'atlas/trash-failed':
        case 'atlas/restore-failed':
        case 'atlas/purge-failed': return t('error.trashActionFailed');
        case 'atlas/no-session-files': return t('error.noSessionFiles');
        case 'atlas/trash-full': return t('error.trashFull');
        case 'atlas/export-unavailable': return t('error.exportUnavailable');
        case 'atlas/session-not-found': return t('error.exportSessionMissing');
        case 'atlas/too-many-exports': return t('error.exportTooMany');
        default: return t('error.generic');
      }
    }

    function localizedFailure(message) {
      const error = new Error(message);
      error.atlasLocalized = true;
      return error;
    }

    function readableFailure(error, t) {
      if (error && error.atlasLocalized) return error.message;
      return describeError(error, t);
    }

    async function copyToClipboard(text) {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard
          && typeof navigator.clipboard.writeText === 'function') {
          await navigator.clipboard.writeText(text);
          return true;
        }
      } catch (_) {
        return false;
      }
      return false;
    }

    /**
     * Send one deletion request to the Host half through its authenticated
     * same-origin route. Business failures keep their `atlas/*` code so the UI
     * can explain why nothing was deleted.
     * @param {object} body - request body.
     * @returns {Promise<any>} the Host deletion report.
     */
    async function requestHostDeletion(body) {
      let response;
      try {
        response = await fetch('api/session-atlas/delete', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'content-type': 'application/json',
            'x-dsh-atlas': '1',
          },
          body: JSON.stringify(body),
        });
      } catch (_) {
        const error = new Error('Session deletion route is unavailable');
        error.code = 'atlas/unavailable';
        throw error;
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }
      if (!response.ok || !payload || payload.ok !== true) {
        const origin = payload && payload.error;
        const error = new Error(
          origin && typeof origin.message === 'string'
            ? origin.message
            : `Session deletion failed (${response.status})`,
        );
        error.code = origin && typeof origin.code === 'string' ? origin.code : 'atlas/unavailable';
        if (origin && origin.details !== undefined) error.details = origin.details;
        throw error;
      }
      return payload.value;
    }

    /**
     * Read the per-route usage projection for sessions whose cached list
     * summary does not carry it yet. This route observes the cold Session on
     * the Host without making its conversation live.
     * @param {string[]} sessionIds - visible session ids to price.
     * @returns {Promise<{ items: Record<string, { usage?: any, error?: string }> }>} usage rows.
     */
    async function requestHostUsage(sessionIds) {
      let response;
      try {
        response = await fetch('api/session-atlas/usage', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'content-type': 'application/json',
            'x-dsh-atlas': '1',
          },
          body: JSON.stringify({ sessionIds }),
        });
      } catch (_) {
        const error = new Error('Session usage route is unavailable');
        error.code = 'atlas/unavailable';
        throw error;
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }
      if (!response.ok || !payload || payload.ok !== true) {
        const origin = payload && payload.error;
        const error = new Error(
          origin && typeof origin.message === 'string'
            ? origin.message
            : `Session usage read failed (${response.status})`,
        );
        error.code = origin && typeof origin.code === 'string' ? origin.code : 'atlas/unavailable';
        throw error;
      }
      const value = payload.value;
      return { items: value && typeof value.items === 'object' ? value.items : {} };
    }

    /**
     * Read or write the panel's price overrides through the authenticated
     * Host route. The values are preferences, not session data.
     * @param {{ action: 'read' } | { action: 'write', config: object }} body - request.
     * @returns {Promise<{ config: object | null }>} saved settings or null when absent.
     */
    async function requestHostPricing(body) {
      let response;
      try {
        response = await fetch('api/session-atlas/pricing', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'content-type': 'application/json',
            'x-dsh-atlas': '1',
          },
          body: JSON.stringify(body),
        });
      } catch (_) {
        const error = new Error('Price settings route is unavailable');
        error.code = 'atlas/pricing-unavailable';
        throw error;
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }
      if (!response.ok || !payload || payload.ok !== true) {
        const origin = payload && payload.error;
        const error = new Error(
          origin && typeof origin.message === 'string'
            ? origin.message
            : `Price settings request failed (${response.status})`,
        );
        error.code = origin && typeof origin.code === 'string'
          ? origin.code
          : 'atlas/pricing-unavailable';
        throw error;
      }
      const value = payload.value;
      return { config: value && value.config !== undefined ? value.config : null };
    }

    async function requestHostData(body) {
      let response;
      try {
        response = await fetch('api/session-atlas/data', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'content-type': 'application/json',
            'x-dsh-atlas': '1',
          },
          body: JSON.stringify(body),
        });
      } catch (_) {
        const error = new Error('Workspace data route is unavailable');
        error.code = 'atlas/data-unavailable';
        throw error;
      }
      let payload = null;
      try {
        payload = await response.json();
      } catch (_) {
        payload = null;
      }
      if (!response.ok || !payload || payload.ok !== true) {
        const origin = payload && payload.error;
        const error = new Error(
          origin && typeof origin.message === 'string'
            ? origin.message
            : `Workspace data request failed (${response.status})`,
        );
        error.code = origin && typeof origin.code === 'string'
          ? origin.code
          : 'atlas/data-unavailable';
        throw error;
      }
      return payload.value && typeof payload.value === 'object' ? payload.value : {};
    }

    function useNow(interval) {
      const [now, setNow] = useState(() => Date.now());
      useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), interval);
        return () => clearInterval(timer);
      }, [interval]);
      return now;
    }

    function useFocusTrap(containerRef, active, onEscape) {
      useEffect(() => {
        if (!active) return undefined;
        function handleKey(event) {
          if (event.key === 'Escape') {
            if (typeof onEscape === 'function') {
              event.preventDefault();
              onEscape();
            }
            return;
          }
          if (event.key !== 'Tab') return;
          const root = containerRef.current;
          if (!root) return;
          const candidates = Array.from(root.querySelectorAll(FOCUSABLE))
            .filter(node => !node.hasAttribute('disabled') && node.getClientRects().length > 0);
          if (candidates.length === 0) {
            event.preventDefault();
            if (typeof root.focus === 'function') root.focus();
            return;
          }
          const first = candidates[0];
          const last = candidates[candidates.length - 1];
          const current = document.activeElement;
          if (!root.contains(current)) {
            event.preventDefault();
            (event.shiftKey ? last : first).focus();
            return;
          }
          if (event.shiftKey && current === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && current === last) {
            event.preventDefault();
            first.focus();
          }
        }
        document.addEventListener('keydown', handleKey, true);
        return () => document.removeEventListener('keydown', handleKey, true);
      }, [active, containerRef, onEscape]);
    }

    // ------------------------------------------------------------------ icons

    function Stroke({ size = 16, strokeWidth = 1.7, children, ...rest }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
        ...rest,
      }, children);
    }

    const Icon = {
      Search: props => h(Stroke, props,
        h('circle', { cx: 10.8, cy: 10.8, r: 6.3 }),
        h('path', { d: 'M15.6 15.6 20.4 20.4' })),
      Close: props => h(Stroke, props,
        h('path', { d: 'M6.5 6.5 17.5 17.5 M17.5 6.5 6.5 17.5' })),
      ChevronDown: props => h(Stroke, props, h('path', { d: 'M6.5 9.5 12 15l5.5-5.5' })),
      Check: props => h(Stroke, props, h('path', { d: 'M5 12.5 9.4 16.8 19 6.8' })),
      Minus: props => h(Stroke, props, h('path', { d: 'M6.5 12h11' })),
      More: props => h(Stroke, props,
        h('circle', { cx: 5.5, cy: 12, r: 1.35, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 12, cy: 12, r: 1.35, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 18.5, cy: 12, r: 1.35, fill: 'currentColor', stroke: 'none' })),
      Plus: props => h(Stroke, props, h('path', { d: 'M12 5v14 M5 12h14' })),
      Folder: props => h(Stroke, props,
        h('path', { d: 'M3.8 7.8A2.3 2.3 0 0 1 6.1 5.5h3.1l1.8 2h7A2.3 2.3 0 0 1 20.3 9.8v6.8a2.4 2.4 0 0 1-2.4 2.4H6.2a2.4 2.4 0 0 1-2.4-2.4V7.8Z' })),
      FolderMinus: props => h(Stroke, props,
        h('path', { d: 'M3.8 7.8A2.3 2.3 0 0 1 6.1 5.5h3.1l1.8 2h7A2.3 2.3 0 0 1 20.3 9.8v6.8a2.4 2.4 0 0 1-2.4 2.4H6.2a2.4 2.4 0 0 1-2.4-2.4V7.8Z' }),
        h('path', { d: 'M9.6 13.4h4.8' })),
      FolderPlus: props => h(Stroke, props,
        h('path', { d: 'M3.8 7.8A2.3 2.3 0 0 1 6.1 5.5h3.1l1.8 2h7A2.3 2.3 0 0 1 20.3 9.8v6.8a2.4 2.4 0 0 1-2.4 2.4H6.2a2.4 2.4 0 0 1-2.4-2.4V7.8Z' }),
        h('path', { d: 'M12 11v4.4 M9.8 13.2h4.4' })),
      MessagePlus: props => h(Stroke, props,
        h('path', { d: 'M4.5 7.2A2.7 2.7 0 0 1 7.2 4.5h9.6a2.7 2.7 0 0 1 2.7 2.7v6.2a2.7 2.7 0 0 1-2.7 2.7h-5.4l-4.5 3.4v-3.4H7.2a2.7 2.7 0 0 1-2.7-2.7V7.2Z' }),
        h('path', { d: 'M12 8.4v4.2 M9.9 10.5h4.2' })),
      Inbox: props => h(Stroke, props,
        h('path', { d: 'M4.6 13.2 6.9 6.5A1.8 1.8 0 0 1 8.6 5.3h6.8a1.8 1.8 0 0 1 1.7 1.2l2.3 6.7v3.9a1.9 1.9 0 0 1-1.9 1.9H6.5a1.9 1.9 0 0 1-1.9-1.9v-3.9Z' }),
        h('path', { d: 'M4.6 13.2h4.1l1 2h4.6l1-2h4.1' })),
      Pin: props => h(Stroke, props,
        h('path', { d: 'M9.2 4.6h5.6 M10.1 4.6l-.8 5.2-2.7 2.1v2.1h10.8v-2.1l-2.7-2.1-.8-5.2 M12 14v6' })),
      Archive: props => h(Stroke, props,
        h('path', { d: 'M4.3 7.2h15.4v3.1H4.3z M6.2 10.3v7.3A1.7 1.7 0 0 0 7.9 19.3h8.2a1.7 1.7 0 0 0 1.7-1.7v-7.3 M9.8 14.2h4.4' })),
      Restore: props => h(Stroke, props,
        h('path', { d: 'M4.3 7.2h15.4v3.1H4.3z M6.2 10.3v7.3A1.7 1.7 0 0 0 7.9 19.3h8.2a1.7 1.7 0 0 0 1.7-1.7v-7.3' }),
        h('path', { d: 'M12 17.4v-4.8 M9.8 14.7 12 12.5l2.2 2.2' })),
      ArrowUpRight: props => h(Stroke, props, h('path', { d: 'M7 17 17 7 M9 7h8v8' })),
      Copy: props => h(Stroke, props,
        h('rect', { x: 4.5, y: 8.5, width: 10.6, height: 11, rx: 1.8 }),
        h('path', { d: 'M8.6 8.5V6.3a1.8 1.8 0 0 1 1.8-1.8h7.1a1.8 1.8 0 0 1 1.8 1.8v7.1a1.8 1.8 0 0 1-1.8 1.8h-2.4' })),
      Pencil: props => h(Stroke, props,
        h('path', { d: 'm4.5 19.5.8-3.7L15.8 5.2a1.8 1.8 0 0 1 2.6 0l.4.4a1.8 1.8 0 0 1 0 2.6L8.2 18.8l-3.7.7Z' }),
        h('path', { d: 'm14.3 6.7 3 3' })),
      Flag: props => h(Stroke, props,
        h('path', { d: 'M6.2 20V4.8 M6.2 5.2c3.6-2.1 6.1 1.7 11.6-.4v7.7c-5.5 2.1-8-1.7-11.6.4' })),
      Note: props => h(Stroke, props,
        h('path', { d: 'M6.2 4.8h11.6a1.8 1.8 0 0 1 1.8 1.8v10.8a1.8 1.8 0 0 1-1.8 1.8H6.2a1.8 1.8 0 0 1-1.8-1.8V6.6a1.8 1.8 0 0 1 1.8-1.8Z' }),
        h('path', { d: 'M8 9.2h8 M8 12.4h8 M8 15.6h4.8' })),
      Fork: props => h(Stroke, props,
        h('path', { d: 'M6 5.2v13.6 M6 12c0-3 2.4-5.4 6-5.4h6 M15 3.6l3 3-3 3' })),
      Trash: props => h(Stroke, props,
        h('path', { d: 'M4.6 7h14.8 M9.4 7V5.2A1.2 1.2 0 0 1 10.6 4h2.8a1.2 1.2 0 0 1 1.2 1.2V7 M6.5 7l.8 11.1A1.9 1.9 0 0 0 9.2 20h5.6a1.9 1.9 0 0 0 1.9-1.9L17.5 7 M10 11v5.4 M14 11v5.4' })),
      Warning: props => h(Stroke, props,
        h('path', { d: 'M12 4.4 20.4 19H3.6L12 4.4Z M12 9.5v4.6' }),
        h('circle', { cx: 12, cy: 17, r: 0.7, fill: 'currentColor', stroke: 'none' })),
      Filter: props => h(Stroke, props,
        h('path', { d: 'M4 7h8.5 M17.5 7H20 M4 12h2.5 M11 12h9 M4 17h10 M18.5 17H20' }),
        h('circle', { cx: 15, cy: 7, r: 1.9 }),
        h('circle', { cx: 8.5, cy: 12, r: 1.9 }),
        h('circle', { cx: 16, cy: 17, r: 1.9 })),
      Sliders: props => h(Stroke, props,
        h('path', { d: 'M4 6.5h5.4 M14.2 6.5H20 M4 12h8.4 M17.2 12H20 M4 17.5h3.4 M12.2 17.5H20' }),
        h('circle', { cx: 11.8, cy: 6.5, r: 1.9 }),
        h('circle', { cx: 14.8, cy: 12, r: 1.9 }),
        h('circle', { cx: 9.8, cy: 17.5, r: 1.9 })),
      Download: props => h(Stroke, props,
        h('path', { d: 'M12 4v10.5 M7.8 10.5 12 14.7l4.2-4.2 M5 19.5h14' })),
      History: props => h(Stroke, props,
        h('path', { d: 'M4.6 12a7.4 7.4 0 1 0 2.1-5.2L4.6 8.8 M4.6 4.7v4.1h4.1 M12 8v4.2l2.8 1.8' })),
      Undo: props => h(Stroke, props, h('path', { d: 'M8.5 5.5 4.5 9.5l4 4 M4.8 9.5h9a5 5 0 0 1 0 10h-2.5' })),
    };

    /** Full-colour panel glyph used inside the page (artwork only). */
    function BrandMark({ size = 28 }) {
      return h('svg', {
        className: 'atlas-mark',
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        'aria-hidden': 'true',
        focusable: 'false',
      },
      h('path', {
        d: 'M8.1 8.4h5.6c.75 0 1.45.34 1.92.92l.82 1.02h11.36c1.9 0 3.4 1.54 3.4 3.44v9.8c0 2.06-1.67 3.72-3.72 3.72H8.1c-2.05 0-3.7-1.66-3.7-3.72V12.12C4.4 10.06 6.06 8.4 8.1 8.4Z',
        fill: BRAND_COLORS.folder,
      }),
      h('rect', { x: 10.2, y: 13.9, width: 15.6, height: 10.8, rx: 2.6, fill: BRAND_COLORS.card }),
      h('circle', { cx: 13.3, cy: 17.3, r: 1.05, fill: BRAND_COLORS.amber }),
      h('rect', { x: 15.4, y: 16.55, width: 7.7, height: 1.5, rx: 0.75, fill: BRAND_COLORS.ink }),
      h('circle', { cx: 13.3, cy: 21.2, r: 1.05, fill: BRAND_COLORS.softInk }),
      h('rect', { x: 15.4, y: 20.45, width: 5.7, height: 1.5, rx: 0.75, fill: BRAND_COLORS.softInk }));
    }

    /** Monochrome glyph for currentColor surfaces (sidebar, seals, empty states). */
    function BrandGlyph({ size = 20 }) {
      return h('svg', {
        className: 'atlas-mark',
        width: size,
        height: size,
        viewBox: '0 0 36 36',
        'aria-hidden': 'true',
        focusable: 'false',
      },
      h('path', {
        d: 'M8.1 8.4h5.6c.75 0 1.45.34 1.92.92l.82 1.02h11.36c1.9 0 3.4 1.54 3.4 3.44v9.8c0 2.06-1.67 3.72-3.72 3.72H8.1c-2.05 0-3.7-1.66-3.7-3.72V12.12C4.4 10.06 6.06 8.4 8.1 8.4Z',
        fill: 'currentColor',
      }),
      h('rect', { x: 10.2, y: 13.9, width: 15.6, height: 10.8, rx: 2.6, fill: 'currentColor', opacity: 0.16 }),
      h('circle', { cx: 13.3, cy: 17.3, r: 1.05, fill: 'currentColor' }),
      h('rect', { x: 15.4, y: 16.55, width: 7.7, height: 1.5, rx: 0.75, fill: 'currentColor' }),
      h('circle', { cx: 13.3, cy: 21.2, r: 1.05, fill: 'currentColor', opacity: 0.55 }),
      h('rect', { x: 15.4, y: 20.45, width: 5.7, height: 1.5, rx: 0.75, fill: 'currentColor', opacity: 0.55 }));
    }

    // ------------------------------------------------------------- primitives

    const Button = React.forwardRef(function Button(props, ref) {
      const {
        variant = 'secondary',
        size = 'md',
        className,
        icon: LeadIcon,
        iconAfter: TrailIcon,
        children,
        busy = false,
        disabled = false,
        ...rest
      } = props;
      return h('button', {
        type: 'button',
        ...rest,
        ref,
        disabled: disabled || busy,
        'aria-busy': busy ? 'true' : undefined,
        className: cx('atlas-btn', 'atlas-btn-' + variant, size === 'sm' ? 'atlas-btn-sm' : '', className),
      },
      busy
        ? h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' })
        : (LeadIcon ? h(LeadIcon, { size: size === 'sm' ? 14 : 16 }) : null),
      children != null && children !== false
        ? h('span', { className: 'atlas-btn-label' }, children)
        : null,
      TrailIcon ? h(TrailIcon, { size: 14 }) : null);
    });

    const IconButton = React.forwardRef(function IconButton(props, ref) {
      const {
        icon: Glyph,
        label,
        tone,
        size = 15,
        className,
        busy = false,
        disabled = false,
        ...rest
      } = props;
      return h('button', {
        type: 'button',
        ...rest,
        ref,
        disabled: disabled || busy,
        'aria-busy': busy || undefined,
        'aria-label': label,
        title: label,
        className: cx('atlas-icon-btn', tone === 'danger' ? 'is-danger' : '', className),
      }, busy ? h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' }) : h(Glyph, { size }));
    });

    function Checkbox({ checked, indeterminate = false, onChange, label, className, disabled = false }) {
      const inputRef = useRef(null);
      useEffect(() => {
        if (inputRef.current) inputRef.current.indeterminate = Boolean(indeterminate) && !checked;
      }, [indeterminate, checked]);
      return h('label', {
        className: cx('atlas-check', className, disabled ? 'is-disabled' : ''),
        title: label,
      },
      h('input', {
        ref: inputRef,
        type: 'checkbox',
        checked,
        disabled,
        'aria-label': label,
        onChange: event => onChange(event.target.checked, event),
      }),
      h('span', {
        className: cx('atlas-check-box', (indeterminate && !checked) ? 'is-indeterminate' : ''),
        'aria-hidden': 'true',
      },
        checked
          ? h(Icon.Check, { size: 12, strokeWidth: 2.5 })
          : (indeterminate ? h(Icon.Minus, { size: 12, strokeWidth: 2.5 }) : null)));
    }

    function StatusDot({ state }) {
      return h('span', { className: cx('atlas-dot', 'is-' + state), 'aria-hidden': 'true' });
    }

    function StatusTag({ state, t }) {
      return h('span', { className: cx('atlas-tag', 'is-status') },
        h(StatusDot, { state }),
        h('span', null, t(STATUS_KEYS[state])));
    }

    function Tag({ icon: Glyph, tone, children }) {
      return h('span', { className: cx('atlas-tag', tone ? 'is-' + tone : '') },
        Glyph ? h(Glyph, { size: 12 }) : null,
        h('span', null, children));
    }

    function Toast({ toast, t, onDismiss, onAction }) {
      return h('div', {
        className: cx('atlas-toast', 'is-' + toast.tone),
        role: toast.tone === 'error' ? 'alert' : 'status',
        'aria-atomic': 'true',
      },
      h('span', { className: 'atlas-toast-icon', 'aria-hidden': 'true' },
        toast.tone === 'error' ? h(Icon.Warning, { size: 16 }) : h(Icon.Check, { size: 16 })),
      h('div', { className: 'atlas-toast-body' },
        h('div', { className: 'atlas-toast-title' }, toast.title),
        toast.detail ? h('div', { className: 'atlas-toast-detail' }, toast.detail) : null),
      toast.action
        ? h('button', {
          type: 'button',
          className: 'atlas-toast-action',
          onClick: () => onAction(toast),
        }, h(Icon.Undo, { size: 13 }), h('span', null, toast.action.label))
        : null,
      h('button', {
        type: 'button',
        className: 'atlas-toast-close',
        'aria-label': t('toast.dismiss'),
        title: t('toast.dismiss'),
        onClick: onDismiss,
      }, h(Icon.Close, { size: 13 })));
    }

    function EmptyState({ icon: Glyph, title, body, actions }) {
      return h('div', { className: 'atlas-empty' },
        h('div', { className: 'atlas-empty-icon', 'aria-hidden': 'true' }, h(Glyph, { size: 24 })),
        h('h2', { className: 'atlas-empty-title' }, title),
        h('p', { className: 'atlas-empty-body' }, body),
        actions && actions.length > 0
          ? h('div', { className: 'atlas-empty-actions' }, actions.map((action, index) => h(Button, {
            key: index,
            variant: action.variant || 'secondary',
            icon: action.icon,
            onClick: action.onClick,
            busy: action.busy,
            disabled: action.disabled,
          }, action.label)))
          : null);
    }

    function SkeletonRows({ count = 6 }) {
      const widths = ['58%', '42%', '66%', '48%', '54%', '38%'];
      return h('div', { className: 'atlas-skeleton-list', 'aria-hidden': 'true' },
        Array.from({ length: count }, (_, index) => h('div', { key: index, className: 'atlas-skeleton-row' },
          h('span', { className: 'atlas-skel atlas-skel-check' }),
          h('span', { className: 'atlas-skel-group' },
            h('span', { className: 'atlas-skel atlas-skel-title', style: { width: widths[index % widths.length] } }),
            h('span', { className: 'atlas-skel atlas-skel-meta' })),
          h('span', { className: 'atlas-skel atlas-skel-time' }))));
    }

    function RailItem({ active, disabled = false, onClick, tone, glyph: Glyph, mono, label, count, live, title }) {
      return h('button', {
        type: 'button',
        className: cx('atlas-rail-item', active ? 'is-active' : ''),
        'aria-current': active ? 'page' : undefined,
        title,
        disabled,
        onClick,
      },
      h('span', { className: cx('atlas-rail-mono', 'atlas-tone-' + tone), 'aria-hidden': 'true' },
        Glyph ? h(Glyph, { size: 16 }) : mono),
      h('span', { className: 'atlas-rail-label' }, label),
      live ? h('span', { className: 'atlas-rail-live', 'aria-hidden': 'true' }) : null,
      typeof count === 'number'
        ? h('span', { className: 'atlas-rail-count' }, count.toLocaleString())
        : null);
    }

    // --------------------------------------------------------------- composed

    function ScopeMenu({
      t, canArchiveAll, canDeleteWithSessions, disabled,
      onRename, onCopyPath, onArchiveAll, onDelete, onDeleteWithSessions,
    }) {
      const [open, setOpen] = useState(false);
      const wrapRef = useRef(null);
      const triggerRef = useRef(null);
      const menuRef = useRef(null);
      const menuId = useId();

      const close = useCallback((restoreFocus) => {
        setOpen(false);
        if (restoreFocus && triggerRef.current) triggerRef.current.focus();
      }, []);

      useEffect(() => {
        if (!open) return undefined;
        function onPointerDown(event) {
          if (wrapRef.current && !wrapRef.current.contains(event.target)) close(false);
        }
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => document.removeEventListener('pointerdown', onPointerDown, true);
      }, [open, close]);

      useEffect(() => {
        if (disabled && open) setOpen(false);
      }, [disabled, open]);

      useEffect(() => {
        if (!open) return undefined;
        const menu = menuRef.current;
        if (!menu) return undefined;
        const first = menu.querySelector('[role="menuitem"]:not([disabled])');
        if (first && typeof first.focus === 'function') first.focus();
        return undefined;
      }, [open]);

      function handleBlur(event) {
        if (!open) return;
        const next = event.relatedTarget;
        if (next && wrapRef.current && wrapRef.current.contains(next)) return;
        if (next === null) return;
        setOpen(false);
      }

      function handleMenuKeyDown(event) {
        if (event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          close(true);
          return;
        }
        if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp' && event.key !== 'Home' && event.key !== 'End') {
          return;
        }
        const menu = menuRef.current;
        if (!menu) return;
        const items = Array.from(menu.querySelectorAll('[role="menuitem"]:not([disabled])'));
        if (items.length === 0) return;
        event.preventDefault();
        const index = items.indexOf(document.activeElement);
        let next = 0;
        if (event.key === 'End') next = items.length - 1;
        else if (event.key === 'ArrowUp') next = index <= 0 ? items.length - 1 : index - 1;
        else if (event.key === 'ArrowDown') next = index === -1 || index === items.length - 1 ? 0 : index + 1;
        items[next].focus();
      }

      function choose(action) {
        setOpen(false);
        const trigger = triggerRef.current;
        if (trigger && typeof trigger.focus === 'function') {
          try {
            trigger.focus({ preventScroll: true });
          } catch (_) {
            trigger.focus();
          }
        }
        if (typeof action === 'function') action();
      }

      return h('div', { className: 'atlas-scope-menu-wrap', ref: wrapRef, onBlur: handleBlur },
        h(IconButton, {
          ref: triggerRef,
          icon: Icon.More,
          label: t('scope.menu'),
          'aria-haspopup': 'menu',
          'aria-expanded': open,
          'aria-controls': open ? menuId : undefined,
          disabled: disabled && !open,
          onClick: () => setOpen(previous => !previous),
        }),
        open ? h('div', {
          className: 'atlas-menu',
          role: 'menu',
          id: menuId,
          ref: menuRef,
          'aria-label': t('scope.menu'),
          onKeyDown: handleMenuKeyDown,
        },
        h('button', {
          type: 'button', role: 'menuitem', className: 'atlas-menu-item',
          disabled,
          onClick: () => choose(onRename),
        }, h(Icon.Pencil, { size: 14 }), h('span', null, t('scope.rename'))),
        h('button', {
          type: 'button', role: 'menuitem', className: 'atlas-menu-item',
          disabled,
          onClick: () => choose(onCopyPath),
        }, h(Icon.Copy, { size: 14 }), h('span', null, t('scope.copyPath'))),
        h('div', { className: 'atlas-menu-sep', role: 'separator' }),
        h('button', {
          type: 'button', role: 'menuitem', className: 'atlas-menu-item',
          disabled: !canArchiveAll || disabled,
          onClick: () => choose(onArchiveAll),
        }, h(Icon.Archive, { size: 14 }), h('span', null, t('scope.archiveAll'))),
        h('div', { className: 'atlas-menu-sep', role: 'separator' }),
        h('button', {
          type: 'button', role: 'menuitem', className: 'atlas-menu-item',
          disabled,
          onClick: () => choose(onDelete),
        }, h(Icon.FolderMinus, { size: 14 }), h('span', null, t('scope.delete'))),
        canDeleteWithSessions ? h(Fragment, null,
          h('div', { className: 'atlas-menu-sep', role: 'separator' }),
          h('button', {
            type: 'button', role: 'menuitem', className: 'atlas-menu-item is-danger',
            disabled,
            onClick: () => choose(onDeleteWithSessions),
          }, h(Icon.Trash, { size: 14 }), h('span', null, t('scope.deleteWithSessions')))) : null) : null);
    }

    function AtlasDialog(props) {
      const {
        t, title, description, input, children, confirmLabel, cancelLabel,
        tone = 'primary', workingLabel, onConfirm, onCancel,
      } = props;
      const [value, setValue] = useState(() => (input ? input.initialValue || '' : ''));
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);
      const composingRef = useRef(false);
      const boxRef = useRef(null);
      const inputRef = useRef(null);
      const cancelRef = useRef(null);
      const confirmRef = useRef(null);
      const returnFocusRef = useRef(null);
      const titleId = useId();
      const descriptionId = useId();
      const errorId = useId();

      const cancel = useCallback(() => {
        if (!busy) onCancel();
      }, [busy, onCancel]);
      useFocusTrap(boxRef, true, cancel);

      useEffect(() => {
        returnFocusRef.current = document.activeElement;
        const root = boxRef.current;
        if (!root) return undefined;
        const auto = root.querySelector('[data-atlas-autofocus]');
        const target = auto || (tone === 'danger' ? cancelRef.current : confirmRef.current) || root;
        if (target && typeof target.focus === 'function') {
          try {
            target.focus({ preventScroll: true });
          } catch (_) {
            target.focus();
          }
          if (auto && typeof auto.select === 'function') auto.select();
        }
        return () => {
          const previous = returnFocusRef.current;
          if (previous && previous.isConnected) {
            try {
              previous.focus({ preventScroll: true });
            } catch (_) {
              try { previous.focus(); } catch (__) { /* the trigger is gone */ }
            }
          }
        };
        // Only the initial focus and the unmount restoration belong here.
      }, [tone]);

      useEffect(() => {
        if (!busy) return undefined;
        // Starting a request disables the focused confirm button. Move focus
        // to the dialog container so the modal keeps focus while work runs.
        const box = boxRef.current;
        if (box && typeof box.focus === 'function') {
          try {
            box.focus({ preventScroll: true });
          } catch (_) {
            try { box.focus(); } catch (__) { /* fall back to the focus trap */ }
          }
        }
        return undefined;
      }, [busy]);

      async function submit() {
        if (busy) return;
        if (input) {
          const next = value.trim();
          if (!next) {
            setError(t('error.required'));
            if (inputRef.current) inputRef.current.focus();
            return;
          }
          try {
            setBusy(true);
            setError(null);
            await onConfirm(next);
            onCancel();
          } catch (failure) {
            setBusy(false);
            setError(readableFailure(failure, t));
          }
          return;
        }
        try {
          setBusy(true);
          setError(null);
          await onConfirm();
          onCancel();
        } catch (failure) {
          setBusy(false);
          setError(readableFailure(failure, t));
        }
      }

      function handleInputKeyDown(event) {
        if (event.key !== 'Enter') return;
        if (event.nativeEvent && event.nativeEvent.isComposing) return;
        if (composingRef.current) return;
        event.preventDefault();
        submit();
      }

      const describedBy = [
        description ? descriptionId : null,
        error ? errorId : null,
      ].filter(Boolean).join(' ') || undefined;

      return h('div', {
        className: 'atlas-overlay',
        onPointerDown: event => {
          if (event.target === event.currentTarget && !busy) onCancel();
        },
      },
      h('div', {
        className: cx('atlas-dialog', tone === 'danger' ? 'is-danger' : ''),
        role: 'dialog',
        'aria-modal': 'true',
        'aria-busy': busy || undefined,
        'aria-labelledby': titleId,
        'aria-describedby': describedBy,
        ref: boxRef,
        tabIndex: -1,
      },
      h('span', {
        className: 'atlas-visually-hidden',
        role: 'status',
        'aria-live': 'polite',
        'aria-atomic': 'true',
      }, busy ? (workingLabel || t('dialog.working')) : ''),
      h('h2', { id: titleId, className: 'atlas-dialog-title' }, title),
      description ? h('p', { id: descriptionId, className: 'atlas-dialog-desc' }, description) : null,
      children != null
        ? h('div', { className: 'atlas-dialog-extra' },
          ...(Array.isArray(children) ? children : [children]))
        : null,
      input ? h('label', { className: 'atlas-field' },
        h('span', { className: 'atlas-field-label' }, input.label),
        h('input', {
          ref: inputRef,
          className: 'atlas-input',
          type: 'text',
          value,
          placeholder: input.placeholder || '',
          disabled: busy,
          spellCheck: false,
          autoComplete: 'off',
          'data-atlas-autofocus': 'true',
          onChange: event => {
            setValue(event.target.value);
            if (error) setError(null);
          },
          onFocus: event => {
            if (input.selectOnFocus !== false) {
              try { event.target.select(); } catch (_) { /* nothing to select */ }
            }
          },
          onCompositionStart: () => { composingRef.current = true; },
          onCompositionEnd: () => { composingRef.current = false; },
          onKeyDown: handleInputKeyDown,
        })) : null,
      error ? h('div', { id: errorId, className: 'atlas-dialog-error', role: 'alert' }, error) : null,
      h('div', { className: 'atlas-dialog-actions' },
        h(Button, {
          ref: cancelRef,
          variant: 'ghost',
          onClick: () => { if (!busy) onCancel(); },
          disabled: busy,
        }, cancelLabel),
        h(Button, {
          ref: confirmRef,
          variant: tone === 'danger' ? 'danger' : 'primary',
          onClick: submit,
          busy,
        }, busy ? (workingLabel || confirmLabel) : confirmLabel))));
    }

    function priceDraftFromConfig(config) {
      const draft = {};
      for (const currency of PRICE_CURRENCIES) {
        const models = {};
        for (const modelKey of PRICE_MODEL_KEYS) {
          const rates = {};
          for (const rateKey of PRICE_RATE_KEYS) {
            rates[rateKey] = String(config[currency].models[modelKey][rateKey]);
          }
          models[modelKey] = rates;
        }
        draft[currency] = {
          offPeakFactor: String(config[currency].offPeakFactor),
          models,
        };
      }
      return draft;
    }

    function priceAliasesFromConfig(config) {
      return Object.entries(config.aliases || {}).map(([id, target]) => ({ id, target }));
    }

    function buildPriceConfigFromDraft(rates, aliases, t) {
      const next = { version: 1, aliases: {} };
      for (const code of PRICE_CURRENCIES) {
        const factor = Number(rates[code].offPeakFactor);
        if (!Number.isFinite(factor) || factor < 0 || factor > 1) {
          throw localizedFailure(t('pricing.invalidFactor'));
        }
        const models = {};
        for (const modelKey of PRICE_MODEL_KEYS) {
          const copy = {};
          for (const rateKey of PRICE_RATE_KEYS) {
            const raw = String(rates[code].models[modelKey][rateKey]).trim();
            const value = raw === '' ? NaN : Number(raw);
            if (!Number.isFinite(value) || value < 0 || value > MAX_PRICE_RATE) {
              throw localizedFailure(t('pricing.invalidRate'));
            }
            copy[rateKey] = value;
          }
          models[modelKey] = copy;
        }
        next[code] = { offPeakFactor: factor, models };
      }
      const seen = new Set();
      for (const row of aliases) {
        const id = row.id.trim();
        if (id === '') continue;
        if (!PRICE_ALIAS_PATTERN.test(id) || RESERVED_PRICE_ALIASES.has(id)) {
          throw localizedFailure(t('pricing.aliasInvalid'));
        }
        const lower = id.toLowerCase();
        if (seen.has(lower)) throw localizedFailure(t('pricing.aliasDuplicate'));
        if (!PRICE_MODEL_KEYS.includes(row.target)) throw localizedFailure(t('pricing.invalidRate'));
        seen.add(lower);
        next.aliases[id] = row.target;
      }
      return next;
    }

    function PriceDialog(props) {
      const { t, locale, config, defaultConfig, onSave, onCancel } = props;
      const [currency, setCurrency] = useState(() => usageCurrencyForLocale(locale));
      const [rates, setRates] = useState(() => priceDraftFromConfig(config));
      const [aliases, setAliases] = useState(() => priceAliasesFromConfig(config));

      function updateRate(modelKey, rateKey, value) {
        setRates(previous => ({
          ...previous,
          [currency]: {
            ...previous[currency],
            models: {
              ...previous[currency].models,
              [modelKey]: {
                ...previous[currency].models[modelKey],
                [rateKey]: value,
              },
            },
          },
        }));
      }

      function updateFactor(value) {
        setRates(previous => ({
          ...previous,
          [currency]: { ...previous[currency], offPeakFactor: value },
        }));
      }

      function updateAlias(index, patch) {
        setAliases(previous => previous.map((row, position) => (
          position === index ? { ...row, ...patch } : row
        )));
      }

      function addAlias() {
        setAliases(previous => [...previous, { id: '', target: PRICE_MODEL_KEYS[0] }]);
      }

      function removeAlias(index) {
        setAliases(previous => previous.filter((_, position) => position !== index));
      }

      function resetCurrency() {
        const defaults = priceDraftFromConfig(defaultConfig);
        setRates(previous => ({ ...previous, [currency]: defaults[currency] }));
      }

      async function submit() {
        await onSave(buildPriceConfigFromDraft(rates, aliases, t));
      }

      const current = rates[currency];
      const currencyLabel = code => (code === 'CNY' ? t('pricing.currencyCny') : t('pricing.currencyUsd'));
      const modelLabel = key => (key === 'deepseek-flash' ? t('pricing.model.flash') : t('pricing.model.pro'));
      const rateLabel = key => t('pricing.' + key);

      return h(AtlasDialog, {
        t,
        title: t('pricing.title'),
        description: t('pricing.description'),
        confirmLabel: t('pricing.save'),
        workingLabel: t('pricing.saving'),
        cancelLabel: t('dialog.cancel'),
        onConfirm: submit,
        onCancel,
      },
      h('div', {
        className: 'atlas-price-currencies',
        role: 'group',
        'aria-label': t('pricing.currency'),
      },
      PRICE_CURRENCIES.map(code => h('button', {
        key: code,
        type: 'button',
        className: cx('atlas-chip', currency === code ? 'is-active' : ''),
        'aria-pressed': currency === code,
        onClick: () => setCurrency(code),
      }, currencyLabel(code)))),
      h('div', { className: 'atlas-price-section' },
        h('div', { className: 'atlas-price-section-title' }, t('pricing.peakRates')),
        PRICE_MODEL_KEYS.map(modelKey => h('div', { key: modelKey, className: 'atlas-price-model' },
          h('div', { className: 'atlas-price-model-title' }, modelLabel(modelKey)),
          h('div', { className: 'atlas-price-grid' },
            PRICE_RATE_KEYS.map(rateKey => h('label', { key: rateKey, className: 'atlas-price-field' },
              h('span', null, rateLabel(rateKey)),
              h('input', {
                className: 'atlas-input',
                type: 'number',
                inputMode: 'decimal',
                min: '0',
                max: String(MAX_PRICE_RATE),
                step: 'any',
                value: current.models[modelKey][rateKey],
                'aria-label': `${modelLabel(modelKey)} · ${rateLabel(rateKey)}`,
                'data-atlas-autofocus': modelKey === PRICE_MODEL_KEYS[0]
                  && rateKey === PRICE_RATE_KEYS[0] ? 'true' : undefined,
                onChange: event => updateRate(modelKey, rateKey, event.target.value),
              }))))))),
      h('label', { className: 'atlas-price-field atlas-price-factor' },
        h('span', null, t('pricing.factor')),
        h('input', {
          className: 'atlas-input',
          type: 'number',
          inputMode: 'decimal',
          min: '0',
          max: '1',
          step: 'any',
          value: current.offPeakFactor,
          onChange: event => updateFactor(event.target.value),
        })),
      h('p', { className: 'atlas-price-hint' }, t('pricing.factorHint')),
      h('div', { className: 'atlas-price-section atlas-price-aliases' },
        h('div', { className: 'atlas-price-section-title' }, t('pricing.aliases')),
        h('p', { className: 'atlas-price-hint' }, t('pricing.aliasesHint')),
        aliases.length > 0
          ? aliases.map((row, index) => {
            const rowLabel = row.id.trim() || `#${index + 1}`;
            return h('div', { key: index, className: 'atlas-price-alias-row' },
              h('input', {
                className: 'atlas-input',
                type: 'text',
                value: row.id,
                placeholder: 'deepseek-v4.1-flash',
                spellCheck: false,
                autoComplete: 'off',
                'aria-label': `${t('pricing.aliasModel')} ${rowLabel}`,
                onChange: event => updateAlias(index, { id: event.target.value }),
              }),
              h('div', { className: 'atlas-sort atlas-price-alias-select' },
                h('select', {
                  className: 'atlas-select',
                  value: row.target,
                  'aria-label': `${t('pricing.aliasTarget')} ${rowLabel}`,
                  onChange: event => updateAlias(index, { target: event.target.value }),
                }, PRICE_MODEL_KEYS.map(modelKey => h('option', {
                  key: modelKey,
                  value: modelKey,
                }, modelLabel(modelKey)))),
                h(Icon.ChevronDown, { size: 13, className: 'atlas-select-arrow' })),
              h(IconButton, {
                icon: Icon.Trash,
                label: `${t('pricing.aliasRemove')} ${rowLabel}`,
                onClick: () => removeAlias(index),
              }));
          })
          : h('p', { className: 'atlas-price-empty' }, t('pricing.aliasEmpty')),
        h('div', { className: 'atlas-price-actions-row' },
          h(Button, {
            variant: 'ghost',
            size: 'sm',
            icon: Icon.Plus,
            onClick: addAlias,
          }, t('pricing.aliasAdd')),
          h(Button, {
            variant: 'ghost',
            size: 'sm',
            icon: Icon.Undo,
            title: t('pricing.resetTitle'),
            onClick: resetCurrency,
          }, t('pricing.reset')))),
      h('p', { className: 'atlas-price-note' }, t('pricing.storageNote')));
    }

    function TagEditor({ t, tags, onAdd, onRemove, disabled }) {
      const [value, setValue] = useState('');
      const [busy, setBusy] = useState(false);
      const [error, setError] = useState(null);

      async function add(raw) {
        if (busy || disabled) return;
        const name = cleanTagName(raw);
        if (name === null) {
          setError(t('tags.invalid'));
          return;
        }
        if (tags.some(tag => tag.toLowerCase() === name.toLowerCase())) {
          setValue('');
          return;
        }
        if (tags.length >= MAX_TAGS_PER_SESSION) {
          setError(t('tags.limit'));
          return;
        }
        setBusy(true);
        setError(null);
        try {
          await onAdd(name);
          setValue('');
        } catch (failure) {
          setError(readableFailure(failure, t));
        } finally {
          setBusy(false);
        }
      }

      async function remove(tag) {
        if (busy || disabled) return;
        setBusy(true);
        setError(null);
        try {
          await onRemove(tag);
        } catch (failure) {
          setError(readableFailure(failure, t));
        } finally {
          setBusy(false);
        }
      }

      const locked = busy || disabled;
      return h('section', {
        className: 'atlas-inspector-section atlas-tags-section',
        'aria-label': t('tags.section'),
      },
      h('h3', { className: 'atlas-section-title' }, t('tags.section')),
      tags.length > 0
        ? h('div', { className: 'atlas-tag-list' }, tags.map(tag => h('span', {
          key: tag,
          className: 'atlas-tag-pill',
        },
        h('span', null, tag),
        h('button', {
          type: 'button',
          className: 'atlas-tag-remove',
          'aria-label': t('tags.remove', { tag }),
          title: t('tags.remove', { tag }),
          disabled: locked,
          onClick: () => remove(tag),
        }, h(Icon.Close, { size: 10 })))))
        : h('p', { className: 'atlas-tags-empty' }, t('tags.empty')),
      h('div', { className: 'atlas-tags-form' },
        h('input', {
          className: 'atlas-input atlas-tags-input',
          type: 'text',
          value,
          placeholder: t('tags.placeholder'),
          'aria-label': t('tags.placeholder'),
          maxLength: MAX_TAG_LENGTH + 8,
          spellCheck: false,
          autoComplete: 'off',
          disabled: locked,
          onChange: (event) => {
            setValue(event.target.value);
            if (error) setError(null);
          },
          onKeyDown: (event) => {
            if (event.key !== 'Enter') return;
            if (event.nativeEvent && event.nativeEvent.isComposing) return;
            event.preventDefault();
            add(value);
          },
        }),
        h(Button, {
          variant: 'secondary',
          size: 'sm',
          icon: Icon.Plus,
          disabled: locked,
          busy,
          onClick: () => add(value),
        }, t('tags.add'))),
      error ? h('p', { className: 'atlas-tags-error', role: 'alert' }, error) : null);
    }

    function TagBulkEditor({ t, count, onAdd, onRemove, disabled }) {
      const [value, setValue] = useState('');
      const [busy, setBusy] = useState(null);
      const [error, setError] = useState(null);

      async function run(mode) {
        if (busy || disabled) return;
        const name = cleanTagName(value);
        if (name === null) {
          setError(t('tags.invalid'));
          return;
        }
        setBusy(mode);
        setError(null);
        try {
          if (mode === 'add') await onAdd(name);
          else await onRemove(name);
          setValue('');
        } catch (failure) {
          setError(readableFailure(failure, t));
        } finally {
          setBusy(null);
        }
      }

      const locked = Boolean(busy) || disabled;
      return h('section', {
        className: 'atlas-inspector-section atlas-tags-section',
        'aria-label': t('tags.section'),
      },
      h('h3', { className: 'atlas-section-title' }, t('tags.section')),
      h('div', { className: 'atlas-tags-form' },
        h('input', {
          className: 'atlas-input atlas-tags-input',
          type: 'text',
          value,
          placeholder: t('tags.bulkPlaceholder'),
          'aria-label': t('tags.bulkPlaceholder'),
          maxLength: MAX_TAG_LENGTH + 8,
          spellCheck: false,
          autoComplete: 'off',
          disabled: locked,
          onChange: (event) => {
            setValue(event.target.value);
            if (error) setError(null);
          },
          onKeyDown: (event) => {
            if (event.key !== 'Enter') return;
            if (event.nativeEvent && event.nativeEvent.isComposing) return;
            event.preventDefault();
            run('add');
          },
        })),
      h('div', { className: 'atlas-tags-bulk-actions' },
        h(Button, {
          variant: 'secondary',
          size: 'sm',
          icon: Icon.Plus,
          disabled: locked || count === 0,
          busy: busy === 'add',
          onClick: () => run('add'),
        }, t('tags.bulkAdd')),
        h(Button, {
          variant: 'ghost',
          size: 'sm',
          icon: Icon.Close,
          disabled: locked || count === 0,
          busy: busy === 'remove',
          onClick: () => run('remove'),
        }, t('tags.bulkRemove'))),
      error ? h('p', { className: 'atlas-tags-error', role: 'alert' }, error) : null);
    }

    function NoteEditor({ t, locale, now, note, onSave, disabled }) {
      const savedText = note && typeof note.text === 'string' ? note.text : '';
      const [draft, setDraft] = useState(savedText);
      const [busy, setBusy] = useState(null);
      const [error, setError] = useState(null);
      useEffect(() => {
        setDraft(savedText);
        setError(null);
      }, [savedText, note && note.updatedAt]);

      const cleaned = cleanNoteText(draft);
      const locked = Boolean(busy) || disabled;
      const invalid = cleaned === null;
      const unchanged = cleaned !== null && cleaned === savedText;
      const shownError = error || (invalid ? t('notes.invalid') : null);

      async function runAction(mode, task) {
        if (locked) return;
        setBusy(mode);
        setError(null);
        try {
          await task();
        } catch (failure) {
          setError(readableFailure(failure, t));
        } finally {
          setBusy(null);
        }
      }

      async function save() {
        if (locked) return;
        if (cleaned === null) {
          setError(t('notes.invalid'));
          return;
        }
        if (unchanged) return;
        await runAction('save', async () => {
          await onSave(cleaned);
          setDraft(cleaned);
        });
      }

      async function remove() {
        if (locked || !note) return;
        await runAction('delete', async () => {
          await onSave('');
          setDraft('');
        });
      }

      return h('section', {
        className: 'atlas-inspector-section atlas-note-section',
        'aria-label': t('notes.section'),
      },
      h('div', { className: 'atlas-note-head' },
        h('h3', { className: 'atlas-section-title' }, t('notes.section')),
        note && note.updatedAt
          ? h('span', { className: 'atlas-note-updated' },
            t('notes.updatedAt', { time: formatRelative(note.updatedAt, now, locale) }))
          : null),
      h('textarea', {
        className: 'atlas-input atlas-note-input',
        value: draft,
        rows: 3,
        maxLength: MAX_NOTE_LENGTH,
        placeholder: t('notes.placeholder'),
        'aria-label': t('notes.label'),
        disabled: locked,
        spellCheck: true,
        onChange: (event) => {
          setDraft(event.target.value);
          if (error) setError(null);
        },
        onKeyDown: (event) => {
          if (event.key !== 'Enter' || !(event.metaKey || event.ctrlKey)) return;
          if (event.nativeEvent && event.nativeEvent.isComposing) return;
          event.preventDefault();
          save();
        },
      }),
      h('div', { className: 'atlas-note-foot' },
        h('span', { className: 'atlas-note-count' },
          t('notes.counter', { count: draft.length, max: MAX_NOTE_LENGTH })),
        h('div', { className: 'atlas-note-actions' },
          note ? h(Button, {
            variant: 'ghost',
            size: 'sm',
            icon: Icon.Trash,
            disabled: locked,
            busy: busy === 'delete',
            onClick: remove,
          }, t('notes.delete')) : null,
          h(Button, {
            variant: 'secondary',
            size: 'sm',
            icon: Icon.Check,
            disabled: locked || invalid || unchanged,
            busy: busy === 'save',
            onClick: save,
          }, busy === 'save' ? t('notes.saving') : t('notes.save')))),
      shownError ? h('p', { className: 'atlas-note-error', role: 'alert' }, shownError) : null);
    }

    function PendingCenterDialog({
      t, locale, now, attention, followUps, busyIds, onInspect, onOpen, onComplete, onClose,
    }) {
      const boxRef = useRef(null);
      const closeRef = useRef(null);
      const returnFocusRef = useRef(null);
      const titleId = useId();
      const descriptionId = useId();
      useFocusTrap(boxRef, true, onClose);
      useEffect(() => {
        returnFocusRef.current = document.activeElement;
        const target = closeRef.current;
        if (target && typeof target.focus === 'function') {
          try {
            target.focus({ preventScroll: true });
          } catch (_) {
            target.focus();
          }
        }
        return () => {
          const previous = returnFocusRef.current;
          if (previous && previous.isConnected && typeof previous.focus === 'function') {
            try {
              previous.focus({ preventScroll: true });
            } catch (_) {
              previous.focus();
            }
          }
        };
      }, []);

      const total = attention.length + followUps.length;
      const renderItem = (row, kind) => {
        const attentionState = attentionKind(row);
        const workspaceLabel = row.workspaceTitle || t('rail.unfiled');
        const markedAt = Number(row.pendingMarkedAt) || 0;
        const relative = formatRelative(row.s && row.s.updatedAt, now, locale);
        const note = noteTextOf(row);
        const busy = busyIds && typeof busyIds.has === 'function' && busyIds.has(row.id);
        return h('div', {
          key: row.id,
          className: 'atlas-pending-item',
          role: 'group',
          'aria-label': row.title,
        },
        h('div', { className: 'atlas-pending-main' },
          h('div', { className: 'atlas-pending-titleline' },
            h(StatusDot, { state: statusOf(row) }),
            h('strong', { className: 'atlas-pending-item-title' }, row.title),
            attentionState
              ? h('span', { className: `atlas-row-state is-${attentionState}` }, t('status.' + attentionState))
              : null),
          h('div', { className: 'atlas-pending-meta' },
            h('span', null, workspaceLabel),
            h('span', { className: 'atlas-meta-sep', 'aria-hidden': 'true' }, '·'),
            h('span', null, relative),
            kind === 'followUps' && markedAt > 0
              ? h(Fragment, null,
                h('span', { className: 'atlas-meta-sep', 'aria-hidden': 'true' }, '·'),
                h('span', null, t('pending.markedAt', {
                  time: formatRelative(markedAt, now, locale),
                })))
              : null),
          note
            ? h('p', { className: 'atlas-pending-note', title: note }, note)
            : null),
        h('div', { className: 'atlas-pending-actions' },
          kind === 'followUps'
            ? h(Button, {
              variant: 'secondary',
              size: 'sm',
              icon: Icon.Check,
              'aria-label': t('pending.completeLabel', { title: row.title }),
              disabled: busy,
              busy,
              onClick: () => onComplete(row),
            }, t('pending.complete'))
            : null,
          h(Button, {
            variant: 'secondary',
            size: 'sm',
            'aria-label': t('pending.inspectLabel', { title: row.title }),
            onClick: () => onInspect(row),
          }, t('pending.inspect')),
          h(Button, {
            variant: 'primary',
            size: 'sm',
            icon: Icon.ArrowUpRight,
            'aria-label': t('pending.openLabel', { title: row.title }),
            onClick: () => onOpen(row),
          }, t('pending.open'))));
      };

      return h('div', {
        className: 'atlas-overlay',
        onPointerDown: (event) => {
          if (event.target === event.currentTarget) onClose();
        },
      },
      h('div', {
        className: 'atlas-dialog atlas-pending-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': titleId,
        'aria-describedby': descriptionId,
        ref: boxRef,
        tabIndex: -1,
      },
      h('div', { className: 'atlas-dialog-head' },
        h('h2', { id: titleId, className: 'atlas-dialog-title' }, t('pending.centerTitle')),
        h(IconButton, {
          ref: closeRef,
          icon: Icon.Close,
          label: t('pending.close'),
          onClick: onClose,
        })),
      h('p', { id: descriptionId, className: 'atlas-dialog-desc' }, t('pending.centerDescription')),
      h('div', { className: 'atlas-pending-body' },
        total === 0
          ? h('div', { className: 'atlas-trash-empty' },
            h('strong', null, t('pending.emptyTitle')),
            h('span', null, t('pending.emptyBody')))
          : null,
        attention.length > 0
          ? h('section', { className: 'atlas-pending-group', 'aria-label': t('pending.groupAttention') },
            h('div', { className: 'atlas-pending-group-head' },
              h('div', { className: 'atlas-pending-group-text' },
                h('h3', { className: 'atlas-pending-group-title' }, t('pending.groupAttention')),
                h('p', { className: 'atlas-pending-group-hint' }, t('pending.groupAttentionHint'))),
              h('span', { className: 'atlas-pending-count' }, attention.length)),
            attention.map(row => renderItem(row, 'attention')))
          : null,
        followUps.length > 0
          ? h('section', { className: 'atlas-pending-group', 'aria-label': t('pending.groupFollowUps') },
            h('div', { className: 'atlas-pending-group-head' },
              h('div', { className: 'atlas-pending-group-text' },
                h('h3', { className: 'atlas-pending-group-title' }, t('pending.groupFollowUps')),
                h('p', { className: 'atlas-pending-group-hint' }, t('pending.groupFollowUpsHint'))),
              h('span', { className: 'atlas-pending-count' }, followUps.length)),
            followUps.map(row => renderItem(row, 'followUps')))
          : null),
      h('div', { className: 'atlas-dialog-actions atlas-trash-foot' },
        h(Button, {
          variant: 'secondary',
          onClick: onClose,
        }, t('pending.close')))));
    }

    function TrashDialog({ t, locale, entries, busy, onRestore, onPurge, onEmpty, onClose }) {
      const boxRef = useRef(null);
      const closeRef = useRef(null);
      const returnFocusRef = useRef(null);
      const titleId = useId();
      const descriptionId = useId();
      useFocusTrap(boxRef, true, () => { if (!busy) onClose(); });
      useEffect(() => {
        returnFocusRef.current = document.activeElement;
        const target = closeRef.current;
        if (target && typeof target.focus === 'function') {
          try {
            target.focus({ preventScroll: true });
          } catch (_) {
            target.focus();
          }
        }
        return () => {
          const previous = returnFocusRef.current;
          if (previous && previous.isConnected && typeof previous.focus === 'function') {
            try {
              previous.focus({ preventScroll: true });
            } catch (_) {
              previous.focus();
            }
          }
        };
      }, []);

      return h('div', {
        className: 'atlas-overlay',
        onPointerDown: (event) => {
          if (event.target === event.currentTarget && !busy) onClose();
        },
      },
      h('div', {
        className: 'atlas-dialog atlas-trash-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': titleId,
        'aria-describedby': descriptionId,
        'aria-busy': busy ? 'true' : undefined,
        ref: boxRef,
        tabIndex: -1,
      },
      h('div', { className: 'atlas-dialog-head' },
        h('h2', { id: titleId, className: 'atlas-dialog-title' },
          t('top.trashCount', { count: entries.length })),
        h(IconButton, {
          ref: closeRef,
          icon: Icon.Close,
          label: t('trash.close'),
          disabled: busy,
          onClick: onClose,
        })),
      h('p', { id: descriptionId, className: 'atlas-dialog-desc' }, t('trash.description')),
      entries.length === 0
        ? h('div', { className: 'atlas-trash-empty' },
          h('strong', null, t('trash.emptyTitle')),
          h('span', null, t('trash.emptyBody')))
        : h('div', { className: 'atlas-trash-list' }, entries.map(entry => h('div', {
          key: entry.id,
          className: 'atlas-trash-entry',
        },
        h('div', { className: 'atlas-trash-entry-main' },
          h('div', { className: 'atlas-trash-entry-title' }, entry.title || entry.sessionId),
          h('div', { className: 'atlas-trash-entry-meta' },
            h('code', { className: 'atlas-trash-entry-id', title: entry.sessionId }, entry.sessionId),
            h('span', { className: 'atlas-meta-sep', 'aria-hidden': 'true' }, '·'),
            h('span', null, t('trash.movedAt', {
              time: formatAbsolute(entry.movedAt, locale) || formatRelative(entry.movedAt, Date.now(), locale),
            })),
            h('span', { className: 'atlas-meta-sep', 'aria-hidden': 'true' }, '·'),
            h('span', null, entry.workspaceTitle
              ? t('trash.workspace', { workspace: entry.workspaceTitle })
              : t('trash.unfiled')))),
        h('div', { className: 'atlas-trash-entry-actions' },
          h(Button, {
            variant: 'secondary',
            size: 'sm',
            icon: Icon.Restore,
            'aria-label': t('trash.restoreOne', { title: entry.title || entry.sessionId }),
            disabled: busy,
            busy: busy === entry.id,
            onClick: () => onRestore(entry),
          }, t('trash.restore')),
          h(Button, {
            variant: 'ghost',
            size: 'sm',
            icon: Icon.Trash,
            'aria-label': t('trash.purgeOne', { title: entry.title || entry.sessionId }),
            disabled: busy,
            onClick: () => onPurge(entry),
          }, t('trash.purge')))))),
      h('div', { className: 'atlas-dialog-actions atlas-trash-foot' },
        busy ? h('span', { className: 'atlas-trash-busy', role: 'status' },
          h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' }),
          t('trash.working')) : null,
        entries.length > 0 ? h(Button, {
          variant: 'ghost',
          icon: Icon.Trash,
          className: 'atlas-trash-empty-btn',
          disabled: busy,
          onClick: onEmpty,
        }, t('trash.empty')) : null,
        h(Button, {
          variant: 'secondary',
          disabled: busy,
          onClick: onClose,
        }, t('trash.close')))));
    }

    function AuditDialog({ t, locale, entries, loading, total, error, onRefresh, onClose }) {
      const boxRef = useRef(null);
      const closeRef = useRef(null);
      const returnFocusRef = useRef(null);
      const titleId = useId();
      useFocusTrap(boxRef, true, onClose);
      useEffect(() => {
        returnFocusRef.current = document.activeElement;
        const target = closeRef.current;
        if (target && typeof target.focus === 'function') {
          try {
            target.focus({ preventScroll: true });
          } catch (_) {
            target.focus();
          }
        }
        return () => {
          const previous = returnFocusRef.current;
          if (previous && previous.isConnected && typeof previous.focus === 'function') {
            try {
              previous.focus({ preventScroll: true });
            } catch (_) {
              previous.focus();
            }
          }
        };
      }, []);
      const actionLabel = (action) => {
        const key = `audit.action.${action}`;
        const translated = t(key);
        return translated === key ? action : translated;
      };
      return h('div', {
        className: 'atlas-overlay',
        onPointerDown: (event) => {
          if (event.target === event.currentTarget) onClose();
        },
      },
      h('div', {
        className: 'atlas-dialog atlas-audit-dialog',
        role: 'dialog',
        'aria-modal': 'true',
        'aria-labelledby': titleId,
        'aria-busy': loading || undefined,
        ref: boxRef,
        tabIndex: -1,
      },
      h('div', { className: 'atlas-dialog-head' },
        h('h2', { id: titleId, className: 'atlas-dialog-title' }, t('audit.title')),
        h(IconButton, {
          ref: closeRef,
          icon: Icon.Close,
          label: t('audit.close'),
          onClick: onClose,
        })),
      h('p', { className: 'atlas-dialog-desc' }, t('audit.description')),
      h('div', { className: 'atlas-audit-body' },
        loading && entries.length === 0
          ? h('p', { className: 'atlas-audit-state' }, t('audit.loading'))
          : error
            ? h('p', { className: 'atlas-audit-state is-error', role: 'alert' }, error)
            : entries.length === 0
              ? h('p', { className: 'atlas-audit-state' }, t('audit.empty'))
              : entries.map(entry => {
                const action = actionLabel(entry.action);
                const outcome = t(`audit.outcome.${entry.outcome || 'success'}`);
                const sessionIds = Array.isArray(entry.sessionIds) ? entry.sessionIds : [];
                const entryIds = Array.isArray(entry.entryIds) ? entry.entryIds : [];
                const ids = sessionIds.length > 0 ? sessionIds : entryIds;
                return h('div', { key: entry.id || `${entry.time}-${entry.action}`, className: 'atlas-audit-entry' },
                  h('div', { className: 'atlas-audit-entry-head' },
                    h('strong', { className: 'atlas-audit-action' }, action),
                    h('span', { className: `atlas-audit-outcome is-${entry.outcome || 'success'}` }, outcome),
                    h('time', { className: 'atlas-audit-time' }, formatAbsolute(entry.time, locale))),
                  h('div', { className: 'atlas-audit-entry-meta' },
                    entry.workspaceTitle || entry.workspaceId
                      ? h('span', null, t('audit.workspace', { title: entry.workspaceTitle || entry.workspaceId }))
                      : Array.isArray(entry.workspaces) && entry.workspaces.length > 0
                        ? h('span', null, t('audit.workspaces', { count: entry.workspaces.length }))
                        : null,
                    sessionIds.length > 0
                      ? h('span', null, t('audit.sessions', { count: sessionIds.length }))
                      : entry.entryIds?.length > 0
                        ? h('span', null, t('audit.total', { count: entry.entryIds.length }))
                        : null),
                  ids.length > 0
                    ? h('div', { className: 'atlas-audit-entry-ids', title: ids.join('\n') },
                      t('audit.ids', { ids: `${ids.slice(0, 3).join(', ')}${ids.length > 3 ? '…' : ''}` }))
                    : null);
              })),
      h('div', { className: 'atlas-dialog-actions atlas-trash-foot' },
        total > entries.length
          ? h('span', { className: 'atlas-audit-total' }, t('audit.total', { count: total }))
          : null,
        h(Button, {
          variant: 'secondary',
          icon: Icon.History,
          disabled: loading,
          busy: loading,
          onClick: onRefresh,
        }, t('audit.refresh')),
        h(Button, {
          variant: 'secondary',
          onClick: onClose,
        }, t('audit.close')))));
    }

    function ExportDialog({ t, count, onExport, onCancel }) {
      const [format, setFormat] = useState('markdown');
      return h(AtlasDialog, {
        t,
        title: count === 1 ? t('export.titleOne') : t('export.title'),
        description: t('export.description'),
        confirmLabel: t('export.confirm'),
        workingLabel: t('export.working'),
        cancelLabel: t('dialog.cancel'),
        onConfirm: () => onExport(format),
        onCancel,
      },
      h('div', {
        className: 'atlas-export-formats',
        role: 'radiogroup',
        'aria-label': t('export.format'),
      }, EXPORT_FORMATS.map(option => h('label', {
        key: option.value,
        className: cx('atlas-export-option', format === option.value ? 'is-active' : ''),
      },
      h('input', {
        type: 'radio',
        name: 'atlas-export-format',
        value: option.value,
        checked: format === option.value,
        onChange: () => setFormat(option.value),
      }),
      h('span', { className: 'atlas-export-option-text' },
        h('strong', null, t(option.label)),
        h('span', null, t(option.hint)))))));
    }

    function SessionRow(props) {
      const {
        row, t, locale, now, showWorkspace, selected, checked, pending, disabled,
        onInspect, onOpen, onToggleCheck, onTogglePin, onToggleArchive,
      } = props;
      const status = statusOf(row);
      const absolute = formatAbsolute(row.s.updatedAt, locale);
      const relative = formatRelative(row.s.updatedAt, now, locale);
      const workspaceLabel = row.workspaceTitle || t('rail.unfiled');

      const meta = [];
      if (showWorkspace) {
        meta.push(h('span', { key: 'workspace', className: 'atlas-row-ws' },
          h('span', { className: cx('atlas-tone-dot', 'is-' + row.tone), 'aria-hidden': 'true' }),
          h('span', { className: 'atlas-row-ws-label' }, workspaceLabel)));
      }
      meta.push(h('span', { key: 'id', className: 'atlas-row-id' }, row.shortId));
      if (row.usage && row.usage.hasUsage) {
        const currency = usageCurrencyForLocale(locale);
        const costNanos = currency === 'CNY' ? row.usage.costCnyNanos : row.usage.costUsdNanos;
        const costText = row.usage.hasPriced ? formatUsageCost(costNanos, locale) : '';
        const costLabel = costText ? t('usage.cost', { amount: costText }) : '';
        const exactTokens = t('usage.tokens', {
          value: formatExactInteger(row.usage.totalTokens, locale),
        });
        const title = costLabel
          ? t('usage.tooltip', { tokens: exactTokens, cost: costLabel })
          : t('usage.tooltipNoCost', { tokens: exactTokens });
        meta.push(h('span', { key: 'usage', className: 'atlas-row-usage', title },
          h('span', { className: 'atlas-row-usage-tokens' },
            t('usage.tokens', { value: formatCompactTokens(row.usage.totalTokens, locale) })),
          costLabel
            ? h(Fragment, null,
              h('span', { className: 'atlas-row-usage-sep', 'aria-hidden': 'true' }, '·'),
              h('span', { className: 'atlas-row-usage-cost' }, costLabel))
            : null));
      }
      if (row.pending) {
        meta.push(h('span', { key: 'waiting', className: 'atlas-row-state is-waiting' }, t('list.waiting')));
      } else if (row.failed) {
        meta.push(h('span', { key: 'failed', className: 'atlas-row-state is-failed' }, t('list.failed')));
      }
      if (row.archived) {
        meta.push(h('span', { key: 'archived', className: 'atlas-row-state' }, t('status.archived')));
      }
      const metaNodes = [];
      meta.forEach((node, index) => {
        if (index > 0) {
          metaNodes.push(h('span', { key: 'sep-' + index, className: 'atlas-meta-sep', 'aria-hidden': 'true' }, '·'));
        }
        metaNodes.push(node);
      });

      const quickDisabled = pending || disabled;
      return h('div', {
        className: cx('atlas-row', selected ? 'is-selected' : '', row.archived ? 'is-archived' : ''),
        role: 'group',
        'aria-label': row.title,
      },
      h(Checkbox, {
        className: 'atlas-row-check',
        checked,
        disabled: quickDisabled,
        label: t('list.check', { title: row.title }),
        onChange: next => onToggleCheck(next),
      }),
      h('button', {
        type: 'button',
        className: 'atlas-row-main',
        'aria-current': selected ? 'true' : undefined,
        onClick: event => onInspect(event.currentTarget),
        onDoubleClick: () => {
          if (!row.archived && !pending && !disabled) onOpen();
        },
      },
      h('span', { className: 'atlas-row-titleline' },
        h(StatusDot, { state: status }),
        h('span', { className: 'atlas-row-title' }, row.title),
        isPendingRow(row)
          ? h('span', { className: 'atlas-row-pending', title: t('pending.badge') },
            h(Icon.Flag, { size: 10 }),
            h('span', null, t('pending.badge')))
          : null,
        row.tags && row.tags.length > 0
          ? h('span', { className: 'atlas-row-tags' },
            row.tags.slice(0, 2).map(tag => h('span', { key: tag, className: 'atlas-row-tag' }, tag)),
            row.tags.length > 2
              ? h('span', { className: 'atlas-row-tag is-more' }, `+${row.tags.length - 2}`)
              : null)
          : null,
        row.note && row.note.text
          ? h('span', {
            className: 'atlas-row-note',
            title: t('notes.rowHint', { text: row.note.text }),
            'aria-label': t('notes.rowHint', { text: row.note.text }),
            role: 'img',
          }, h(Icon.Note, { size: 12 }))
          : null,
        row.pinned ? h(Icon.Pin, { size: 12, className: 'atlas-row-pin' }) : null,
        row.migration ? h('span', { className: 'atlas-row-flag' }, t('tag.migration')) : null),
      h('span', { className: 'atlas-row-meta' }, metaNodes)),
      h('div', { className: 'atlas-row-side' },
        h('span', { className: 'atlas-row-time', title: absolute || undefined }, relative),
        h('span', { className: 'atlas-row-quick' },
          row.archived ? null : h(IconButton, {
            icon: Icon.Pin,
            label: row.pinned ? t('list.unpin') : t('list.pin'),
            className: cx('atlas-row-action', row.pinned ? 'is-on' : ''),
            disabled: quickDisabled,
            onClick: () => onTogglePin(),
          }),
          h(IconButton, {
            icon: row.archived ? Icon.Restore : Icon.Archive,
            label: row.archived ? t('list.restore') : t('list.archive'),
            className: 'atlas-row-action',
            disabled: quickDisabled,
            onClick: () => onToggleArchive(),
          }),
          h(IconButton, {
            icon: Icon.ArrowUpRight,
            label: t('list.open'),
            className: 'atlas-row-action',
            disabled: row.archived || quickDisabled,
            onClick: () => onOpen(),
          }))));
    }

    function ContentHitRow({ row, snippet, tokens, t, selected, onInspect }) {
      const parts = highlightParts(snippet, tokens);
      const workspaceLabel = row.workspaceTitle || t('rail.unfiled');
      return h('button', {
        type: 'button',
        className: cx('atlas-hit', selected ? 'is-selected' : ''),
        onClick: event => onInspect(event.currentTarget),
      },
      h('span', { className: 'atlas-hit-head' },
        h(StatusDot, { state: statusOf(row) }),
        h('span', { className: 'atlas-hit-title' }, row.title),
        h('span', { className: 'atlas-hit-where' }, workspaceLabel)),
      h('span', { className: 'atlas-hit-snippet' },
        parts.map((part, index) => (index % 2 === 1
          ? h('mark', { key: index, className: 'atlas-hit-mark' }, part)
          : h('span', { key: index }, part)))));
    }

    function ContentSection({ t, label, hits, pending, failed, tokens, inspectedId, onInspect }) {
      return h('section', { className: 'atlas-hits', 'aria-label': label },
        h('div', { className: 'atlas-hits-head' },
          h('h3', { className: 'atlas-hits-title' }, label),
          !pending && !failed
            ? h('span', { className: 'atlas-hits-count' }, t('search.hits', { count: hits.length }))
            : null),
        failed
          ? h('div', { className: 'atlas-hits-message is-error', role: 'status' }, t('search.unavailable'))
          : pending
            ? h('div', { className: 'atlas-hits-message', role: 'status' },
              h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' }),
              h('span', null, t('search.searching')))
            : hits.map(entry => h(ContentHitRow, {
              key: entry.row.id,
              row: entry.row,
              snippet: entry.snippet,
              tokens,
              t,
              selected: inspectedId === entry.row.id,
              onInspect,
            })));
    }

    function InspectorHeader({ t, showClose, closeRef, onClose }) {
      return h('div', { className: 'atlas-inspector-head' },
        h('span', { className: 'atlas-kicker' }, t('inspector.label')),
        showClose
          ? h(IconButton, {
            ref: closeRef,
            icon: Icon.Close,
            label: t('inspector.close'),
            className: 'atlas-close-detail',
            onClick: onClose,
          })
          : null);
    }

    function InfoRow({ label, children }) {
      return h('div', { className: 'atlas-info-row' },
        h('div', { className: 'atlas-info-label' }, label),
        h('div', { className: 'atlas-info-value' }, children));
    }

    function UsageSection({ usage, t, locale, loadState, customPrices }) {
      const currency = usageCurrencyForLocale(locale);
      const hasUsage = Boolean(usage && usage.hasUsage);
      const costNanos = usage
        ? (currency === 'CNY' ? usage.costCnyNanos : usage.costUsdNanos)
        : 0;
      const costText = usage && usage.hasPriced
        ? t('usage.cost', { amount: formatUsageCost(costNanos, locale) })
        : '';
      let costValue = null;
      if (hasUsage) {
        if (usage.hasProjection) {
          costValue = usage.hasPriced
            ? h('span', { className: 'atlas-usage-cost-value' }, costText)
            : h('span', { className: 'atlas-usage-cost-muted' }, t('usage.unpriced'));
        } else if (loadState === 'done' || loadState === 'error') {
          costValue = h('span', { className: 'atlas-usage-cost-muted' }, t('inspector.costUnavailable'));
        } else {
          costValue = h('span', { className: 'atlas-usage-cost-muted' }, t('inspector.costPending'));
        }
      }
      const bucketRows = [
        ['uncachedInputTokens', 'inspector.usageUncached'],
        ['cacheReadTokens', 'inspector.usageCacheRead'],
        ['cacheWriteTokens', 'inspector.usageCacheWrite'],
        ['outputTokens', 'inspector.usageOutput'],
      ];
      const models = usage && Array.isArray(usage.models) ? usage.models : [];

      return h('section', {
        className: 'atlas-inspector-section atlas-usage-section',
        'aria-label': t('inspector.usageSection'),
      },
      h('h3', { className: 'atlas-section-title' }, t('inspector.usageSection')),
      hasUsage
        ? h(Fragment, null,
          h('div', { className: 'atlas-usage-summary' },
            h('div', { className: 'atlas-usage-summary-block' },
              h('span', { className: 'atlas-usage-summary-label' }, t('inspector.usageTotal')),
              h('strong', { className: 'atlas-usage-total-value' },
                t('usage.tokens', { value: formatExactInteger(usage.totalTokens, locale) }))),
            h('div', { className: 'atlas-usage-summary-block atlas-usage-cost' },
              h('span', { className: 'atlas-usage-summary-label' }, t('inspector.cost')),
              costValue)),
          h('div', { className: 'atlas-usage-buckets' },
            bucketRows.map(([key, labelKey]) => h('div', { key, className: 'atlas-usage-bucket' },
              h('span', { className: 'atlas-usage-bucket-label' }, t(labelKey)),
              h('strong', { className: 'atlas-usage-bucket-value' },
                formatExactInteger(usage.buckets ? usage.buckets[key] : 0, locale))))),
          models.length > 0 ? h('div', { className: 'atlas-usage-models-wrap' },
            h('div', { className: 'atlas-usage-models-title' }, t('inspector.usageModels')),
            h('div', { className: 'atlas-usage-models' },
              models.map(model => {
                const modelCost = model.priced
                  ? t('usage.cost', {
                    amount: formatUsageCost(
                      currency === 'CNY' ? model.costCnyNanos : model.costUsdNanos,
                      locale,
                    ),
                  })
                  : t('usage.unpriced');
                return h('div', { key: model.key, className: 'atlas-usage-model' },
                  h('div', { className: 'atlas-usage-model-route' },
                    h('code', { className: 'atlas-code' }, model.model),
                    h('span', { className: 'atlas-usage-model-provider' }, model.provider)),
                  h('div', { className: 'atlas-usage-model-numbers' },
                    h('span', { className: 'atlas-usage-model-tokens' },
                      t('usage.tokens', { value: formatExactInteger(model.tokens, locale) })),
                    h('span', { className: 'atlas-usage-model-cost' }, modelCost)));
              }))) : null,
          usage.hasProjection && usage.hasPriced
            ? h('p', {
              className: 'atlas-usage-note',
            }, t(customPrices ? 'inspector.costCustom' : 'inspector.costNote'))
            : null,
          usage.hasProjection && usage.hasPriced && usage.hasThirdPartyPriced
            ? h('p', { className: 'atlas-usage-note' }, t('inspector.costThirdParty'))
            : null,
          usage.hasProjection && usage.hasPriced && usage.unpricedTokens > 0
            ? h('p', { className: 'atlas-usage-note' },
              t('inspector.costPartial', {
                tokens: formatCompactTokens(usage.unpricedTokens, locale),
              }))
            : null,
          usage.hasProjection && !usage.hasPriced
            ? h('p', { className: 'atlas-usage-note' }, t('inspector.costUnpriced'))
            : null)
        : h('p', { className: 'atlas-usage-note' }, t('inspector.usageEmpty')));
    }

    function SingleInspector(props) {
      const {
        row, t, locale, now, pending, systemBusy, showClose, closeRef, onClose,
        onOpen, onRename, onFork, onCopyId, onPin, onArchive, onRestore, onDelete,
        onTrash, onExport, onViewCollection, canViewCollection, usageLoad, customPrices,
        tags, onAddTag, onRemoveTag, note, onTogglePending, onSaveNote,
      } = props;
      const status = statusOf(row);
      const relative = formatRelative(row.s.updatedAt, now, locale);
      const absolute = formatAbsolute(row.s.updatedAt, locale);
      const workspaceLabel = row.workspaceTitle || t('rail.unfiled');
      const workspacePath = row.workspacePath || '';
      const workspaceTone = row.workspaceId ? row.tone : 'neutral';
      const busy = pending || systemBusy;

      return h(Fragment, null,
        h(InspectorHeader, { t, showClose, closeRef, onClose }),
        h('h2', { className: 'atlas-inspector-title' }, row.title),
        h('div', { className: 'atlas-tags' },
          h(StatusTag, { state: status, t }),
          row.pinned ? h(Tag, { icon: Icon.Pin, tone: 'accent' }, t('tag.pinned')) : null,
          isPendingRow(row) ? h(Tag, { icon: Icon.Flag, tone: 'warning' }, t('pending.badge')) : null,
          row.migration ? h(Tag, { tone: 'warning' }, t('tag.migration')) : null),
        row.archived
          ? h(Button, {
            variant: 'primary',
            icon: Icon.Restore,
            className: 'atlas-btn-block',
            onClick: onRestore,
            busy: pending,
            disabled: systemBusy,
          }, t('inspector.restore'))
          : h(Button, {
            variant: 'primary',
            icon: Icon.ArrowUpRight,
            className: 'atlas-btn-block',
            onClick: onOpen,
            disabled: systemBusy,
          }, t('inspector.open')),
        row.archived ? h('p', { className: 'atlas-inspector-note' }, t('inspector.archivedNote')) : null,
        h('div', { className: 'atlas-action-grid' },
          h(Button, {
            variant: 'secondary', icon: Icon.Pencil, onClick: onRename, disabled: busy,
          }, t('inspector.rename')),
          h(Button, {
            variant: 'secondary', icon: Icon.Fork, onClick: onFork, disabled: busy,
          }, t('inspector.fork')),
          h(Button, {
            variant: 'secondary', icon: Icon.Copy, onClick: onCopyId,
          }, t('inspector.copyId')),
          h(Button, {
            variant: 'secondary', icon: Icon.Download, onClick: onExport, disabled: systemBusy,
          }, t('actions.export')),
          row.archived ? null : h(Button, {
            variant: 'secondary', icon: Icon.Pin, onClick: onPin, disabled: busy,
          }, row.pinned ? t('inspector.unpin') : t('inspector.pin'))),
        row.archived ? null : h('button', {
          type: 'button',
          className: 'atlas-quiet',
          disabled: busy,
          onClick: onArchive,
        }, h(Icon.Archive, { size: 15 }), h('span', null, t('inspector.archive'))),
        h('div', { className: 'atlas-quiet-sep', 'aria-hidden': 'true' }),
        h('button', {
          type: 'button',
          className: 'atlas-quiet',
          disabled: busy,
          onClick: onTrash,
        }, h(Icon.Trash, { size: 15 }), h('span', null, t('trash.move'))),
        h('button', {
          type: 'button',
          className: 'atlas-quiet-danger',
          disabled: busy,
          onClick: onDelete,
        }, h(Icon.Trash, { size: 15 }), h('span', null, t('inspector.delete'))),
        h(TagEditor, {
          t,
          tags: tags || [],
          onAdd: onAddTag,
          onRemove: onRemoveTag,
          disabled: busy,
        }),
        h('section', {
          className: 'atlas-inspector-section atlas-followup-section',
          'aria-label': t('pending.section'),
        },
        h('h3', { className: 'atlas-section-title' }, t('pending.section')),
        row.markedPending && row.pendingMarkedAt > 0
          ? h('p', { className: 'atlas-followup-marked' },
            h(Icon.Flag, { size: 12 }),
            h('span', null, t('pending.markedAt', {
              time: formatRelative(row.pendingMarkedAt, now, locale),
            })))
          : null,
        h(Button, {
          variant: 'secondary',
          size: 'sm',
          icon: Icon.Flag,
          className: cx('atlas-followup-toggle', row.markedPending ? 'is-active' : ''),
          disabled: busy || row.archived,
          onClick: onTogglePending,
        }, row.markedPending ? t('pending.markDone') : t('pending.mark')),
        row.archived
          ? h('p', { className: 'atlas-followup-hint' }, t('pending.archivedHint'))
          : null),
        h(NoteEditor, {
          key: row.id + ':note',
          t,
          locale,
          now,
          note: note || null,
          onSave: onSaveNote,
          disabled: busy,
        }),
        h('section', { className: 'atlas-inspector-section' },
          h('h3', { className: 'atlas-section-title' }, t('inspector.workspaceSection')),
          h('div', { className: 'atlas-inspector-workspace' },
            h('span', {
              className: cx('atlas-mono-tile', 'atlas-tone-' + workspaceTone),
              'aria-hidden': 'true',
            }, row.workspaceId ? initialOf(workspaceLabel, locale) : h(Icon.Inbox, { size: 16 })),
            h('div', { className: 'atlas-inspector-workspace-text' },
              h('div', { className: 'atlas-inspector-workspace-name' }, workspaceLabel),
              workspacePath ? h('div', { className: 'atlas-path', title: workspacePath }, workspacePath) : null)),
          row.workspaceId && canViewCollection
            ? h('button', {
              type: 'button',
              className: 'atlas-link-btn',
              onClick: onViewCollection,
            }, h(Icon.Folder, { size: 13 }), h('span', null, t('inspector.viewWorkspace')))
            : null),
        h('section', { className: 'atlas-inspector-section' },
          h('h3', { className: 'atlas-section-title' }, t('inspector.detailsSection')),
          h('div', { className: 'atlas-info' },
            h(InfoRow, { label: t('inspector.status') }, h(StatusTag, { state: status, t })),
            h(InfoRow, { label: t('inspector.lastActivity') },
              h('span', { className: 'atlas-info-strong' }, relative),
              absolute ? h('span', { className: 'atlas-info-sub' }, absolute) : null),
            row.preset
              ? h(InfoRow, { label: t('inspector.agentPreset') }, h('code', { className: 'atlas-code' }, row.preset))
              : null,
            h(InfoRow, { label: t('inspector.sessionId') }, h('code', { className: 'atlas-code atlas-code-wrap' }, row.id)))),
        h(UsageSection, {
          usage: row.usage,
          t,
          locale,
          loadState: usageLoad,
          customPrices,
        }));
    }

    function BulkInspector(props) {
      const {
        rows, t, progress, busy, systemBusy, showClose, closeRef, onClose,
        onPin, onUnpin, onArchive, onRestore, onDelete, onClear, onTrash, onExport,
        onTagAdd, onTagRemove,
      } = props;
      const count = rows.length;
      const active = rows.filter(row => !row.archived).length;
      const archived = count - active;
      const pinned = rows.filter(row => row.pinned).length;
      const pinCount = rows.filter(row => !row.archived && !row.pinned).length;
      const unpinCount = rows.filter(row => row.pinned).length;
      const archiveCount = active;
      const restoreCount = archived;
      const locked = busy || systemBusy;
      const preview = rows.slice(0, 5);
      const more = count - preview.length;
      const percent = progress && progress.total > 0
        ? Math.max(0, Math.min(100, Math.round((progress.done / progress.total) * 100)))
        : 0;

      return h(Fragment, null,
        h(InspectorHeader, { t, showClose, closeRef, onClose }),
        h('h2', { className: 'atlas-inspector-title' }, t('bulk.title', { count })),
        h('p', { className: 'atlas-inspector-note' }, t('bulk.body')),
        h('div', { className: 'atlas-bulk-summary' }, t('bulk.summary', { active, archived, pinned })),
        h('ul', { className: 'atlas-bulk-list' },
          preview.map(row => h('li', { key: row.id },
            h(StatusDot, { state: statusOf(row) }),
            h('span', { className: 'atlas-bulk-list-title' }, row.title))),
          more > 0 ? h('li', { className: 'atlas-bulk-more' }, t('bulk.listMore', { count: more })) : null),
        h('div', { className: 'atlas-action-grid' },
          h(Button, {
            variant: 'secondary', icon: Icon.Pin, onClick: onPin, disabled: locked || pinCount === 0,
          }, t('bulk.pin', { count: pinCount })),
          h(Button, {
            variant: 'secondary', icon: Icon.Pin, onClick: onUnpin, disabled: locked || unpinCount === 0,
          }, t('bulk.unpin', { count: unpinCount })),
          h(Button, {
            variant: archiveCount > 0 ? 'primary' : 'secondary',
            icon: Icon.Archive,
            onClick: onArchive,
            disabled: locked || archiveCount === 0,
          }, t('bulk.archive', { count: archiveCount })),
          h(Button, {
            variant: archiveCount === 0 && restoreCount > 0 ? 'primary' : 'secondary',
            icon: Icon.Restore,
            onClick: onRestore,
            disabled: locked || restoreCount === 0,
          }, t('bulk.restore', { count: restoreCount }))),
        h('div', { className: 'atlas-bulk-extra-actions' },
          h(Button, {
            variant: 'secondary',
            icon: Icon.Download,
            onClick: onExport,
            disabled: locked,
          }, t('actions.export')),
          h(Button, {
            variant: 'secondary',
            icon: Icon.Trash,
            onClick: onTrash,
            disabled: locked,
          }, t('trash.moveBulk', { count }))),
        progress ? h('div', {
          className: 'atlas-progress',
          role: 'progressbar',
          'aria-valuemin': 0,
          'aria-valuemax': progress.total,
          'aria-valuenow': progress.done,
          'aria-label': progress.label,
        },
        h('div', { className: 'atlas-progress-head' },
          h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' }),
          h('span', { className: 'atlas-progress-label' }, progress.label),
          h('span', { className: 'atlas-progress-fraction' }, progress.done + ' / ' + progress.total)),
        h('div', { className: 'atlas-progress-track' },
          h('div', { className: 'atlas-progress-fill', style: { width: percent + '%' } }))) : null,
        h(TagBulkEditor, {
          t,
          count,
          onAdd: onTagAdd,
          onRemove: onTagRemove,
          disabled: locked,
        }),
        h('button', {
          type: 'button',
          className: 'atlas-quiet-danger',
          disabled: locked,
          onClick: onDelete,
        }, h(Icon.Trash, { size: 15 }), h('span', null, t('bulk.delete', { count }))),
        h(Button, {
          variant: 'ghost',
          className: 'atlas-bulk-clear',
          onClick: onClear,
          disabled: locked,
        }, t('bulk.clear')));
    }

    function InspectorEmpty({ t, showClose, closeRef, onClose }) {
      return h(Fragment, null,
        h(InspectorHeader, { t, showClose, closeRef, onClose }),
        h('div', { className: 'atlas-empty atlas-empty-inspector' },
          h('div', { className: 'atlas-empty-icon', 'aria-hidden': 'true' }, h(Icon.Inbox, { size: 24 })),
          h('h2', { className: 'atlas-empty-title' }, t('inspector.noSelectionTitle')),
          h('p', { className: 'atlas-empty-body' }, t('inspector.noSelectionBody'))));
    }

    const EMPTY_WORKSPACES = {
      items: [], archivedSessionIds: [], pinnedSessionIds: [],
      state: 'loading', phase: 'pending', error: null,
    };
    const EMPTY_SESSIONS = { ids: [], byId: {}, phase: 'pending', projectionsBySession: {} };
    const EMPTY_STATUS = new Map();

    function AtlasPanel(props) {
      const { t, useSessions, useWorkspaces, useSessionStatus } = props;
      const actions = props;
      const sessionsSnapshot = useSessions(IDENTITY);
      const workspacesSnapshot = useWorkspaces(IDENTITY);
      const statusSnapshot = useSessionStatus(IDENTITY);
      const sessionState = sessionsSnapshot || EMPTY_SESSIONS;
      const wsState = workspacesSnapshot || EMPTY_WORKSPACES;
      const statusMap = statusSnapshot || EMPTY_STATUS;

      const locale = actions.getLocale();
      const searchSessions = actions.searchSessions;
      const loadSessionUsage = actions.loadSessionUsage;
      const loadPrices = actions.loadPrices;
      const storePrices = actions.savePrices;
      const loadData = actions.loadData;
      const now = useNow(60000);
      const rootRef = useRef(null);
      const listRef = useRef(null);
      const searchRef = useRef(null);
      const searchWrapRef = useRef(null);
      const quickFocusGuardRef = useRef(false);
      const inspectorRef = useRef(null);
      const closeButtonRef = useRef(null);
      const drawerTriggerRef = useRef(null);
      const scopeHeadingRef = useRef(null);
      const pendingFocusRef = useRef(null);
      const toastSeq = useRef(0);
      const usageMountedRef = useRef(true);
      const usageQueueRef = useRef([]);
      const usageAttemptedRef = useRef(new Set());
      const usageRunningRef = useRef(false);
      const scopeTitleId = useId();

      const [narrow, setNarrow] = useState(false);
      const [scope, setScope] = useState('all');
      const [filter, setFilter] = useState('all');
      const [sort, setSort] = useState('recent');
      const [query, setQuery] = useState('');
      const [quickOpen, setQuickOpen] = useState(false);
      const [quickActive, setQuickActive] = useState(0);
      const [recentSearches, setRecentSearches] = useState(() => []);
      const [checked, setChecked] = useState(() => new Set());
      const [inspectedId, setInspectedId] = useState(null);
      const [detailOpen, setDetailOpen] = useState(false);
      const [listLimit, setListLimit] = useState(LIST_BATCH);
      const [dialog, setDialog] = useState(null);
      const [toast, setToast] = useState(null);
      const [pendingIds, setPendingIds] = useState(() => new Set());
      const [bulkBusy, setBulkBusy] = useState(false);
      const [bulkProgress, setBulkProgress] = useState(null);
      const [scopeBusy, setScopeBusy] = useState(null);
      const [addingWorkspace, setAddingWorkspace] = useState(false);
      const [contentSearch, setContentSearch] = useState({ query: '', status: 'idle', items: [] });
      const [usageLoads, setUsageLoads] = useState(() => ({}));
      const [usageFallback, setUsageFallback] = useState(() => ({}));
      const [pricing, setPricing] = useState(() => createDefaultPriceConfig());
      const [pricingReady, setPricingReady] = useState(false);
      const [tagsBySession, setTagsBySession] = useState(() => ({}));
      const [notesBySession, setNotesBySession] = useState(() => ({}));
      const [pendingBySession, setPendingBySession] = useState(() => ({}));
      const [views, setViews] = useState(() => []);
      const [selectedViewId, setSelectedViewId] = useState('');
      const [trashEntries, setTrashEntries] = useState(() => []);
      const [dataReady, setDataReady] = useState(false);
      const [dataError, setDataError] = useState(null);
      const [advanced, setAdvanced] = useState(() => emptyAdvancedFilters());
      const [advancedOpen, setAdvancedOpen] = useState(false);
      const [trashBusy, setTrashBusy] = useState(null);
      const [auditEntries, setAuditEntries] = useState(() => []);
      const [auditLoading, setAuditLoading] = useState(false);
      const [auditTotal, setAuditTotal] = useState(0);
      const [auditError, setAuditError] = useState(null);

      const loading = sessionState.phase !== 'ready' || wsState.phase !== 'ready';
      const workspaceItems = Array.isArray(wsState.items) ? wsState.items : EMPTY_WORKSPACES.items;
      const pricingTable = useMemo(
        () => (isDefaultPriceConfig(pricing) ? DEFAULT_USAGE_PRICING : buildUsagePricing(pricing)),
        [pricing],
      );
      const customPrices = useMemo(() => !isDefaultPriceConfig(pricing), [pricing]);

      const workspaceById = useMemo(() => {
        const map = new Map();
        for (const workspace of workspaceItems) map.set(workspace.workspaceId, workspace);
        return map;
      }, [workspaceItems]);

      const membership = useMemo(() => {
        const map = new Map();
        for (const workspace of workspaceItems) {
          for (const sessionId of workspace.sessionIds || []) {
            if (!map.has(sessionId)) map.set(sessionId, workspace.workspaceId);
          }
        }
        return map;
      }, [workspaceItems]);

      const rows = useMemo(() => {
        const pinnedIds = new Set(wsState.pinnedSessionIds || []);
        const archivedIds = new Set(wsState.archivedSessionIds || []);
        const output = [];
        for (const id of sessionState.ids || []) {
          const summary = sessionState.byId ? sessionState.byId[id] : undefined;
          if (!summary || summary.blank) continue;
          if (summary.origin === 'subagent' || summary.origin === 'side') continue;
          const workspaceId = membership.has(id) ? membership.get(id) : null;
          const workspace = workspaceId ? workspaceById.get(workspaceId) || null : null;
          const live = statusMap.get(id);
          const running = live && typeof live.running === 'boolean' ? live.running : Boolean(summary.running);
          const presetRaw = summary.projectionValues ? summary.projectionValues.agentPreset : null;
          const tokenUsage = summary.projectionValues ? summary.projectionValues.tokenUsage : undefined;
          const summaryAtlasUsage = summary.projectionValues ? summary.projectionValues.atlasUsage : undefined;
          const atlasUsage = summaryAtlasUsage !== undefined ? summaryAtlasUsage : usageFallback[id];
          const usage = deriveUsageView(tokenUsage, atlasUsage, pricingTable);
          output.push({
            id,
            s: summary,
            title: summary.displayTitle || summary.title || id,
            workspaceId,
            workspace,
            workspaceTitle: workspace ? workspace.title : null,
            workspacePath: workspace ? workspace.path : (summary.cwd || ''),
            tone: workspace ? toneForWorkspace(workspace.workspaceId) : 'neutral',
            archived: archivedIds.has(id),
            pinned: pinnedIds.has(id),
            running,
            pending: Boolean(live && live.pendingInteraction),
            failed: Boolean(live && live.completionFailed),
            unread: Boolean(live && live.completionUnread),
            preset: typeof presetRaw === 'string' ? presetRaw : null,
            usage,
            tags: tagsBySession[id] || [],
            note: notesBySession[id] || null,
            markedPending: Boolean(pendingBySession[id]),
            pendingMarkedAt: pendingBySession[id] ? Number(pendingBySession[id].markedAt) || 0 : 0,
            shortId: shortSessionId(id),
            migration: summary.formatStatus === 'migration-required',
          });
        }
        return output;
      }, [
        sessionState, statusMap, membership, workspaceById, usageFallback,
        wsState.pinnedSessionIds, wsState.archivedSessionIds, pricingTable,
        tagsBySession, notesBySession, pendingBySession,
      ]);

      const rowsById = useMemo(() => {
        const map = new Map();
        for (const row of rows) map.set(row.id, row);
        return map;
      }, [rows]);

      const grouped = useMemo(() => {
        const map = new Map();
        for (const row of rows) {
          const key = row.workspaceId;
          if (!map.has(key)) map.set(key, []);
          map.get(key).push(row);
        }
        return map;
      }, [rows]);
      const unfiledRows = grouped.get(null) || [];

      const requestedScope = scope;
      const selectedWorkspace = requestedScope !== 'all' && requestedScope !== 'unfiled'
        ? (workspaceById.get(requestedScope) || null)
        : null;
      const normalizedScope = requestedScope !== 'all' && requestedScope !== 'unfiled' && !selectedWorkspace
        ? 'all'
        : requestedScope;

      const scopeRows = useMemo(() => {
        if (normalizedScope === 'all') return rows;
        if (normalizedScope === 'unfiled') return grouped.get(null) || [];
        return grouped.get(normalizedScope) || [];
      }, [normalizedScope, rows, grouped]);

      const parsedQuery = useMemo(() => parseQuickSearch(query), [query]);
      const rawTokens = parsedQuery.free;
      const advancedRows = useMemo(
        () => scopeRows.filter(row => matchesAdvancedFilters(row, advanced, now)),
        [scopeRows, advanced, now],
      );

      const queryRows = useMemo(() => (
        !parsedQuery.active
          ? advancedRows
          : advancedRows.filter(row => rowMatchesParsedQuery(row, parsedQuery, workspaceById))
      ), [advancedRows, parsedQuery, workspaceById]);

      const scopeFilteredRows = useMemo(
        () => advancedRows.filter(row => matchesFilter(row, filter)),
        [advancedRows, filter],
      );
      const scopeFilteredIds = useMemo(
        () => new Set(scopeFilteredRows.map(row => row.id)),
        [scopeFilteredRows],
      );

      const chipCounts = useMemo(() => {
        const counts = {
          all: queryRows.length, active: 0, pending: 0, pinned: 0, running: 0, archived: 0,
        };
        for (const row of queryRows) {
          if (!row.archived) counts.active += 1;
          if (isPendingRow(row)) counts.pending += 1;
          if (row.pinned && !row.archived) counts.pinned += 1;
          if (row.running && !row.archived) counts.running += 1;
          if (row.archived) counts.archived += 1;
        }
        return counts;
      }, [queryRows]);

      const filteredRows = useMemo(
        () => queryRows.filter(row => matchesFilter(row, filter)),
        [queryRows, filter],
      );
      const collator = useMemo(() => makeCollator(locale), [locale]);
      const sortedRows = useMemo(
        () => sortSessionRows(filteredRows, sort, collator, locale),
        [filteredRows, sort, collator, locale],
      );

      const visibleRows = sortedRows;
      const visibleIds = useMemo(() => new Set(visibleRows.map(row => row.id)), [visibleRows]);
      const pendingCount = useMemo(
        () => rows.reduce((count, row) => count + (isPendingRow(row) ? 1 : 0), 0),
        [rows],
      );
      const limitedRows = visibleRows.slice(0, listLimit);
      const checkedRows = useMemo(
        () => visibleRows.filter(row => checked.has(row.id)),
        [visibleRows, checked],
      );
      const activeCheckedCount = checkedRows.reduce((count, row) => count + (row.archived ? 0 : 1), 0);
      const candidate = inspectedId != null ? (rowsById.get(inspectedId) || null) : null;
      const inspectedRow = candidate && visibleIds.has(candidate.id) ? candidate : (visibleRows[0] || null);
      const activeView = views.find(view => view.id === selectedViewId) || null;
      const tagOptions = useMemo(() => {
        const byLower = new Map();
        for (const row of rows) {
          for (const tag of row.tags || []) {
            if (!byLower.has(tag.toLowerCase())) byLower.set(tag.toLowerCase(), tag);
          }
        }
        for (const tag of advanced.tags) {
          if (!byLower.has(tag.toLowerCase())) byLower.set(tag.toLowerCase(), tag);
        }
        return [...byLower.values()].sort((left, right) => collator.compare(left, right));
      }, [rows, advanced.tags, collator]);
      const quickTagOptions = useMemo(() => {
        const counts = new Map();
        for (const row of rows) {
          for (const tag of row.tags || []) {
            const lower = String(tag).toLowerCase();
            const existing = counts.get(lower);
            if (existing) existing.count += 1;
            else counts.set(lower, { name: tag, count: 1 });
          }
        }
        return [...counts.values()]
          .sort((left, right) => (
            right.count - left.count
            || collator.compare(left.name, right.name)
            || (left.name < right.name ? -1 : left.name > right.name ? 1 : 0)
          ))
          .slice(0, 4)
          .map(entry => entry.name);
      }, [rows, collator]);
      const modelOptions = useMemo(() => {
        const names = new Set();
        for (const row of rows) {
          for (const model of row.usage && Array.isArray(row.usage.models) ? row.usage.models : []) {
            if (model && typeof model.model === 'string' && model.model) names.add(model.model);
          }
        }
        if (advanced.model) names.add(advanced.model);
        return [...names].sort((left, right) => collator.compare(left, right));
      }, [rows, advanced.model, collator]);
      const presetOptions = useMemo(() => {
        const names = new Set();
        for (const row of rows) if (row.preset) names.add(row.preset);
        if (advanced.preset) names.add(advanced.preset);
        return [...names].sort((left, right) => collator.compare(left, right));
      }, [rows, advanced.preset, collator]);
      const advancedCount = countAdvancedFilters(advanced);
      const filtersActive = parsedQuery.active || filter !== 'all' || advancedCount > 0;
      const minTokensNumber = String(advanced.minTokens).trim() === ''
        ? null
        : Number(advanced.minTokens);
      const maxTokensNumber = String(advanced.maxTokens).trim() === ''
        ? null
        : Number(advanced.maxTokens);
      const invalidTokenRange = minTokensNumber !== null && maxTokensNumber !== null
        && Number.isFinite(minTokensNumber) && Number.isFinite(maxTokensNumber)
        && minTokensNumber > maxTokensNumber;

      const searchText = parsedQuery.serverQuery;
      const contentPending = searchText.length >= 2
        && (contentSearch.query !== searchText || contentSearch.status === 'loading');
      const contentDone = searchText.length >= 2
        && contentSearch.query === searchText && contentSearch.status === 'done';
      const contentFailed = searchText.length >= 2
        && contentSearch.query === searchText && contentSearch.status === 'error';
      const contentHits = useMemo(() => {
        if (!contentDone) return [];
        const seen = new Set();
        const output = [];
        const operatorQuery = { ...parsedQuery, free: [] };
        for (const hit of contentSearch.items) {
          if (!hit || typeof hit.sessionId !== 'string' || seen.has(hit.sessionId)) continue;
          if (!scopeFilteredIds.has(hit.sessionId) || visibleIds.has(hit.sessionId)) continue;
          const row = rowsById.get(hit.sessionId);
          if (!row || !rowMatchesParsedQuery(row, operatorQuery, workspaceById)) continue;
          seen.add(hit.sessionId);
          output.push({ row, snippet: typeof hit.snippet === 'string' ? hit.snippet : '' });
        }
        return output;
      }, [contentDone, contentSearch.items, scopeFilteredIds, visibleIds, rowsById, parsedQuery, workspaceById]);

      const metrics = useMemo(() => {
        let running = 0;
        let pinned = 0;
        let archived = 0;
        for (const row of scopeRows) {
          if (row.running && !row.archived) running += 1;
          if (row.pinned && !row.archived) pinned += 1;
          if (row.archived) archived += 1;
        }
        return { total: scopeRows.length, running, pinned, archived };
      }, [scopeRows]);

      const resultUsage = useMemo(
        () => summarizeScopeUsage(visibleRows, locale),
        [visibleRows, locale],
      );

      const workspaceRows = selectedWorkspace ? (grouped.get(selectedWorkspace.workspaceId) || []) : [];
      const workspaceHasActiveSessions = workspaceRows.some(row => !row.archived);
      const operationLocked = bulkBusy || scopeBusy !== null;
      const canCreateSession = !loading && normalizedScope !== 'unfiled'
        && (normalizedScope !== 'all' || workspaceItems.length > 0);
      const showNewSessionButton = normalizedScope !== 'unfiled'
        && (loading || normalizedScope !== 'all' || workspaceItems.length > 0);
      const allVisibleSelected = visibleRows.length > 0 && checkedRows.length === visibleRows.length;
      const someSelected = checkedRows.length > 0;
      const bulkMode = checkedRows.length > 0;
      const showSearchEmpty = parsedQuery.active && visibleRows.length === 0
        && contentHits.length === 0 && !contentPending && !contentFailed;
      const showScopeEmpty = !parsedQuery.active && scopeRows.length === 0;
      const showFilterEmpty = !parsedQuery.active && scopeRows.length > 0 && visibleRows.length === 0;
      const showEmpty = !loading && (showSearchEmpty || showScopeEmpty || showFilterEmpty);
      const showContentSection = searchText.length >= 2
        && (contentPending || contentFailed || contentHits.length > 0);
      const contentLabelKey = visibleRows.length > 0 ? 'search.also' : 'search.found';
      const quickResults = parsedQuery.active ? visibleRows.slice(0, 5) : [];
      const safeQuickActive = quickResults.length > 0
        ? Math.min(Math.max(quickActive, 0), quickResults.length - 1)
        : 0;
      const quickVisible = quickOpen && !operationLocked && dialog === null;

      // ------------------------------------------------------ usage projection

      useEffect(() => {
        usageMountedRef.current = true;
        return () => {
          usageMountedRef.current = false;
          usageQueueRef.current.length = 0;
        };
      }, []);

      // Price overrides are optional. The built-in prices stay usable until
      // the Host answers, and a missing or malformed file falls back to them.
      useEffect(() => {
        if (typeof loadPrices !== 'function') {
          setPricingReady(true);
          return undefined;
        }
        let cancelled = false;
        loadPrices().then(config => {
          if (cancelled || !config) return;
          const normalized = normalizeClientPriceConfig(config);
          if (normalized) setPricing(normalized);
        }).catch(() => {
          // The panel keeps the official prices when the route is unavailable.
        }).then(() => {
          if (!cancelled) setPricingReady(true);
        });
        return () => { cancelled = true; };
      }, [loadPrices]);

      // Tags, notes, pending marks, saved views, and the recycle bin live in
      // the Host-owned state store. A missing route only disables these
      // extras; the session list itself stays usable.
      useEffect(() => {
        if (typeof loadData !== 'function') {
          setDataReady(true);
          return undefined;
        }
        let cancelled = false;
        loadData().then((value) => {
          if (cancelled) return;
          applyDataState(value && value.state);
          setDataError(null);
        }).catch((failure) => {
          if (cancelled) return;
          setDataError(describeError(failure, t));
        }).then(() => {
          if (!cancelled) setDataReady(true);
        });
        return () => { cancelled = true; };
      }, [loadData]);

      useEffect(() => {
        const stored = loadRecentSearches();
        if (stored.length > 0) setRecentSearches(stored);
      }, []);

      // Sessions whose usage was cached before the usage projection was
      // registered have tokenUsage but no atlasUsage in their list summary. The
      // Session manager may already consider their projection baseline loaded,
      // so read just this projection through the authenticated usage route
      // and keep the result as a local fallback. Scope rows are read in small
      // batches so scope totals and cost sorting cover more than the first page;
      // the conversation itself is never opened.
      useEffect(() => {
        const queued = [];
        const displayed = scopeRows;
        for (const row of displayed) {
          if (!row.usage || !row.usage.hasUsage || row.usage.hasProjection) continue;
          if (usageAttemptedRef.current.has(row.id)) continue;
          usageAttemptedRef.current.add(row.id);
          usageQueueRef.current.push(row.id);
          queued.push(row.id);
        }
        if (queued.length > 0) {
          setUsageLoads(previous => {
            let next = previous;
            for (const id of queued) {
              if (next[id] === 'loading') continue;
              if (next === previous) next = { ...previous };
              next[id] = 'loading';
            }
            return next;
          });
        }
        if (usageRunningRef.current || usageQueueRef.current.length === 0) return;
        usageRunningRef.current = true;
        void (async () => {
          try {
            while (usageQueueRef.current.length > 0) {
              const batch = usageQueueRef.current.splice(0, 20);
              let result = null;
              let failed = false;
              try {
                if (typeof loadSessionUsage !== 'function') throw new Error('usage loader unavailable');
                result = await loadSessionUsage(batch);
              } catch (_) {
                failed = true;
              }
              if (!usageMountedRef.current) continue;
              const fallbackUpdates = {};
              const loadUpdates = {};
              for (const id of batch) {
                const item = !failed && result && result.items ? result.items[id] : undefined;
                if (item && item.usage && typeof item.usage === 'object') {
                  fallbackUpdates[id] = item.usage;
                  loadUpdates[id] = 'done';
                } else {
                  loadUpdates[id] = failed || (item && item.error) ? 'error' : 'done';
                }
              }
              if (Object.keys(fallbackUpdates).length > 0) {
                setUsageFallback(previous => ({ ...previous, ...fallbackUpdates }));
              }
              setUsageLoads(previous => {
                let next = previous;
                for (const [id, outcome] of Object.entries(loadUpdates)) {
                  if (next[id] === outcome) continue;
                  if (next === previous) next = { ...previous };
                  next[id] = outcome;
                }
                return next;
              });
            }
          } finally {
            usageRunningRef.current = false;
          }
        })();
      }, [scopeRows, loadSessionUsage]);

      // ---------------------------------------------------------- viewport mode

      useEffect(() => {
        const node = rootRef.current;
        if (!node) return undefined;
        const measure = () => {
          const width = node.getBoundingClientRect().width;
          if (width <= 0) return;
          const next = width <= NARROW_QUERY;
          setNarrow(previous => (previous === next ? previous : next));
        };
        measure();
        let observer = null;
        if (typeof ResizeObserver === 'function') {
          observer = new ResizeObserver(measure);
          observer.observe(node);
        }
        window.addEventListener('resize', measure);
        return () => {
          if (observer) observer.disconnect();
          window.removeEventListener('resize', measure);
        };
      }, []);

      useEffect(() => {
        if (requestedScope === 'all' || requestedScope === 'unfiled') return;
        if (!workspaceById.has(requestedScope)) {
          setScope('all');
          setChecked(previous => (previous.size > 0 ? new Set() : previous));
        }
      }, [requestedScope, workspaceById]);

      useEffect(() => {
        if (visibleRows.length === 0) {
          if (inspectedId !== null) setInspectedId(null);
          return;
        }
        if (inspectedId != null && visibleIds.has(inspectedId)) return;
        setInspectedId(visibleRows[0].id);
      }, [visibleRows, visibleIds, inspectedId]);

      useEffect(() => {
        setChecked(previous => {
          if (previous.size === 0) return previous;
          const next = new Set();
          let changed = false;
          for (const id of previous) {
            if (visibleIds.has(id)) next.add(id);
            else changed = true;
          }
          return changed ? next : previous;
        });
      }, [visibleIds]);

      useEffect(() => {
        setListLimit(previous => (previous === LIST_BATCH ? previous : LIST_BATCH));
      }, [normalizedScope, filter, sort, query]);

      useEffect(() => {
        const node = listRef.current;
        if (node) node.scrollTop = 0;
      }, [normalizedScope, filter, sort]);

      useEffect(() => {
        if (!narrow && detailOpen) {
          setDetailOpen(false);
          drawerTriggerRef.current = null;
        }
      }, [narrow, detailOpen]);

      useEffect(() => {
        if (narrow && detailOpen && checkedRows.length === 0 && visibleRows.length === 0) {
          setDetailOpen(false);
          drawerTriggerRef.current = null;
        }
      }, [narrow, detailOpen, checkedRows.length, visibleRows.length]);

      useEffect(() => {
        const nextQuery = searchText;
        if (nextQuery.length < 2) {
          setContentSearch(previous => (
            previous.status === 'idle' && previous.items.length === 0 && previous.query === ''
              ? previous
              : { query: '', status: 'idle', items: [] }
          ));
          return undefined;
        }
        const controller = new AbortController();
        setContentSearch(previous => ({
          query: nextQuery,
          status: 'loading',
          items: previous.query === nextQuery ? previous.items : [],
        }));
        const timer = setTimeout(async () => {
          try {
            const result = await searchSessions(nextQuery, controller.signal);
            if (controller.signal.aborted) return;
            if (result && result.ok) {
              const items = result.value && Array.isArray(result.value.items) ? result.value.items : [];
              setContentSearch({ query: nextQuery, status: 'done', items });
            } else {
              setContentSearch({ query: nextQuery, status: 'error', items: [] });
            }
          } catch (_) {
            if (!controller.signal.aborted) {
              setContentSearch({ query: nextQuery, status: 'error', items: [] });
            }
          }
        }, 280);
        return () => {
          clearTimeout(timer);
          controller.abort();
        };
      }, [searchText, searchSessions]);

      useEffect(() => {
        if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
          return undefined;
        }
        function handleShortcut(event) {
          if (event.defaultPrevented || event.isComposing) return;
          if (dialog !== null) return;
          const target = event.target;
          const tagName = target && typeof target.tagName === 'string'
            ? target.tagName.toLowerCase()
            : '';
          const editable = tagName === 'input' || tagName === 'textarea'
            || tagName === 'select' || Boolean(target && target.isContentEditable);
          const key = typeof event.key === 'string' ? event.key.toLowerCase() : '';
          const isK = key === 'k' && (event.metaKey || event.ctrlKey) && !event.altKey;
          const isSlash = event.key === '/' && !event.metaKey && !event.ctrlKey && !event.altKey;
          if (!isK && !isSlash) return;
          if (isSlash && (editable || operationLocked)) return;
          if (isK && operationLocked) return;
          const active = typeof document !== 'undefined' ? document.activeElement : null;
          const root = rootRef.current;
          const inside = Boolean(root && active && root.contains(active));
          const passive = !active || active === document.body;
          if (!inside && !passive) return;
          if (isK && editable && target !== searchRef.current) return;
          event.preventDefault();
          const input = searchRef.current;
          if (!input) return;
          try {
            input.focus({ preventScroll: true });
            if (isK && typeof input.select === 'function') {
              input.select();
            } else if (typeof input.setSelectionRange === 'function') {
              const end = typeof input.value === 'string' ? input.value.length : 0;
              input.setSelectionRange(end, end);
            }
          } catch (_) {
            try { input.focus(); } catch (__) { /* no search input */ }
          }
          setQuickOpen(true);
          setQuickActive(0);
        }
        window.addEventListener('keydown', handleShortcut);
        return () => window.removeEventListener('keydown', handleShortcut);
      }, [dialog, operationLocked]);

      useEffect(() => {
        if (!toast) return undefined;
        const lifetime = toast.action ? 9000 : toast.tone === 'error' ? 8000 : 5000;
        const timer = setTimeout(() => {
          setToast(current => (current && current.id === toast.id ? null : current));
        }, lifetime);
        return () => clearTimeout(timer);
      }, [toast]);

      useEffect(() => {
        if (dialog !== null) setQuickOpen(false);
      }, [dialog]);

      useEffect(() => {
        if (dialog !== null || pendingFocusRef.current !== 'scope') return;
        pendingFocusRef.current = null;
        const target = scopeHeadingRef.current;
        if (!target || typeof target.focus !== 'function') return;
        try {
          target.focus({ preventScroll: true });
        } catch (_) {
          try { target.focus(); } catch (__) { /* no stable focus target */ }
        }
      }, [dialog]);

      useEffect(() => {
        if (!narrow || !detailOpen) return undefined;
        const closer = closeButtonRef.current;
        if (closer && typeof closer.focus === 'function') {
          try {
            closer.focus({ preventScroll: true });
          } catch (_) {
            closer.focus();
          }
        }
        return undefined;
      }, [narrow, detailOpen]);

      useFocusTrap(inspectorRef, narrow && detailOpen && !dialog, () => closeDetail(true));

      // --------------------------------------------------------------- feedback

      function notify(tone, title, detail, action) {
        toastSeq.current += 1;
        setToast({
          id: toastSeq.current,
          tone,
          title,
          detail: detail == null ? null : detail,
          action: action || null,
        });
      }

      async function persistPricing(config) {
        if (typeof storePrices !== 'function') throw localizedFailure(t('pricing.unavailable'));
        const saved = await storePrices(config);
        const normalized = normalizeClientPriceConfig(saved);
        if (!normalized) throw localizedFailure(t('pricing.unavailable'));
        setPricing(normalized);
        notify('success', t('toast.pricesSaved'));
        return normalized;
      }

      function applyDataState(value) {
        const next = clientStateFromHost(value);
        setTagsBySession(next.tags);
        setNotesBySession(next.notes);
        setPendingBySession(next.pending);
        setViews(next.views);
        setTrashEntries(next.trash);
      }

      async function refreshData() {
        if (typeof loadData !== 'function') return;
        try {
          const value = await loadData();
          applyDataState(value && value.state);
          setDataError(null);
        } catch (failure) {
          setDataError(describeError(failure, t));
        }
      }

      async function updateSessionTags(updates) {
        if (typeof actions.updateTags !== 'function') throw localizedFailure(t('error.dataUnavailable'));
        const value = await actions.updateTags(updates);
        if (value && value.state) applyDataState(value.state);
        return value;
      }

      async function updatePendingMarks(updates) {
        if (typeof actions.updatePending !== 'function') throw localizedFailure(t('error.dataUnavailable'));
        const value = await actions.updatePending(updates);
        if (value && value.state) applyDataState(value.state);
        return value;
      }

      async function runPendingUpdate(row, pending, successKey) {
        if (!row || pendingIds.has(row.id) || operationLocked) return;
        setPendingFlag(row.id, true);
        try {
          await updatePendingMarks([{ sessionId: row.id, pending }]);
          notify('success', t(successKey), row.title);
        } catch (failure) {
          notify('error', t('toast.actionFailed'), readableFailure(failure, t));
        } finally {
          setPendingFlag(row.id, false);
        }
      }

      async function toggleRowPending(row) {
        if (!row || row.archived) return;
        await runPendingUpdate(
          row,
          !row.markedPending,
          row.markedPending ? 'pending.unmarkedToast' : 'pending.markedToast',
        );
      }

      async function completePendingRow(row) {
        await runPendingUpdate(row, false, 'pending.completed');
      }

      async function saveNoteForRow(row, text) {
        if (!row) return;
        if (typeof actions.updateNote !== 'function') throw localizedFailure(t('error.dataUnavailable'));
        const clean = cleanNoteText(text);
        if (clean === null) throw localizedFailure(t('notes.invalid'));
        try {
          const value = await actions.updateNote(row.id, clean);
          if (value && value.state) applyDataState(value.state);
          notify('success', clean ? t('notes.saved') : t('notes.deleted'));
        } catch (failure) {
          if (failure && failure.atlasLocalized) throw failure;
          throw localizedFailure(describeError(failure, t));
        }
      }

      async function addTagsToSessions(sessionIds, raw) {
        const name = cleanTagName(raw);
        if (name === null) throw localizedFailure(t('tags.invalid'));
        const updates = [];
        for (const id of sessionIds) {
          const current = tagsBySession[id] || [];
          const result = addTagToList(current, name);
          if (result.error === 'limit') throw localizedFailure(t('tags.limit'));
          if (result.tags !== current) updates.push({ sessionId: id, tags: result.tags });
        }
        if (updates.length === 0) return;
        try {
          await updateSessionTags(updates);
        } catch (failure) {
          throw localizedFailure(describeError(failure, t));
        }
      }

      async function removeTagsFromSessions(sessionIds, raw) {
        const updates = [];
        for (const id of sessionIds) {
          const current = tagsBySession[id] || [];
          const next = removeTagFromList(current, raw);
          if (next.length !== current.length) updates.push({ sessionId: id, tags: next });
        }
        if (updates.length === 0) return;
        try {
          await updateSessionTags(updates);
        } catch (failure) {
          throw localizedFailure(describeError(failure, t));
        }
      }

      function applySavedView(viewId) {
        if (operationLocked) return;
        if (!viewId) {
          setSelectedViewId('');
          return;
        }
        const found = views.find(view => view.id === viewId);
        if (!found) {
          setSelectedViewId('');
          return;
        }
        const next = normalizeClientViewState(found.state);
        setSelectedViewId(found.id);
        setScope(next.scope);
        setFilter(next.filter);
        setSort(next.sort);
        setQuery(next.query);
        setAdvanced(next.advanced);
        setChecked(new Set());
        setListLimit(LIST_BATCH);
        setQuickOpen(false);
        setQuickActive(0);
      }

      async function saveViewWithName(name) {
        const trimmed = String(name == null ? '' : name).trim();
        if (!trimmed || trimmed.length > 60 || !TAG_PATTERN.test(trimmed)) {
          throw localizedFailure(t('views.nameInvalid'));
        }
        if (typeof actions.saveView !== 'function') throw localizedFailure(t('error.dataUnavailable'));
        try {
          const value = await actions.saveView({
            ...(activeView ? { id: activeView.id } : {}),
            name: trimmed,
            state: {
              scope: normalizedScope,
              filter,
              sort,
              query,
              advanced: advancedToViewState(advanced),
            },
          });
          if (value && value.state) {
            applyDataState(value.state);
            const saved = Array.isArray(value.state.views)
              ? value.state.views.find(view => view.name === trimmed)
              : null;
            if (saved) setSelectedViewId(saved.id);
          }
          notify('success', t('views.saved'));
        } catch (failure) {
          throw localizedFailure(describeError(failure, t));
        }
      }

      async function removeActiveView() {
        if (!activeView || operationLocked || typeof actions.deleteView !== 'function') return;
        try {
          const value = await actions.deleteView(activeView.id);
          if (value && value.state) applyDataState(value.state);
          setSelectedViewId('');
          notify('success', t('views.deleted'));
        } catch (failure) {
          notify('error', t('views.delete'), describeError(failure, t));
        }
      }

      function updateAdvanced(patch) {
        if (operationLocked) return;
        setAdvanced(previous => ({ ...previous, ...patch }));
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function toggleAdvancedTag(tag) {
        if (operationLocked) return;
        setAdvanced(previous => {
          const lower = tag.toLowerCase();
          const exists = previous.tags.some(value => value.toLowerCase() === lower);
          return {
            ...previous,
            tags: exists
              ? previous.tags.filter(value => value.toLowerCase() !== lower)
              : [...previous.tags, tag].slice(0, MAX_TAGS_PER_VIEW),
          };
        });
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function clearAdvanced() {
        if (operationLocked) return;
        setAdvanced(emptyAdvancedFilters());
      }

      async function moveRowsToTrash(rowsToMove) {
        if (operationLocked || !rowsToMove || rowsToMove.length === 0) return;
        if (typeof actions.moveToTrash !== 'function') {
          notify('error', t('toast.trashActionFailed'), t('error.dataUnavailable'));
          return;
        }
        const ids = rowsToMove.map(row => row.id);
        setScopeBusy(t('trash.working'));
        try {
          const value = await actions.moveToTrash(ids);
          if (value && value.state) applyDataState(value.state);
          const report = value && value.report ? value.report : {};
          const completed = Array.isArray(report.completed) ? report.completed : [];
          const entryIds = Array.isArray(report.entryIds) ? report.entryIds : [];
          const errors = Array.isArray(report.errors) ? report.errors : [];
          const auditWarning = Array.isArray(report.warnings)
            && report.warnings.some(warning => warning && warning.code === 'atlas/audit-failed');
          if (completed.length > 0) {
            const title = completed.length === 1
              ? t('toast.trashMoved')
              : t('toast.trashMovedMany', { count: completed.length });
            const action = entryIds.length > 0
              ? { label: t('toast.undo'), onClick: () => { void restoreTrashEntries(entryIds); } }
              : null;
            if (errors.length > 0) {
              notify('error', t('toast.trashActionFailed'), describeError({ code: errors[0].code }, t), action);
            } else {
              notify('success', title, auditWarning ? t('toast.auditUnavailable') : null, action);
            }
            setChecked(previous => {
              const next = new Set(previous);
              for (const id of completed) next.delete(id);
              return next;
            });
            if (inspectedId && completed.includes(inspectedId)) setInspectedId(null);
          } else {
            notify('error', t('toast.trashActionFailed'),
              errors.length ? describeError({ code: errors[0].code }, t) : t('error.generic'));
          }
        } catch (failure) {
          notify('error', t('toast.trashActionFailed'), describeError(failure, t));
        } finally {
          setScopeBusy(null);
        }
      }

      async function restoreTrashEntries(entryIds) {
        if (!Array.isArray(entryIds) || entryIds.length === 0) return;
        if (typeof actions.restoreTrash !== 'function') {
          notify('error', t('toast.trashActionFailed'), t('error.dataUnavailable'));
          return;
        }
        setTrashBusy(entryIds.length === 1 ? entryIds[0] : 'restore');
        try {
          const value = await actions.restoreTrash(entryIds);
          if (value && value.state) applyDataState(value.state);
          const report = value && value.report ? value.report : {};
          const restored = Array.isArray(report.restored) ? report.restored : [];
          const errors = Array.isArray(report.errors) ? report.errors : [];
          const warnings = Array.isArray(report.warnings) ? report.warnings : [];
          const auditWarning = warnings.some(warning => warning && warning.code === 'atlas/audit-failed');
          if (restored.length > 0) {
            if (errors.length > 0) {
              notify('error', t('toast.trashActionFailed'), describeError({ code: errors[0].code }, t));
            } else {
              notify('success',
                restored.length === 1
                  ? t('toast.trashRestored')
                  : t('toast.trashRestoredMany', { count: restored.length }),
                report.refreshRequired
                  ? t('toast.refreshRequired')
                  : (auditWarning
                    ? t('toast.auditUnavailable')
                    : (warnings.length ? warnings[0].message : null)));
            }
          } else {
            notify('error', t('toast.trashActionFailed'),
              errors.length ? describeError({ code: errors[0].code }, t) : t('error.generic'));
          }
        } catch (failure) {
          notify('error', t('toast.trashActionFailed'), describeError(failure, t));
        } finally {
          setTrashBusy(null);
        }
      }

      async function purgeTrashEntries(entryIds) {
        if (typeof actions.purgeTrash !== 'function') throw localizedFailure(t('error.dataUnavailable'));
        setTrashBusy(entryIds[0] || 'purge');
        try {
          const value = await actions.purgeTrash(entryIds);
          if (value && value.state) applyDataState(value.state);
          const report = value && value.report ? value.report : {};
          const errors = Array.isArray(report.errors) ? report.errors : [];
          if (errors.length > 0) throw localizedFailure(describeError({ code: errors[0].code }, t));
          const warnings = Array.isArray(report.warnings) ? report.warnings : [];
          notify('success', t('toast.trashPurged'),
            warnings.some(warning => warning && warning.code === 'atlas/audit-failed')
              ? t('toast.auditUnavailable') : null);
        } catch (failure) {
          if (failure && failure.atlasLocalized) throw failure;
          throw localizedFailure(describeError(failure, t));
        } finally {
          setTrashBusy(null);
        }
      }

      async function emptyTrashAll() {
        if (typeof actions.emptyTrash !== 'function') throw localizedFailure(t('error.dataUnavailable'));
        setTrashBusy('empty');
        try {
          const value = await actions.emptyTrash();
          if (value && value.state) applyDataState(value.state);
          const report = value && value.report ? value.report : {};
          const errors = Array.isArray(report.errors) ? report.errors : [];
          if (errors.length > 0) throw localizedFailure(describeError({ code: errors[0].code }, t));
          const warnings = Array.isArray(report.warnings) ? report.warnings : [];
          notify('success', t('toast.trashEmptied'),
            warnings.some(warning => warning && warning.code === 'atlas/audit-failed')
              ? t('toast.auditUnavailable') : null);
        } catch (failure) {
          if (failure && failure.atlasLocalized) throw failure;
          throw localizedFailure(describeError(failure, t));
        } finally {
          setTrashBusy(null);
        }
      }

      async function loadAuditEntries() {
        if (typeof actions.loadAudit !== 'function') {
          setAuditError(t('error.dataUnavailable'));
          return;
        }
        setAuditLoading(true);
        setAuditError(null);
        try {
          const value = await actions.loadAudit(AUDIT_LIMIT);
          setAuditEntries(value && Array.isArray(value.entries) ? value.entries : []);
          setAuditTotal(value && Number.isFinite(value.total) ? value.total : 0);
        } catch (failure) {
          setAuditError(describeError(failure, t));
        } finally {
          setAuditLoading(false);
        }
      }

      async function exportRowsFor(rowsToExport, format) {
        if (!rowsToExport || rowsToExport.length === 0) throw localizedFailure(t('export.failed'));
        try {
          if (format === 'csv') {
            if (rowsToExport.length > MAX_CSV_EXPORT_ROWS) {
              throw localizedFailure(t('error.exportCsvTooMany'));
            }
            const stamp = new Date().toISOString().replace(/[:.]/g, '-');
            const filename = rowsToExport.length === 1
              ? `atlas-${rowsToExport[0].id}-${stamp}.csv`
              : `atlas-export-${stamp}.csv`;
            downloadTextFile(filename, 'text/csv;charset=utf-8', `\uFEFF${rowsToCsv(rowsToExport)}`);
          } else {
            if (rowsToExport.length > MAX_EXPORT_SESSIONS) throw localizedFailure(t('error.exportTooMany'));
            if (typeof actions.exportSessions !== 'function') throw localizedFailure(t('error.exportUnavailable'));
            const value = await actions.exportSessions({
              format,
              sessionIds: rowsToExport.map(row => row.id),
            });
            const file = value && value.file;
            if (!file || typeof file.content !== 'string' || typeof file.filename !== 'string') {
              throw localizedFailure(t('export.failed'));
            }
            downloadTextFile(file.filename, file.mime || 'application/octet-stream', file.content);
          }
          notify('success', t('export.done'));
        } catch (failure) {
          if (failure && failure.atlasLocalized) throw failure;
          if (failure && failure.code) throw localizedFailure(describeError(failure, t));
          throw localizedFailure(t('error.exportLocal'));
        }
      }

      function dismissToast() {
        setToast(null);
      }

      function runToastAction(current) {
        const action = current && current.action;
        setToast(null);
        if (action && typeof action.onClick === 'function') action.onClick();
      }

      function setPendingFlag(id, active) {
        setPendingIds(previous => {
          const next = new Set(previous);
          if (active) next.add(id);
          else next.delete(id);
          return next;
        });
      }

      // ------------------------------------------------------------- navigation

      function openDetailFor(trigger) {
        if (!narrow) return;
        if (trigger && typeof trigger.focus === 'function') {
          drawerTriggerRef.current = trigger;
        } else if (document.activeElement && document.activeElement !== document.body) {
          drawerTriggerRef.current = document.activeElement;
        }
        setDetailOpen(true);
      }

      function closeDetail(restoreFocus) {
        if (!detailOpen) return;
        setDetailOpen(false);
        const trigger = drawerTriggerRef.current;
        drawerTriggerRef.current = null;
        if (restoreFocus && trigger && trigger.isConnected) {
          try {
            trigger.focus({ preventScroll: true });
          } catch (_) {
            try { trigger.focus(); } catch (__) { /* the original trigger is gone */ }
          }
        }
      }

      function inspectRow(row, trigger) {
        if (operationLocked) return;
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
        setInspectedId(row.id);
        openDetailFor(trigger);
      }

      function toggleRowChecked(rowId, value) {
        if (operationLocked) return;
        setChecked(previous => {
          const next = new Set(previous);
          if (value) next.add(rowId);
          else next.delete(rowId);
          return next;
        });
      }

      function toggleAllVisible(value) {
        if (operationLocked) return;
        if (value) {
          setChecked(new Set(visibleRows.map(row => row.id)));
        } else {
          setChecked(new Set());
        }
      }

      function clearChecked() {
        if (operationLocked) return;
        setChecked(new Set());
      }

      function changeScope(nextScope) {
        if (operationLocked) return;
        setScope(nextScope);
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function changeFilter(nextFilter) {
        if (operationLocked) return;
        setFilter(nextFilter);
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function changeSort(nextSort) {
        if (operationLocked) return;
        setSort(nextSort);
      }

      function changeQuery(nextQuery) {
        if (operationLocked) return;
        setQuery(String(nextQuery == null ? '' : nextQuery).slice(0, MAX_SEARCH_QUERY_LENGTH));
        setQuickActive(0);
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function clearQueryAndFocus() {
        changeQuery('');
        setQuickOpen(true);
        setQuickActive(0);
        if (searchRef.current) {
          try { searchRef.current.focus({ preventScroll: true }); } catch (_) { searchRef.current.focus(); }
        }
      }

      function searchEverywhere() {
        if (operationLocked) return;
        setScope('all');
        setFilter('all');
        setQuickOpen(false);
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function rememberSearch(raw) {
        const next = pushRecentSearch(recentSearches, raw);
        setRecentSearches(next);
        saveRecentSearches(next);
      }

      function refocusSearchSilently() {
        const input = searchRef.current;
        if (!input || typeof input.focus !== 'function') return;
        quickFocusGuardRef.current = true;
        try {
          input.focus({ preventScroll: true });
        } catch (_) {
          try { input.focus(); } catch (__) { /* no search input */ }
        }
        if (typeof setTimeout === 'function') {
          setTimeout(() => { quickFocusGuardRef.current = false; }, 0);
        } else {
          quickFocusGuardRef.current = false;
        }
      }

      function clearRecentSearchHistory() {
        setRecentSearches([]);
        saveRecentSearches([]);
      }

      function applyRecentSearch(term) {
        if (operationLocked) return;
        changeQuery(term);
        rememberSearch(term);
        setQuickOpen(false);
        refocusSearchSilently();
      }

      function applyQuickOperator(operator, keepOpen = false) {
        if (operationLocked) return;
        const next = appendQuickOperator(query, operator);
        changeQuery(next);
        rememberSearch(next);
        if (!keepOpen) setQuickOpen(false);
        refocusSearchSilently();
      }

      function chooseQuickResult(row, openConversation) {
        if (!row || operationLocked) return;
        rememberSearch(query);
        setQuickOpen(false);
        if (openConversation) {
          if (!row.archived) actions.openSession(row.id);
        } else {
          inspectRow(row, null);
          refocusSearchSilently();
        }
      }

      function jumpToPendingRow(row) {
        if (!row) return;
        setDialog(null);
        setScope('all');
        setFilter('pending');
        setSort('recent');
        setQuery('');
        setAdvanced(emptyAdvancedFilters());
        setSelectedViewId('');
        setChecked(new Set());
        setListLimit(LIST_BATCH);
        setQuickOpen(false);
        setQuickActive(0);
        setInspectedId(row.id);
        if (narrow) setDetailOpen(true);
      }

      // ---------------------------------------------------------- session actions

      async function copyValue(text, successKey) {
        const copied = await copyToClipboard(text);
        if (copied) notify('success', t(successKey));
        else notify('error', t('toast.copyFailed'));
      }

      async function undoArchive(item) {
        try {
          await actions.unarchiveSession(item.id);
          notify('success', t('toast.sessionUnarchived'), item.title);
        } catch (failure) {
          notify('error', t('toast.actionFailed'), describeError(failure, t));
        }
      }

      async function restoreRow(row) {
        if (pendingIds.has(row.id) || operationLocked) return;
        setPendingFlag(row.id, true);
        try {
          await actions.unarchiveSession(row.id);
          notify('success', t('toast.sessionUnarchived'), row.title);
        } catch (failure) {
          notify('error', t('toast.actionFailed'), describeError(failure, t));
        } finally {
          setPendingFlag(row.id, false);
        }
      }

      async function togglePin(row) {
        if (row.archived || pendingIds.has(row.id) || operationLocked) return;
        setPendingFlag(row.id, true);
        try {
          if (row.pinned) {
            await actions.unpinSession(row.id);
            notify('success', t('toast.sessionUnpinned'), row.title);
          } else {
            await actions.pinSession(row.id);
            notify('success', t('toast.sessionPinned'), row.title);
          }
        } catch (failure) {
          notify('error', t('toast.actionFailed'), describeError(failure, t));
        } finally {
          setPendingFlag(row.id, false);
        }
      }

      async function toggleArchive(row) {
        if (pendingIds.has(row.id) || operationLocked) return;
        if (row.archived) {
          await restoreRow(row);
          return;
        }
        setPendingFlag(row.id, true);
        try {
          await actions.archiveSession(row.id, false);
          notify('success', t('toast.sessionArchived'), row.title, {
            label: t('toast.undo'),
            onClick: () => { undoArchive(row); },
          });
        } catch (failure) {
          if (remoteCode(failure) === 'workspace/session-active') {
            setDialog({
              type: 'stopArchive',
              mode: 'sessions',
              items: [{ id: row.id, title: row.title }],
              workspaceId: null,
              workspaceTitle: null,
            });
          } else {
            notify('error', t('toast.actionFailed'), describeError(failure, t));
          }
        } finally {
          setPendingFlag(row.id, false);
        }
      }

      async function forkRow(row) {
        if (pendingIds.has(row.id) || operationLocked) return;
        setPendingFlag(row.id, true);
        try {
          await actions.forkSession(row.id);
          notify('success', t('toast.sessionForked'), row.title);
        } catch (failure) {
          notify('error', t('toast.actionFailed'), describeError(failure, t));
        } finally {
          setPendingFlag(row.id, false);
        }
      }

      function openRenameWorkspace(workspace) {
        setDialog({ type: 'renameWorkspace', workspaceId: workspace.workspaceId, title: workspace.title });
      }

      function openRenameSession(row) {
        setDialog({
          type: 'renameSession',
          sessionId: row.id,
          initialTitle: row.s.title || '',
          placeholder: row.title,
        });
      }

      function openDeleteWorkspace(workspace) {
        setDialog({ type: 'deleteWorkspace', workspaceId: workspace.workspaceId, title: workspace.title });
      }

      function openDeleteSessions(rows) {
        if (operationLocked || !Array.isArray(rows) || rows.length === 0) return;
        setDialog({
          type: 'deleteSessions',
          items: rows.map(row => ({ id: row.id, title: row.title })),
        });
      }

      function openDeleteWorkspaceSessions(workspace) {
        if (operationLocked || !workspace) return;
        const members = Array.isArray(workspace.sessionIds) ? workspace.sessionIds : [];
        const visibleMembers = new Set((grouped.get(workspace.workspaceId) || []).map(row => row.id));
        const hiddenCount = members.filter(id => !visibleMembers.has(id)).length;
        setDialog({
          type: 'deleteWorkspaceSessions',
          workspaceId: workspace.workspaceId,
          title: workspace.title,
          path: workspace.path || workspace.title,
          count: members.length,
          hiddenCount,
        });
      }

      async function addWorkspace() {
        if (addingWorkspace || operationLocked) return;
        setAddingWorkspace(true);
        try {
          const path = await actions.pickDirectory();
          if (path == null) return;
          const knownByPath = workspaceItems.some(workspace => workspace.path === path);
          const workspace = await actions.createWorkspace(path);
          if (!workspace) return;
          const known = knownByPath || workspaceById.has(workspace.workspaceId);
          setScope(workspace.workspaceId);
          setFilter('all');
          setQuery('');
          setChecked(new Set());
          if (narrow) closeDetail(false);
          notify('success', t(known ? 'toast.workspaceFound' : 'toast.workspaceAdded'), workspace.title);
        } catch (failure) {
          notify('error', t('toast.actionFailed'), describeError(failure, t));
        } finally {
          setAddingWorkspace(false);
        }
      }

      function startNewSession() {
        if (loading || operationLocked) return;
        if (normalizedScope === 'unfiled') return;
        if (normalizedScope === 'all') {
          if (workspaceItems.length === 0) return;
          actions.startSession(undefined);
        } else {
          actions.startSession(normalizedScope);
        }
      }

      function viewWorkspaceCollection(row) {
        if (!row.workspaceId || operationLocked) return;
        setScope(row.workspaceId);
        setFilter('all');
        setQuery('');
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
        if (narrow) closeDetail(false);
      }

      // ------------------------------------------------------------ bulk actions

      async function runBulk(rowsToRun, options) {
        if (rowsToRun.length === 0 || bulkBusy || scopeBusy !== null) return;
        setBulkBusy(true);
        setBulkProgress({ done: 0, total: rowsToRun.length, label: t(options.progressKey) });
        let ok = 0;
        let failed = 0;
        for (let index = 0; index < rowsToRun.length; index += 1) {
          try {
            await options.run(rowsToRun[index]);
            ok += 1;
          } catch (_) {
            failed += 1;
          }
          setBulkProgress({ done: index + 1, total: rowsToRun.length, label: t(options.progressKey) });
        }
        setBulkBusy(false);
        setBulkProgress(null);
        setChecked(new Set());
        if (narrow) closeDetail(false);
        if (failed > 0) {
          notify('error', t('toast.actionFailed'), ok > 0
            ? t('toast.partial', { done: ok, failed })
            : t('error.generic'));
        } else {
          notify('success', t(options.successKey, { count: ok }));
        }
      }

      function bulkPinRows(rowsToPin) {
        return runBulk(rowsToPin, {
          progressKey: 'bulk.progressPin',
          successKey: 'toast.bulkPinned',
          run: row => actions.pinSession(row.id),
        });
      }

      function bulkUnpinRows(rowsToUnpin) {
        return runBulk(rowsToUnpin, {
          progressKey: 'bulk.progressUnpin',
          successKey: 'toast.bulkUnpinned',
          run: row => actions.unpinSession(row.id),
        });
      }

      function bulkRestoreRows(rowsToRestore) {
        return runBulk(rowsToRestore, {
          progressKey: 'bulk.progressRestore',
          successKey: 'toast.bulkRestored',
          run: row => actions.unarchiveSession(row.id),
        });
      }

      async function bulkArchiveRows(rowsToArchive) {
        if (rowsToArchive.length === 0 || bulkBusy || scopeBusy !== null) return;
        setBulkBusy(true);
        setBulkProgress({ done: 0, total: rowsToArchive.length, label: t('bulk.progressArchive') });
        let ok = 0;
        let failed = 0;
        const active = [];
        for (let index = 0; index < rowsToArchive.length; index += 1) {
          const row = rowsToArchive[index];
          try {
            await actions.archiveSession(row.id, false);
            ok += 1;
          } catch (failure) {
            if (remoteCode(failure) === 'workspace/session-active') {
              active.push({ id: row.id, title: row.title });
            } else {
              failed += 1;
            }
          }
          setBulkProgress({ done: index + 1, total: rowsToArchive.length, label: t('bulk.progressArchive') });
        }
        setBulkBusy(false);
        setBulkProgress(null);
        setChecked(new Set());
        if (narrow) closeDetail(false);
        if (failed > 0) {
          notify('error', t('toast.actionFailed'), ok > 0
            ? t('toast.partial', { done: ok, failed })
            : t('error.generic'));
        }
        if (active.length > 0) {
          setDialog({
            type: 'stopArchive',
            mode: 'sessions',
            items: active,
            workspaceId: null,
            workspaceTitle: null,
          });
          return;
        }
        if (failed === 0) {
          if (ok > 0) notify('success', t('toast.bulkArchived', { count: ok }));
          else notify('success', t('toast.nothingToArchive'));
        }
      }

      async function confirmStopArchive(spec) {
        if (spec.mode === 'workspace') {
          let ok = 0;
          let failed = 0;
          for (const item of spec.items) {
            try {
              await actions.archiveSession(item.id, true);
              ok += 1;
            } catch (_) {
              failed += 1;
            }
          }
          try {
            const remaining = await actions.archiveAllSessions(spec.workspaceId);
            ok += Array.isArray(remaining) ? remaining.length : 0;
          } catch (_) {
            failed += 1;
          }
          setChecked(new Set());
          if (narrow) closeDetail(false);
          if (failed > 0) {
            notify('error', t('toast.actionFailed'), ok > 0
              ? t('toast.partial', { done: ok, failed })
              : t('error.generic'));
          } else {
            notify('success', t('toast.workspaceArchived', { count: ok }), spec.workspaceTitle);
          }
          return;
        }
        let ok = 0;
        let failed = 0;
        for (const item of spec.items) {
          try {
            await actions.archiveSession(item.id, true);
            ok += 1;
          } catch (_) {
            failed += 1;
          }
        }
        setChecked(new Set());
        if (narrow) closeDetail(false);
        if (spec.items.length === 1) {
          if (failed === 0) {
            const item = spec.items[0];
            notify('success', t('toast.sessionArchived'), item.title, {
              label: t('toast.undo'),
              onClick: () => { undoArchive(item); },
            });
          } else {
            notify('error', t('toast.actionFailed'), t('error.generic'));
          }
          return;
        }
        if (failed > 0) {
          notify('error', t('toast.actionFailed'), ok > 0
            ? t('toast.partial', { done: ok, failed })
            : t('error.generic'));
        } else if (ok > 0) {
          notify('success', t('toast.bulkArchived', { count: ok }));
        }
      }

      async function archiveAllInWorkspace(workspace) {
        if (bulkBusy || scopeBusy !== null) return;
        setScopeBusy(t('progress.archiveAll', { title: workspace.title }));
        try {
          const archived = await actions.archiveAllSessions(workspace.workspaceId);
          const count = Array.isArray(archived) ? archived.length : 0;
          setChecked(new Set());
          if (narrow) closeDetail(false);
          if (count === 0) notify('success', t('toast.nothingToArchive'));
          else notify('success', t('toast.workspaceArchived', { count }), workspace.title);
        } catch (failure) {
          if (remoteCode(failure) === 'workspace/sessions-active') {
            const details = (failure && failure.rpcError && failure.rpcError.details)
              || (failure && failure.details) || {};
            const activeSessions = Array.isArray(details.sessions) ? details.sessions : [];
            const items = activeSessions
              .filter(entry => entry && typeof entry.sessionId === 'string')
              .map(entry => {
                const row = rowsById.get(entry.sessionId);
                return { id: entry.sessionId, title: row ? row.title : entry.sessionId };
              });
            if (items.length > 0) {
              setDialog({
                type: 'stopArchive',
                mode: 'workspace',
                items,
                workspaceId: workspace.workspaceId,
                workspaceTitle: workspace.title,
              });
            } else {
              notify('error', t('toast.actionFailed'), t('error.sessionActive'));
            }
          } else {
            notify('error', t('toast.actionFailed'), describeError(failure, t));
          }
        } finally {
          setScopeBusy(null);
        }
      }

      // ---------------------------------------------------------------- render

      let canSearchEverywhere = false;
      if (showSearchEmpty && (normalizedScope !== 'all' || filter !== 'all')) {
        const metadataMatch = parsedQuery.active
          && rows.some(row => rowMatchesParsedQuery(row, parsedQuery, workspaceById));
        const contentMatch = contentDone && contentSearch.items.some(hit => (
          hit && typeof hit.sessionId === 'string' && rowsById.has(hit.sessionId)
        ));
        canSearchEverywhere = metadataMatch || contentMatch;
      }

      let emptyProps = null;
      if (showSearchEmpty) {
        const searchActions = [];
        if (canSearchEverywhere) {
          searchActions.push({
            label: t('search.everywhere'),
            variant: 'primary',
            icon: Icon.Search,
            onClick: searchEverywhere,
          });
        }
        searchActions.push({
          label: t('search.clear'),
          variant: 'secondary',
          icon: Icon.Close,
          onClick: clearQueryAndFocus,
        });
        emptyProps = {
          icon: Icon.Search,
          title: t('empty.search.title'),
          body: canSearchEverywhere ? t('empty.search.scopedBody') : t('empty.search.body'),
          actions: searchActions,
        };
      } else if (showScopeEmpty) {
        if (normalizedScope === 'unfiled') {
          emptyProps = {
            icon: Icon.Inbox,
            title: t('empty.unfiled.title'),
            body: t('empty.unfiled.body'),
            actions: [],
          };
        } else if (selectedWorkspace) {
          emptyProps = {
            icon: Icon.Folder,
            title: t('empty.workspace.title'),
            body: t('empty.workspace.body'),
            actions: [{
              label: t('scope.newSession'),
              variant: 'primary',
              icon: Icon.MessagePlus,
              onClick: startNewSession,
              disabled: !canCreateSession || operationLocked,
            }],
          };
        } else if (workspaceItems.length === 0) {
          emptyProps = {
            icon: Icon.FolderPlus,
            title: t('empty.noWorkspace.title'),
            body: t('empty.noWorkspace.body'),
            actions: [{
              label: t('top.addWorkspace'),
              variant: 'primary',
              icon: Icon.FolderPlus,
              onClick: addWorkspace,
              busy: addingWorkspace,
              disabled: operationLocked,
            }],
          };
        } else {
          emptyProps = {
            icon: BrandGlyph,
            title: t('empty.all.title'),
            body: t('empty.all.body'),
            actions: [{
              label: t('scope.newSession'),
              variant: 'primary',
              icon: Icon.MessagePlus,
              onClick: startNewSession,
              disabled: !canCreateSession || operationLocked,
            }],
          };
        }
      } else if (showFilterEmpty) {
        emptyProps = {
          icon: filter === 'archived' ? Icon.Archive : Icon.Filter,
          title: filter === 'archived' ? t('empty.archived.title') : t('empty.filter.title'),
          body: filter === 'archived' ? t('empty.archived.body') : t('empty.filter.body'),
          actions: [{
            label: t('empty.showAll'),
            onClick: () => {
              if (advancedCount > 0) clearAdvanced();
              if (filter !== 'all') changeFilter('all');
            },
          }],
        };
      }

      let dialogNode = null;
      if (dialog && dialog.type === 'saveView') {
        dialogNode = h(AtlasDialog, {
          t,
          title: t('views.saveTitle'),
          description: t('views.description'),
          input: {
            label: t('views.nameLabel'),
            placeholder: t('views.namePlaceholder'),
            initialValue: activeView ? activeView.name : '',
            selectOnFocus: true,
          },
          confirmLabel: t('views.saveConfirm'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: saveViewWithName,
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'export') {
        const exportRows = dialog.rowIds.map(id => rowsById.get(id)).filter(Boolean);
        dialogNode = h(ExportDialog, {
          t,
          count: exportRows.length,
          onExport: format => exportRowsFor(exportRows, format),
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'pending') {
        const groups = pendingCenterGroups(rows);
        dialogNode = h(PendingCenterDialog, {
          t,
          locale,
          now,
          attention: groups.attention,
          followUps: groups.followUps,
          busyIds: pendingIds,
          onInspect: jumpToPendingRow,
          onOpen: row => {
            setDialog(null);
            if (!row.archived) actions.openSession(row.id);
          },
          onComplete: row => { void completePendingRow(row); },
          onClose: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'trash') {
        dialogNode = h(TrashDialog, {
          t,
          locale,
          entries: trashEntries,
          busy: trashBusy,
          onRestore: entry => { void restoreTrashEntries([entry.id]); },
          onPurge: entry => setDialog({
            type: 'purgeTrash',
            entryId: entry.id,
            title: entry.title || entry.sessionId,
          }),
          onEmpty: () => setDialog({ type: 'emptyTrash' }),
          onClose: () => { if (!trashBusy) setDialog(null); },
        });
      } else if (dialog && dialog.type === 'audit') {
        dialogNode = h(AuditDialog, {
          t,
          locale,
          entries: auditEntries,
          loading: auditLoading,
          total: auditTotal,
          error: auditError,
          onRefresh: () => { void loadAuditEntries(); },
          onClose: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'purgeTrash') {
        const spec = dialog;
        dialogNode = h(AtlasDialog, {
          t,
          title: t('dialog.purgeTrash.title'),
          description: t('dialog.purgeTrash.body', { title: spec.title || spec.entryId }),
          confirmLabel: t('dialog.purgeTrash.confirm'),
          workingLabel: t('trash.working'),
          cancelLabel: t('dialog.cancel'),
          tone: 'danger',
          onConfirm: () => purgeTrashEntries([spec.entryId]),
          onCancel: () => setDialog({ type: 'trash' }),
        });
      } else if (dialog && dialog.type === 'emptyTrash') {
        dialogNode = h(AtlasDialog, {
          t,
          title: t('dialog.emptyTrash.title'),
          description: t('dialog.emptyTrash.body', { count: trashEntries.length }),
          confirmLabel: t('dialog.emptyTrash.confirm'),
          workingLabel: t('trash.working'),
          cancelLabel: t('dialog.cancel'),
          tone: 'danger',
          onConfirm: () => emptyTrashAll(),
          onCancel: () => setDialog({ type: 'trash' }),
        });
      } else if (dialog && dialog.type === 'pricing') {
        dialogNode = h(PriceDialog, {
          t,
          locale,
          config: pricing,
          defaultConfig: DEFAULT_PRICE_CONFIG,
          onSave: persistPricing,
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'renameWorkspace') {
        const spec = dialog;
        dialogNode = h(AtlasDialog, {
          t,
          title: t('dialog.renameWorkspace.title'),
          description: t('dialog.renameWorkspace.description'),
          input: {
            label: t('dialog.renameWorkspace.label'),
            placeholder: t('dialog.renameWorkspace.placeholder'),
            initialValue: spec.title || '',
            selectOnFocus: true,
          },
          confirmLabel: t('dialog.renameWorkspace.confirm'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: async value => {
            try {
              await actions.renameWorkspace(spec.workspaceId, value);
              notify('success', t('toast.workspaceRenamed'), value);
            } catch (failure) {
              throw localizedFailure(describeError(failure, t));
            }
          },
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'renameSession') {
        const spec = dialog;
        dialogNode = h(AtlasDialog, {
          t,
          title: t('dialog.renameSession.title'),
          description: t('dialog.renameSession.description'),
          input: {
            label: t('dialog.renameSession.label'),
            placeholder: spec.placeholder || t('dialog.renameSession.placeholder'),
            initialValue: spec.initialTitle || '',
            selectOnFocus: true,
          },
          confirmLabel: t('dialog.renameSession.confirm'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: async value => {
            try {
              await actions.renameSession(spec.sessionId, value);
              notify('success', t('toast.sessionRenamed'), value);
            } catch (failure) {
              throw localizedFailure(describeError(failure, t));
            }
          },
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'deleteWorkspace') {
        const spec = dialog;
        dialogNode = h(AtlasDialog, {
          t,
          title: t('dialog.deleteWorkspace.title'),
          description: t('dialog.deleteWorkspace.body'),
          confirmLabel: t('dialog.deleteWorkspace.confirm'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: async () => {
            try {
              const result = await actions.deleteWorkspace(spec.workspaceId);
              if (normalizedScope === spec.workspaceId) {
                setScope('all');
                setFilter('all');
                setQuery('');
                setChecked(new Set());
              }
              pendingFocusRef.current = 'scope';
              if (narrow) closeDetail(false);
              void refreshData();
              const auditWarning = Array.isArray(result && result.warnings)
                && result.warnings.some(warning => warning && warning.code === 'atlas/audit-failed');
              notify('success', t('toast.workspaceDeleted'),
                spec.title + (auditWarning ? ` · ${t('toast.auditUnavailable')}` : ''));
            } catch (failure) {
              throw localizedFailure(describeError(failure, t));
            }
          },
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'deleteSessions') {
        const spec = dialog;
        const count = spec.items.length;
        const list = h(Fragment, null,
          h('div', { className: 'atlas-dialog-list-label' }, t('dialog.deleteSession.listLabel')),
          h('ul', { className: 'atlas-dialog-list' },
            spec.items.map(item => h('li', { key: item.id },
              h('span', { className: 'atlas-dialog-list-dot', 'aria-hidden': 'true' }),
              h('span', { className: 'atlas-dialog-list-title' }, item.title)))));
        dialogNode = h(AtlasDialog, {
          t,
          title: count === 1
            ? t('dialog.deleteSession.title')
            : t('dialog.deleteSession.titleMany', { count }),
          description: t('dialog.deleteSession.description'),
          tone: 'danger',
          children: list,
          confirmLabel: t('dialog.deleteSession.confirm'),
          workingLabel: t('dialog.deleteSession.working'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: async () => {
            let result;
            try {
              result = await actions.deleteSessions(spec.items.map(item => item.id));
            } catch (failure) {
              throw localizedFailure(describeError(failure, t));
            }
            const failures = result && Array.isArray(result.errors) ? result.errors : [];
            const deletedCount = result && Array.isArray(result.deleted)
              ? result.deleted.length
              : Math.max(0, count - failures.length);
            const auditWarning = Array.isArray(result && result.warnings)
              && result.warnings.some(warning => warning && warning.code === 'atlas/audit-failed');
            if (deletedCount > 0) void refreshData();
            if (count === 1) {
              if (failures.length > 0) throw localizedFailure(describeError(failures[0], t));
              pendingFocusRef.current = 'scope';
              if (narrow) closeDetail(false);
              notify('success', t('toast.sessionDeleted'),
                spec.items[0].title + (auditWarning ? ` · ${t('toast.auditUnavailable')}` : ''));
              return;
            }
            if (failures.length === 0) {
              pendingFocusRef.current = 'scope';
              if (narrow) closeDetail(false);
              notify('success', t('toast.deletedMany', { count: deletedCount }),
                auditWarning ? t('toast.auditUnavailable') : null);
            } else {
              notify(
                'error',
                t('toast.deletePartial', { done: deletedCount, total: count }),
                describeError(failures[0], t),
              );
            }
          },
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'deleteWorkspaceSessions') {
        const spec = dialog;
        const hiddenNote = spec.hiddenCount > 0
          ? h('p', { className: 'atlas-dialog-note' },
            t(spec.hiddenCount === 1
              ? 'dialog.deleteWorkspaceSessions.hiddenOne'
              : 'dialog.deleteWorkspaceSessions.hiddenMany', { count: spec.hiddenCount }))
          : null;
        dialogNode = h(AtlasDialog, {
          t,
          title: t(spec.count === 1
            ? 'dialog.deleteWorkspaceSessions.titleOne'
            : 'dialog.deleteWorkspaceSessions.title', { title: spec.title }),
          description: t(spec.count === 1
            ? 'dialog.deleteWorkspaceSessions.descriptionOne'
            : 'dialog.deleteWorkspaceSessions.descriptionMany', {
            count: spec.count,
            path: spec.path,
          }),
          tone: 'danger',
          children: hiddenNote,
          confirmLabel: t('dialog.deleteWorkspaceSessions.confirm'),
          workingLabel: t('dialog.deleteSession.working'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: async () => {
            let result;
            try {
              result = await actions.deleteWorkspaceWithSessions(spec.workspaceId);
            } catch (failure) {
              const details = failure && failure.details;
              if (failure && failure.code === 'atlas/delete-failed' && details
                && (details.phase === 'sessions' || details.phase === 'workspace')) {
                const done = Array.isArray(details.deleted) ? details.deleted.length : 0;
                const total = Number.isFinite(details.total) ? details.total : spec.count;
                if (done > 0) void refreshData();
                notify(
                  'error',
                  t('toast.actionFailed'),
                  details.phase === 'workspace'
                    ? t('error.workspaceRegistrationDeleteFailed')
                    : t('error.workspaceDeletePartial', { done, total }),
                );
                return;
              }
              throw localizedFailure(describeError(failure, t));
            }
            const deletedCount = result && Array.isArray(result.deleted)
              ? result.deleted.length
              : spec.count;
            const auditWarning = Array.isArray(result && result.warnings)
              && result.warnings.some(warning => warning && warning.code === 'atlas/audit-failed');
            if (normalizedScope === spec.workspaceId) {
              setScope('all');
              setFilter('all');
              setQuery('');
              setChecked(new Set());
            }
            pendingFocusRef.current = 'scope';
            if (narrow) closeDetail(false);
            void refreshData();
            notify(
              'success',
              t(deletedCount === 1
                ? 'toast.workspaceSessionsDeletedOne'
                : 'toast.workspaceSessionsDeletedMany', { count: deletedCount }),
              spec.title + (auditWarning ? ` · ${t('toast.auditUnavailable')}` : ''),
            );
          },
          onCancel: () => setDialog(null),
        });
      } else if (dialog && dialog.type === 'stopArchive') {
        const spec = dialog;
        const isWorkspace = spec.mode === 'workspace';
        const count = spec.items.length;
        const description = isWorkspace
          ? t('dialog.stopArchive.bodyWorkspace', { title: spec.workspaceTitle })
          : count === 1
            ? t('dialog.stopArchive.bodyOne')
            : t('dialog.stopArchive.bodyMany', { count });
        const list = h(Fragment, null,
          h('div', { className: 'atlas-dialog-list-label' }, t('dialog.stopArchive.listLabel')),
          h('ul', { className: 'atlas-dialog-list' },
            spec.items.map(item => h('li', { key: item.id },
              h('span', { className: 'atlas-dialog-list-dot', 'aria-hidden': 'true' }),
              h('span', { className: 'atlas-dialog-list-title' }, item.title)))));
        dialogNode = h(AtlasDialog, {
          t,
          title: t('dialog.stopArchive.title'),
          description,
          tone: 'danger',
          children: list,
          confirmLabel: count === 1 && !isWorkspace
            ? t('dialog.stopArchive.confirmOne')
            : t('dialog.stopArchive.confirmMany'),
          workingLabel: t('dialog.stopArchive.working'),
          cancelLabel: t('dialog.cancel'),
          onConfirm: () => confirmStopArchive(spec),
          onCancel: () => setDialog(null),
        });
      }

      const scopeKicker = t(selectedWorkspace
        ? 'scope.kicker.workspace'
        : 'scope.kicker.overview');
      const scopeTitle = selectedWorkspace
        ? selectedWorkspace.title
        : normalizedScope === 'unfiled'
          ? t('scope.unfiled.title')
          : t('scope.all.title');
      let sealTone = 'accent';
      let sealContent = h(BrandGlyph, { size: 26 });
      if (normalizedScope === 'unfiled') {
        sealTone = 'neutral';
        sealContent = h(Icon.Inbox, { size: 22 });
      } else if (selectedWorkspace) {
        sealTone = toneForWorkspace(selectedWorkspace.workspaceId);
        sealContent = initialOf(selectedWorkspace.title, locale);
      }
      const scopeMetaNodes = [];
      if (selectedWorkspace) {
        scopeMetaNodes.push(h('span', {
          key: 'path',
          className: 'atlas-scope-path',
          title: selectedWorkspace.path,
        }, selectedWorkspace.path));
        scopeMetaNodes.push(h('span', { key: 'sep', className: 'atlas-meta-sep', 'aria-hidden': 'true' }, '·'));
        scopeMetaNodes.push(h('span', { key: 'meta' },
          loading ? '…' : t('scope.workspace.meta', { sessions: scopeRows.length })));
      } else if (normalizedScope === 'unfiled') {
        scopeMetaNodes.push(h('span', { key: 'meta' },
          loading ? '…' : t('scope.unfiled.meta', { sessions: scopeRows.length })));
      } else {
        scopeMetaNodes.push(h('span', { key: 'meta' },
          loading ? '…' : t('scope.all.meta', {
            workspaces: workspaceItems.length,
            sessions: scopeRows.length,
          })));
      }

      const isMacPlatform = typeof navigator !== 'undefined'
        && /mac|iphone|ipad|ipod/i.test(`${navigator.platform || ''} ${navigator.userAgent || ''}`);
      const shortcutMod = isMacPlatform ? '⌘' : 'Ctrl';
      const shortcutKey = isMacPlatform ? '⌘K' : 'Ctrl K';
      const quickFilterSuggestions = [
        { key: 'quick.pending', operator: 'is:pending' },
        { key: 'quick.noted', operator: 'is:noted' },
        { key: 'quick.running', operator: 'is:running' },
        { key: 'quick.archived', operator: 'is:archived' },
      ];
      const quickFilterChips = (withState) => quickFilterSuggestions.map(item => {
        const active = withState && parsedQuery.flags.includes(item.operator.slice('is:'.length));
        return h('button', {
          key: item.operator,
          type: 'button',
          className: cx('atlas-quick-chip', active ? 'is-active' : ''),
          'aria-pressed': withState ? active : undefined,
          disabled: withState ? active : undefined,
          onClick: () => applyQuickOperator(item.operator, withState),
        }, t(item.key));
      });
      const quickTagChips = (withState) => quickTagOptions.map(tag => {
        const active = withState
          && parsedQuery.tags.some(value => value.toLowerCase() === tag.toLowerCase());
        const operator = formatSearchFilter('tag', tag);
        return h('button', {
          key: 'tag-suggest:' + tag,
          type: 'button',
          className: cx('atlas-quick-chip', 'is-tag', active ? 'is-active' : ''),
          'aria-pressed': withState ? active : undefined,
          disabled: withState ? active : undefined,
          title: operator,
          onClick: () => applyQuickOperator(operator, withState),
        }, `#${tag}`);
      });
      const quickPanel = quickVisible
        ? h('div', {
          id: 'atlas-quick-panel',
          className: 'atlas-quick-panel',
          role: parsedQuery.active && quickResults.length > 0 ? undefined : 'dialog',
          'aria-label': t('quick.label'),
          onMouseDown: event => {
            const target = event.target;
            if (target && typeof target.closest === 'function' && target.closest('button')) {
              event.preventDefault();
            }
          },
        },
        parsedQuery.active
          ? h(Fragment, null,
            h('div', { className: 'atlas-quick-section-head' },
              h('span', { className: 'atlas-quick-section-title' }, t('quick.results')),
              quickResults.length > 0
                ? h('span', { className: 'atlas-quick-count' },
                  `${safeQuickActive + 1} / ${quickResults.length}`)
                : null),
            quickResults.length > 0
              ? h('div', {
                id: 'atlas-quick-results',
                className: 'atlas-quick-results',
                role: 'listbox',
                'aria-label': t('quick.results'),
              }, quickResults.map((row, index) => {
                const metaParts = [row.workspaceTitle || t('rail.unfiled')];
                if (row.markedPending) metaParts.push(t('pending.badge'));
                if (row.note && row.note.text) metaParts.push(t('quick.noted'));
                return h('button', {
                  key: row.id,
                  id: `atlas-quick-opt-${row.id}`,
                  type: 'button',
                  role: 'option',
                  'aria-selected': index === safeQuickActive,
                  tabIndex: -1,
                  className: cx('atlas-quick-result', index === safeQuickActive ? 'is-active' : ''),
                  onMouseEnter: () => {
                    if (quickActive !== index) setQuickActive(index);
                  },
                  onClick: () => chooseQuickResult(row, false),
                },
                h(StatusDot, { state: statusOf(row) }),
                h('span', { className: 'atlas-quick-result-main' },
                  h('span', { className: 'atlas-quick-result-title' }, row.title),
                  h('span', { className: 'atlas-quick-result-meta' }, metaParts.join(' · '))),
                row.archived
                  ? h('span', { className: 'atlas-quick-result-flag' }, t('status.archived'))
                  : null);
              }))
              : h('p', { className: 'atlas-quick-empty', role: 'status' }, t('quick.noMatches')),
            h('div', { className: 'atlas-quick-section atlas-quick-refine' },
              h('div', { className: 'atlas-quick-section-title' }, t('quick.filters')),
              h('div', { className: 'atlas-quick-chips' },
                quickFilterChips(true),
                quickTagChips(true))),
            h('div', { className: 'atlas-quick-foot' }, t('quick.hint', { mod: shortcutMod })))
          : h(Fragment, null,
            h('div', { className: 'atlas-quick-section' },
              h('div', { className: 'atlas-quick-section-title' }, t('quick.filters')),
              h('div', { className: 'atlas-quick-chips' }, quickFilterChips(false))),
            quickTagOptions.length > 0
              ? h('div', { className: 'atlas-quick-section' },
                h('div', { className: 'atlas-quick-section-title' }, t('quick.tags')),
                h('div', { className: 'atlas-quick-chips' }, quickTagChips(false)))
              : null,
            recentSearches.length > 0
              ? h('div', { className: 'atlas-quick-section' },
                h('div', { className: 'atlas-quick-section-head' },
                  h('span', { className: 'atlas-quick-section-title' }, t('quick.recent')),
                  h('button', {
                    type: 'button',
                    className: 'atlas-quick-clear',
                    onClick: clearRecentSearchHistory,
                  }, t('quick.clearRecent'))),
                h('div', { className: 'atlas-quick-recent' },
                  recentSearches.map(term => h('button', {
                    key: term,
                    type: 'button',
                    className: 'atlas-quick-recent-item',
                    onClick: () => applyRecentSearch(term),
                  },
                  h(Icon.History, { size: 12 }),
                  h('span', null, term)))))
              : null,
            h('p', { className: 'atlas-quick-tip' }, t('quick.tip'))))
        : null;

      const topBar = h('header', { className: 'atlas-top' },
        h('div', { className: 'atlas-brand' },
          h(BrandMark, { size: 30 }),
          h('div', { className: 'atlas-brand-text' },
            h('span', { className: 'atlas-wordmark' }, t('nav.label')),
            h('span', { className: 'atlas-tagline' }, t('top.subtitle')))),
        h('div', {
          className: 'atlas-search-wrap',
          ref: searchWrapRef,
          onBlur: event => {
            const wrap = searchWrapRef.current;
            if (wrap && event.relatedTarget && wrap.contains(event.relatedTarget)) return;
            setQuickOpen(false);
            if (query.trim() !== '') rememberSearch(query);
          },
          onKeyDown: event => {
            if (event.key !== 'Escape' || event.defaultPrevented) return;
            if (!query && !quickOpen) return;
            event.preventDefault();
            event.stopPropagation();
            if (query) changeQuery('');
            setQuickOpen(false);
          },
        },
        h('div', { className: 'atlas-search' },
          h(Icon.Search, { size: 16, className: 'atlas-search-icon' }),
          h('input', {
            ref: searchRef,
            className: 'atlas-search-input',
            type: 'search',
            value: query,
            placeholder: t('top.searchPlaceholder'),
            'aria-label': t('top.searchLabel'),
            maxLength: MAX_SEARCH_QUERY_LENGTH,
            role: 'combobox',
            'aria-expanded': quickVisible,
            'aria-controls': quickVisible
              ? (parsedQuery.active && quickResults.length > 0 ? 'atlas-quick-results' : 'atlas-quick-panel')
              : undefined,
            'aria-autocomplete': 'list',
            'aria-activedescendant': quickVisible && parsedQuery.active && quickResults.length > 0
              ? `atlas-quick-opt-${quickResults[safeQuickActive].id}`
              : undefined,
            autoComplete: 'off',
            spellCheck: false,
            disabled: operationLocked,
            onFocus: () => {
              if (operationLocked || quickFocusGuardRef.current) return;
              setQuickOpen(true);
              setQuickActive(0);
            },
            onClick: () => {
              if (!operationLocked && !quickOpen) setQuickOpen(true);
            },
            onChange: event => {
              changeQuery(event.target.value);
              if (!quickOpen) setQuickOpen(true);
            },
            onKeyDown: event => {
              if (event.nativeEvent && event.nativeEvent.isComposing) return;
              if ((event.key === 'ArrowDown' || event.key === 'ArrowUp')
                && quickVisible && parsedQuery.active && quickResults.length > 0) {
                event.preventDefault();
                const delta = event.key === 'ArrowDown' ? 1 : -1;
                setQuickActive((safeQuickActive + delta + quickResults.length) % quickResults.length);
                return;
              }
              if (event.key !== 'Enter' || !quickVisible || !parsedQuery.active) return;
              event.preventDefault();
              if (quickResults.length > 0) {
                chooseQuickResult(quickResults[safeQuickActive], event.metaKey || event.ctrlKey);
              } else {
                rememberSearch(query);
                setQuickOpen(false);
              }
            },
          }),
          query
            ? h('button', {
              type: 'button',
              className: 'atlas-search-clear',
              'aria-label': t('top.clearSearch'),
              title: t('top.clearSearch'),
              disabled: operationLocked,
              onClick: clearQueryAndFocus,
            }, h(Icon.Close, { size: 13 }))
            : h('kbd', { className: 'atlas-search-kbd', 'aria-hidden': 'true' }, shortcutKey)),
        quickPanel),
        h('div', { className: 'atlas-top-actions' },
          h(Button, {
            variant: 'ghost',
            icon: Icon.Flag,
            className: cx('atlas-top-tool', 'atlas-top-pending', pendingCount > 0 ? 'has-items' : ''),
            onClick: () => {
              setQuickOpen(false);
              setDialog({ type: 'pending' });
            },
            disabled: operationLocked || Boolean(trashBusy),
            'aria-label': pendingCount > 0
              ? t('top.pendingCount', { count: pendingCount })
              : t('top.pending'),
            title: t('top.pendingTitle'),
          }, pendingCount > 0
            ? t('top.pendingCount', { count: pendingCount })
            : t('top.pending')),
          h(Button, {
            variant: 'ghost',
            icon: Icon.Trash,
            className: 'atlas-top-tool',
            onClick: () => setDialog({ type: 'trash' }),
            disabled: operationLocked || Boolean(trashBusy) || Boolean(dataError),
            'aria-label': trashEntries.length > 0
              ? t('top.trashCount', { count: trashEntries.length })
              : t('top.trash'),
            title: dataError || t('top.trashTitle'),
          }, trashEntries.length > 0
            ? t('top.trashCount', { count: trashEntries.length })
            : t('top.trash')),
          h(Button, {
            variant: 'ghost',
            icon: Icon.History,
            className: 'atlas-top-tool',
            onClick: () => {
              setDialog({ type: 'audit' });
              void loadAuditEntries();
            },
            disabled: operationLocked || Boolean(trashBusy),
            'aria-label': t('top.audit'),
            title: t('top.auditTitle'),
          }, t('top.audit')),
          h(Button, {
            variant: 'secondary',
            icon: Icon.FolderPlus,
            className: 'atlas-add-workspace',
            onClick: addWorkspace,
            busy: addingWorkspace,
            disabled: operationLocked,
            'aria-label': t('top.addWorkspace'),
            title: t('top.addWorkspace'),
          }, t('top.addWorkspace'))));

      let railBody = null;
      if (loading) {
        railBody = h('div', { className: 'atlas-rail-items' },
          Array.from({ length: 4 }, (_, index) => h('div', { key: index, className: 'atlas-rail-skeleton' },
            h('span', { className: 'atlas-skel atlas-rail-skel-tile' }),
            h('span', { className: 'atlas-skel atlas-rail-skel-label' }))));
      } else {
        railBody = h('div', { className: 'atlas-rail-items' },
          h(RailItem, {
            active: normalizedScope === 'all',
            disabled: operationLocked,
            onClick: () => changeScope('all'),
            tone: 'accent',
            glyph: BrandGlyph,
            label: t('rail.all'),
            count: rows.length,
            live: rows.some(row => row.running && !row.archived),
            title: t('rail.all'),
          }),
          workspaceItems.map(workspace => {
            const members = grouped.get(workspace.workspaceId) || [];
            return h(RailItem, {
              key: workspace.workspaceId,
              active: normalizedScope === workspace.workspaceId,
              disabled: operationLocked,
              onClick: () => changeScope(workspace.workspaceId),
              tone: toneForWorkspace(workspace.workspaceId),
              mono: initialOf(workspace.title, locale),
              label: workspace.title,
              count: members.length,
              live: members.some(row => row.running && !row.archived),
              title: workspace.title + ' — ' + workspace.path,
            });
          }),
          unfiledRows.length > 0
            ? h(Fragment, { key: 'unfiled-group' },
              h('div', { className: 'atlas-rail-sep', 'aria-hidden': 'true' }),
              h(RailItem, {
                active: normalizedScope === 'unfiled',
                disabled: operationLocked,
                onClick: () => changeScope('unfiled'),
                tone: 'neutral',
                glyph: Icon.Inbox,
                label: t('rail.unfiled'),
                count: unfiledRows.length,
                live: unfiledRows.some(row => row.running && !row.archived),
                title: t('rail.unfiled'),
              }))
            : null);
      }
      const rail = h('aside', { className: 'atlas-rail', 'aria-label': t('rail.label') },
        h('div', { className: 'atlas-rail-head' },
          h('h2', { className: 'atlas-rail-title' }, t('rail.workspaces')),
          h(IconButton, {
            icon: Icon.Plus,
            label: t('rail.add'),
            onClick: addWorkspace,
            disabled: addingWorkspace || operationLocked,
            busy: addingWorkspace,
          })),
        h('div', { className: 'atlas-rail-scroll atlas-scroll' }, railBody));

      const scopeHead = h('div', { className: 'atlas-main-head' },
        h('div', { className: 'atlas-scope' },
          h('span', {
            className: cx('atlas-seal', 'atlas-tone-' + sealTone),
            'aria-hidden': 'true',
          }, sealContent),
          h('div', { className: 'atlas-scope-text' },
            h('span', { className: 'atlas-kicker' }, scopeKicker),
            h('h1', {
              ref: scopeHeadingRef,
              className: 'atlas-scope-title',
              id: scopeTitleId,
              title: scopeTitle,
              tabIndex: -1,
            }, scopeTitle),
            h('div', { className: 'atlas-scope-meta' }, scopeMetaNodes))),
        h('div', { className: 'atlas-scope-actions' },
          showNewSessionButton
            ? h(Button, {
              variant: 'primary',
              icon: Icon.MessagePlus,
              onClick: startNewSession,
              disabled: !canCreateSession || operationLocked,
              title: t('scope.newSession'),
            }, t('scope.newSession'))
            : null,
          selectedWorkspace
            ? h(ScopeMenu, {
              t,
              disabled: operationLocked,
              canArchiveAll: workspaceHasActiveSessions,
              canDeleteWithSessions: Array.isArray(selectedWorkspace.sessionIds)
                && selectedWorkspace.sessionIds.length > 0,
              onRename: () => openRenameWorkspace(selectedWorkspace),
              onCopyPath: () => { copyValue(selectedWorkspace.path, 'toast.pathCopied'); },
              onArchiveAll: () => { archiveAllInWorkspace(selectedWorkspace); },
              onDelete: () => openDeleteWorkspace(selectedWorkspace),
              onDeleteWithSessions: () => openDeleteWorkspaceSessions(selectedWorkspace),
            })
            : null));

      const metricValue = value => (loading ? '—' : value);
      const metricsRow = h('div', {
        className: 'atlas-metrics',
        role: 'group',
        'aria-label': t('metrics.label'),
      },
      h('div', { className: 'atlas-metric' },
        h('span', { className: 'atlas-metric-label' }, t('metrics.sessions')),
        h('span', { className: 'atlas-metric-value' }, metricValue(metrics.total))),
      h('div', { className: 'atlas-metric is-running' },
        h('span', { className: 'atlas-metric-label' }, t('metrics.running')),
        h('span', { className: 'atlas-metric-value' }, metricValue(metrics.running))),
      h('div', { className: 'atlas-metric' },
        h('span', { className: 'atlas-metric-label' }, t('metrics.pinned')),
        h('span', { className: 'atlas-metric-value' }, metricValue(metrics.pinned))),
      h('div', { className: 'atlas-metric' },
        h('span', { className: 'atlas-metric-label' }, t('metrics.archived')),
        h('span', { className: 'atlas-metric-value' }, metricValue(metrics.archived))));

      const usageTokensText = resultUsage.hasUsage
        ? formatCompactTokens(resultUsage.totalTokens, locale)
        : '—';
      const usageCostExact = resultUsage.hasUsage
        ? formatUsageCost(resultUsage.costNanos, locale)
        : '';
      const usageCostText = !resultUsage.hasUsage
        ? '—'
        : resultUsage.hasPriced
          ? (usageCostExact
            ? (resultUsage.incomplete > 0 ? '≥ ' + usageCostExact : usageCostExact)
            : '—')
          : (resultUsage.incomplete > 0 ? '—' : t('usage.unpriced'));
      const usageTokensTitle = resultUsage.hasUsage
        ? t(filtersActive ? 'metrics.filteredTokensTitle' : 'metrics.tokensTitle', {
          tokens: formatExactInteger(resultUsage.totalTokens, locale),
          sessions: resultUsage.sessions,
        })
        : t(filtersActive ? 'metrics.filteredNoUsage' : 'metrics.noUsage');
      let usageCostTitle = t(filtersActive ? 'metrics.filteredNoUsage' : 'metrics.noUsage');
      if (resultUsage.hasUsage) {
        if (!resultUsage.hasPriced) usageCostTitle = t('inspector.costUnpriced');
        else if (resultUsage.incomplete > 0) {
          usageCostTitle = t('metrics.costTitleAll', { cost: usageCostExact || '—' });
        } else if (resultUsage.unpricedTokens > 0) {
          usageCostTitle = t('metrics.costTitle', {
            cost: usageCostExact || '—',
            priced: formatExactInteger(resultUsage.pricedTokens, locale),
            unpriced: formatExactInteger(resultUsage.unpricedTokens, locale),
          });
        } else {
          usageCostTitle = t('metrics.costTitleAll', { cost: usageCostExact || '—' });
        }
        if (resultUsage.incomplete > 0) {
          usageCostTitle = `${usageCostTitle} ${t('metrics.costIncomplete')}`;
        }
        if (filtersActive) usageCostTitle = `${t('metrics.filteredPrefix')} ${usageCostTitle}`;
      }
      let usageNote = null;
      if (!loading) {
        if (filtersActive && visibleRows.length === 0) {
          usageNote = t('metrics.filteredEmpty');
        } else if (!resultUsage.hasUsage) {
          usageNote = t(filtersActive ? 'metrics.filteredNoUsage' : 'metrics.noUsage');
        } else if (resultUsage.incomplete > 0) {
          usageNote = t('metrics.incomplete', {
            count: formatExactInteger(resultUsage.incomplete, locale),
          });
        } else if (resultUsage.hasPriced && resultUsage.unpricedTokens > 0) {
          usageNote = t('metrics.partial', {
            tokens: formatCompactTokens(resultUsage.unpricedTokens, locale),
          });
        }
      }
      const usageStrip = h('div', {
        className: 'atlas-usage-strip',
        role: 'group',
        'aria-label': t(filtersActive ? 'metrics.usageLabelFiltered' : 'metrics.usageLabel'),
      },
      filtersActive
        ? h('span', { className: 'atlas-usage-strip-result' },
          t('metrics.filteredScope', { visible: visibleRows.length, total: scopeRows.length }))
        : null,
      h('span', { className: 'atlas-usage-strip-item', title: usageTokensTitle },
        h('span', { className: 'atlas-usage-strip-label' }, t('metrics.tokens')),
        h('strong', { className: 'atlas-usage-strip-value' }, loading ? '—' : usageTokensText)),
      h('span', { className: 'atlas-usage-strip-item', title: usageCostTitle },
        h('span', { className: 'atlas-usage-strip-label' }, t('metrics.cost')),
        h('strong', { className: 'atlas-usage-strip-value' }, loading ? '—' : usageCostText)),
      usageNote
        ? h('span', { className: 'atlas-usage-strip-note' }, usageNote)
        : null,
      h('span', { className: 'atlas-usage-strip-spacer', 'aria-hidden': 'true' }),
      h(Button, {
        variant: 'ghost',
        size: 'sm',
        icon: Icon.Sliders,
        className: 'atlas-price-trigger',
        title: pricingReady ? t('metrics.pricesTitle') : t('pricing.loading'),
        'aria-label': t('metrics.prices'),
        disabled: operationLocked || !pricingReady,
        onClick: () => setDialog({ type: 'pricing' }),
      }, t('metrics.prices')));

      const syncBanner = wsState.state === 'error' && !loading
        ? h('div', { className: 'atlas-banner', role: 'status' },
          h(Icon.Warning, { size: 14 }),
          h('span', null, t('error.workspaceSync')))
        : null;
      const dataBanner = dataError
        ? h('div', { className: 'atlas-banner', role: 'status' },
          h(Icon.Warning, { size: 14 }),
          h('span', null, dataError))
        : null;
      const busyBanner = scopeBusy
        ? h('div', { className: 'atlas-progress-banner', role: 'status' },
          h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' }),
          h('span', null, scopeBusy))
        : null;

      const toolbar = h('div', { className: 'atlas-toolbar' },
        h('div', {
          className: 'atlas-chips',
          role: 'group',
          'aria-label': t('filter.label'),
        },
        FILTER_ORDER.map(key => h('button', {
          key,
          type: 'button',
          className: cx('atlas-chip', filter === key ? 'is-active' : ''),
          'aria-pressed': filter === key,
          disabled: operationLocked,
          onClick: () => changeFilter(key),
        },
        h('span', { className: 'atlas-chip-label' }, t(FILTER_KEYS[key])),
        loading ? null : h('span', { className: 'atlas-chip-count' }, chipCounts[key] || 0)))),
        h('div', { className: 'atlas-toolbar-end' },
          !loading && visibleRows.length > 0
            ? h(Checkbox, {
              className: 'atlas-select-all',
              checked: allVisibleSelected,
              indeterminate: someSelected && !allVisibleSelected,
              label: t('list.selectAll', { count: visibleRows.length }),
              disabled: operationLocked,
              onChange: value => toggleAllVisible(value),
            })
            : null,
          h('label', { className: 'atlas-sort' },
            h('span', { className: 'atlas-visually-hidden' }, t('sort.label')),
            h('select', {
              className: 'atlas-select',
              value: sort,
              disabled: loading || operationLocked,
              'aria-label': t('sort.label'),
              onChange: event => changeSort(event.target.value),
            }, Object.keys(SORT_KEYS).map(key => h('option', { key, value: key }, t(SORT_KEYS[key])))),
            h(Icon.ChevronDown, { size: 14, className: 'atlas-select-arrow' }))));

      const savedViewSelect = h('div', { className: 'atlas-sort atlas-views-select-wrap' },
        h('select', {
          className: 'atlas-select atlas-views-select',
          value: activeView ? activeView.id : '',
          disabled: loading || operationLocked || views.length === 0,
          'aria-label': t('views.label'),
          onChange: event => applySavedView(event.target.value),
        },
        h('option', { value: '' }, t('views.none')),
        views.map(view => h('option', { key: view.id, value: view.id }, view.name))),
        h(Icon.ChevronDown, { size: 14, className: 'atlas-select-arrow' }));
      const utilityBar = h('div', { className: 'atlas-utility-bar' },
        h('div', { className: 'atlas-views-bar' },
          savedViewSelect,
          h(Button, {
            variant: 'ghost',
            size: 'sm',
            icon: Icon.Plus,
            disabled: operationLocked || !dataReady || Boolean(dataError),
            title: t('views.saveTitle'),
            onClick: () => setDialog({ type: 'saveView' }),
          }, t('views.save')),
          activeView ? h(IconButton, {
            icon: Icon.Trash,
            label: t('views.delete'),
            disabled: operationLocked,
            onClick: () => { void removeActiveView(); },
          }) : null),
        h('div', { className: 'atlas-utility-actions' },
          h(Button, {
            variant: 'secondary',
            size: 'sm',
            icon: Icon.Filter,
            className: cx('atlas-advanced-toggle', advancedCount > 0 ? 'is-active' : ''),
            disabled: operationLocked,
            'aria-expanded': advancedOpen,
            'aria-controls': 'atlas-advanced-panel',
            onClick: () => setAdvancedOpen(open => !open),
          }, `${t('filters.advanced')}${advancedCount > 0 ? ` (${advancedCount})` : ''}`),
          advancedCount > 0 ? h(Button, {
            variant: 'ghost',
            size: 'sm',
            icon: Icon.Close,
            disabled: operationLocked,
            onClick: clearAdvanced,
          }, t('filters.clear')) : null));

      const advancedPanel = advancedOpen
        ? h('div', {
          id: 'atlas-advanced-panel',
          className: 'atlas-advanced-panel',
          role: 'region',
          'aria-label': t('filters.advanced'),
        },
        h('div', { className: 'atlas-advanced-grid' },
          h('div', { className: 'atlas-advanced-field atlas-advanced-tags' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.tags')),
            h('span', { className: 'atlas-advanced-hint' }, t('filters.tagsHint')),
            tagOptions.length > 0
              ? h('div', { className: 'atlas-advanced-chips', role: 'group', 'aria-label': t('filters.tags') },
                tagOptions.map(tag => {
                  const pressed = advanced.tags.some(value => value.toLowerCase() === tag.toLowerCase());
                  return h('button', {
                    key: tag,
                    type: 'button',
                    className: cx('atlas-chip', pressed ? 'is-active' : ''),
                    'aria-pressed': pressed,
                    disabled: operationLocked,
                    onClick: () => toggleAdvancedTag(tag),
                  }, tag);
                }))
              : h('span', { className: 'atlas-advanced-empty' }, t('filters.noTags'))),
          h('label', { className: 'atlas-advanced-field' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.model')),
            h('div', { className: 'atlas-sort atlas-advanced-select' },
              h('select', {
                className: 'atlas-select',
                value: advanced.model,
                disabled: operationLocked,
                'aria-label': t('filters.model'),
                onChange: event => updateAdvanced({ model: event.target.value }),
              },
              h('option', { value: '' }, t('filters.anyModel')),
              modelOptions.map(name => h('option', { key: name, value: name }, name))),
              h(Icon.ChevronDown, { size: 14, className: 'atlas-select-arrow' }))),
          h('label', { className: 'atlas-advanced-field' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.preset')),
            h('div', { className: 'atlas-sort atlas-advanced-select' },
              h('select', {
                className: 'atlas-select',
                value: advanced.preset,
                disabled: operationLocked,
                'aria-label': t('filters.preset'),
                onChange: event => updateAdvanced({ preset: event.target.value }),
              },
              h('option', { value: '' }, t('filters.anyPreset')),
              presetOptions.map(name => h('option', { key: name, value: name }, name))),
              h(Icon.ChevronDown, { size: 14, className: 'atlas-select-arrow' }))),
          h('div', { className: 'atlas-advanced-field atlas-advanced-dates' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.date')),
            h('span', { className: 'atlas-advanced-hint' }, t('filters.dateHint')),
            h('div', {
              className: 'atlas-advanced-chips atlas-date-presets',
              role: 'group',
              'aria-label': t('filters.date'),
            }, DATE_PRESET_ORDER.map(preset => {
              const pressed = preset === ''
                ? advanced.datePreset === '' && !advanced.from && !advanced.to
                : advanced.datePreset === preset;
              return h('button', {
                key: preset || 'any',
                type: 'button',
                className: cx('atlas-chip', pressed ? 'is-active' : ''),
                'aria-pressed': pressed,
                disabled: operationLocked,
                onClick: () => updateAdvanced({ datePreset: preset, from: '', to: '' }),
              }, t(DATE_PRESET_KEYS[preset]));
            }))),
          h('label', { className: 'atlas-advanced-field' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.from')),
            h('input', {
              className: 'atlas-input',
              type: 'date',
              value: advanced.from,
              disabled: operationLocked,
              'aria-label': t('filters.from'),
              onChange: event => updateAdvanced({ from: event.target.value, datePreset: '' }),
            })),
          h('label', { className: 'atlas-advanced-field' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.to')),
            h('input', {
              className: 'atlas-input',
              type: 'date',
              value: advanced.to,
              disabled: operationLocked,
              'aria-label': t('filters.to'),
              onChange: event => updateAdvanced({ to: event.target.value, datePreset: '' }),
            })),
          h('label', { className: 'atlas-advanced-field' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.minTokens')),
            h('input', {
              className: 'atlas-input',
              type: 'number',
              min: '0',
              step: '1',
              inputMode: 'numeric',
              value: advanced.minTokens,
              disabled: operationLocked,
              'aria-label': t('filters.minTokens'),
              onChange: event => updateAdvanced({ minTokens: event.target.value }),
            })),
          h('label', { className: 'atlas-advanced-field' },
            h('span', { className: 'atlas-advanced-label' }, t('filters.maxTokens')),
            h('input', {
              className: 'atlas-input',
              type: 'number',
              min: '0',
              step: '1',
              inputMode: 'numeric',
              value: advanced.maxTokens,
              disabled: operationLocked,
              'aria-label': t('filters.maxTokens'),
              onChange: event => updateAdvanced({ maxTokens: event.target.value }),
            }))),
        h('div', { className: 'atlas-advanced-checks' },
          h('label', { className: 'atlas-advanced-check' },
            h('input', {
              type: 'checkbox',
              checked: advanced.needsMigration,
              disabled: operationLocked,
              onChange: event => updateAdvanced({ needsMigration: event.target.checked }),
            }),
            h('span', null, t('filters.needsMigration'))),
          h('label', { className: 'atlas-advanced-check' },
            h('input', {
              type: 'checkbox',
              checked: advanced.hasUnpriced,
              disabled: operationLocked,
              onChange: event => updateAdvanced({ hasUnpriced: event.target.checked }),
            }),
            h('span', null, t('filters.hasUnpriced')))),
        invalidTokenRange
          ? h('p', { className: 'atlas-advanced-error', role: 'status' }, t('filters.invalidRange'))
          : null)
        : null;

      const selectionBar = checkedRows.length > 0
        ? h('div', {
          className: 'atlas-selection-bar',
          role: 'region',
          'aria-label': t('bulk.barLabel'),
        },
        h('div', { className: 'atlas-selection-info' },
          h('span', { className: 'atlas-selection-mark', 'aria-hidden': 'true' }, h(Icon.Check, { size: 12 })),
          h('span', { className: 'atlas-selection-count', 'aria-live': 'polite' },
            t('bulk.title', { count: checkedRows.length }))),
        bulkProgress
          ? h('div', { className: 'atlas-selection-progress', role: 'status' },
            h('span', { className: 'atlas-spinner', 'aria-hidden': 'true' }),
            h('span', { className: 'atlas-selection-progress-label' }, bulkProgress.label),
            h('span', { className: 'atlas-selection-progress-fraction' },
              `${bulkProgress.done} / ${bulkProgress.total}`))
          : h('div', { className: 'atlas-selection-actions' },
            h(Button, {
              variant: 'secondary',
              size: 'sm',
              icon: Icon.Archive,
              disabled: operationLocked || activeCheckedCount === 0,
              onClick: () => { bulkArchiveRows(checkedRows.filter(row => !row.archived)); },
            }, t('bulk.archive', { count: activeCheckedCount })),
            h(Button, {
              variant: 'secondary',
              size: 'sm',
              icon: Icon.Trash,
              className: 'atlas-selection-delete',
              disabled: operationLocked,
              onClick: () => { openDeleteSessions(checkedRows); },
            }, t('bulk.delete', { count: checkedRows.length })),
            narrow
              ? h(IconButton, {
                icon: Icon.More,
                label: t('bulk.more'),
                disabled: operationLocked,
                onClick: event => openDetailFor(event.currentTarget),
              })
              : null,
            h(IconButton, {
              icon: Icon.Close,
              label: t('bulk.clear'),
              disabled: operationLocked,
              onClick: clearChecked,
            })))
        : null;

      const rowNodes = limitedRows.map(row => h(SessionRow, {
        key: row.id,
        row,
        t,
        locale,
        now,
        showWorkspace: !selectedWorkspace,
        selected: !bulkMode && inspectedRow !== null && inspectedRow.id === row.id,
        checked: checked.has(row.id),
        pending: pendingIds.has(row.id),
        disabled: operationLocked,
        onInspect: trigger => inspectRow(row, trigger),
        onOpen: () => actions.openSession(row.id),
        onToggleCheck: value => toggleRowChecked(row.id, value),
        onTogglePin: () => { togglePin(row); },
        onToggleArchive: () => { toggleArchive(row); },
      }));
      const moreNode = visibleRows.length > listLimit
        ? h('div', { className: 'atlas-more-wrap' },
          h(Button, {
            variant: 'ghost',
            onClick: () => setListLimit(previous => previous + LIST_BATCH),
          }, t('list.showMore', { count: visibleRows.length - listLimit })))
        : null;
      const contentNode = showContentSection
        ? h(ContentSection, {
          t,
          label: t(contentLabelKey),
          hits: contentHits,
          pending: contentPending,
          failed: contentFailed,
          tokens: rawTokens,
          inspectedId: !bulkMode && inspectedRow ? inspectedRow.id : null,
          onInspect: inspectRow,
        })
        : null;
      const listScroll = h('div', {
        className: 'atlas-list-scroll atlas-scroll',
        ref: listRef,
        role: 'region',
        'aria-label': t('list.label'),
      },
        loading
          ? h(SkeletonRows, { count: 6 })
          : h(Fragment, null,
            rowNodes,
            moreNode,
            contentNode,
            showEmpty && emptyProps ? h(EmptyState, { t, ...emptyProps }) : null));

      const mainSection = h('section', {
        className: 'atlas-main atlas-sheet',
        'aria-labelledby': scopeTitleId,
        'aria-busy': loading || operationLocked ? 'true' : undefined,
      }, scopeHead, metricsRow, usageStrip, syncBanner, dataBanner, busyBanner,
      toolbar, utilityBar, advancedPanel, selectionBar, listScroll);

      let inspectorContent = null;
      if (bulkMode) {
        inspectorContent = h(BulkInspector, {
          rows: checkedRows,
          t,
          progress: bulkProgress,
          busy: bulkBusy,
          systemBusy: scopeBusy !== null || addingWorkspace,
          showClose: narrow,
          closeRef: closeButtonRef,
          onClose: () => closeDetail(true),
          onPin: () => { bulkPinRows(checkedRows.filter(row => !row.archived && !row.pinned)); },
          onUnpin: () => { bulkUnpinRows(checkedRows.filter(row => row.pinned)); },
          onArchive: () => { bulkArchiveRows(checkedRows.filter(row => !row.archived)); },
          onRestore: () => { bulkRestoreRows(checkedRows.filter(row => row.archived)); },
          onDelete: () => { openDeleteSessions(checkedRows); },
          onClear: clearChecked,
          onTrash: () => { void moveRowsToTrash(checkedRows); },
          onExport: () => setDialog({ type: 'export', rowIds: checkedRows.map(row => row.id) }),
          onTagAdd: name => addTagsToSessions(checkedRows.map(row => row.id), name),
          onTagRemove: name => removeTagsFromSessions(checkedRows.map(row => row.id), name),
        });
      } else if (inspectedRow) {
        inspectorContent = h(SingleInspector, {
          row: inspectedRow,
          t,
          locale,
          now,
          pending: pendingIds.has(inspectedRow.id),
          systemBusy: operationLocked || addingWorkspace,
          showClose: narrow,
          closeRef: closeButtonRef,
          onClose: () => closeDetail(true),
          onOpen: () => actions.openSession(inspectedRow.id),
          onRename: () => openRenameSession(inspectedRow),
          onFork: () => { forkRow(inspectedRow); },
          onCopyId: () => { copyValue(inspectedRow.id, 'toast.sessionIdCopied'); },
          onPin: () => { togglePin(inspectedRow); },
          onArchive: () => { toggleArchive(inspectedRow); },
          onRestore: () => { toggleArchive(inspectedRow); },
          onDelete: () => { openDeleteSessions([inspectedRow]); },
          onTrash: () => { void moveRowsToTrash([inspectedRow]); },
          onExport: () => setDialog({ type: 'export', rowIds: [inspectedRow.id] }),
          tags: inspectedRow.tags || [],
          onAddTag: name => addTagsToSessions([inspectedRow.id], name),
          onRemoveTag: name => removeTagsFromSessions([inspectedRow.id], name),
          note: inspectedRow.note,
          onTogglePending: () => { void toggleRowPending(inspectedRow); },
          onSaveNote: text => saveNoteForRow(inspectedRow, text),
          onViewCollection: () => viewWorkspaceCollection(inspectedRow),
          canViewCollection: inspectedRow.workspaceId != null
            && inspectedRow.workspaceId !== normalizedScope,
          usageLoad: usageLoads[inspectedRow.id],
          customPrices,
        });
      } else {
        inspectorContent = h(InspectorEmpty, {
          t,
          showClose: narrow,
          closeRef: closeButtonRef,
          onClose: () => closeDetail(true),
        });
      }
      const inspectorAside = h('aside', {
        className: cx('atlas-inspector', 'atlas-sheet', detailOpen ? 'is-open' : ''),
        ref: inspectorRef,
        tabIndex: -1,
        'aria-label': t('inspector.label'),
      }, inspectorContent);

      const backdrop = narrow && detailOpen
        ? h('div', {
          className: 'atlas-drawer-backdrop',
          onClick: () => closeDetail(true),
          'aria-hidden': 'true',
        })
        : null;
      const toastNode = toast
        ? h(Toast, { toast, t, onDismiss: dismissToast, onAction: runToastAction })
        : null;

      return h(Fragment, null,
        h('style', { 'data-atlas-style': 'true' }, ATLAS_CSS),
        h('div', { className: 'atlas-page', ref: rootRef },
          topBar,
          h('div', { className: 'atlas-body' }, rail, mainSection, inspectorAside),
          backdrop,
          dialogNode,
          toastNode));
    }

    let ATLAS_CSS = String.raw`
/* ============================================================ foundations */

.atlas-page {
  --atlas-accent: var(--dsw-alias-button-info-fill, var(--dsw-alias-brand-primary));
  --atlas-ink: var(--dsw-alias-label-primary);
  --atlas-ink-2: var(--dsw-alias-label-secondary);
  --atlas-base: var(--dsw-alias-bg-base);
  --atlas-surface: var(--dsw-alias-bg-layer-1);
  --atlas-surface-2: var(--dsw-alias-bg-layer-2);
  --atlas-line: var(--dsw-alias-border-l2);
  --atlas-line-soft: var(--dsw-alias-border-l1);
  --atlas-line-strong: color-mix(in srgb, var(--atlas-ink) 22%, transparent);
  --atlas-accent-soft: color-mix(in srgb, var(--atlas-accent) 10%, transparent);
  --atlas-accent-softer: color-mix(in srgb, var(--atlas-accent) 6%, transparent);
  --atlas-hover: var(--dsw-alias-interactive-bg-hover, color-mix(in srgb, var(--atlas-ink) 6%, transparent));
  --atlas-selected: color-mix(in srgb, var(--atlas-accent) 9%, transparent);
  --atlas-success: var(--dsw-alias-state-success-primary);
  --atlas-warn: var(--dsw-alias-state-warn-primary);
  --atlas-danger: var(--dsw-alias-state-error-primary);
  --atlas-idle: var(--dsw-alias-state-idle-primary);
  --atlas-focus: color-mix(in srgb, var(--atlas-accent) 55%, transparent);
  --atlas-focus-soft: color-mix(in srgb, var(--atlas-accent) 18%, transparent);
  --atlas-shadow-color: color-mix(in srgb, var(--atlas-ink) 15%, transparent);
  --atlas-quiet-shadow: color-mix(in srgb, var(--atlas-ink) 5%, transparent);
  --atlas-on-accent: var(--dsw-alias-label-on-color, var(--atlas-base));
  --atlas-menu-bg: var(--dsw-specific-menu, var(--atlas-surface));
  --atlas-ui: var(--dsw-font-family, -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Microsoft YaHei', sans-serif);
  --atlas-brand: var(--dsw-font-family-brand, 'Montserrat', var(--atlas-ui));
  --atlas-code: var(--ds-font-family-code, 'SF Mono', 'JetBrains Mono', Consolas, 'Liberation Mono', Menlo, monospace);
  --atlas-ease: var(--ds-ease-in-out, cubic-bezier(0.4, 0, 0.2, 1));
  position: relative;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  box-sizing: border-box;
  font-family: var(--atlas-ui);
  font-size: 14px;
  line-height: 1.5;
  color: var(--atlas-ink);
  background: var(--atlas-base);
  container-type: inline-size;
  container-name: atlaspage;
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

.atlas-page,
.atlas-page *,
.atlas-page *::before,
.atlas-page *::after {
  box-sizing: border-box;
}

.atlas-page::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background:
    radial-gradient(560px 230px at 10% -6%, color-mix(in srgb, var(--atlas-accent) 10%, transparent), transparent 70%),
    radial-gradient(500px 210px at 94% -8%, color-mix(in srgb, var(--atlas-warn) 7%, transparent), transparent 72%);
}

:where(.atlas-page) :where(button, input, select) {
  font: inherit;
  color: inherit;
}

:where(.atlas-page) button {
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
}

:where(.atlas-page) button:disabled {
  cursor: default;
}

:where(.atlas-page) :where(button, input, select):focus-visible {
  outline: 2px solid var(--atlas-focus);
  outline-offset: 2px;
}

.atlas-page :where(button, a, input, select, [tabindex]):focus:not(:focus-visible) {
  outline: none;
}

.atlas-page ::selection {
  background: color-mix(in srgb, var(--atlas-accent) 22%, transparent);
}

.atlas-mark {
  display: block;
  flex: none;
}

.atlas-visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.atlas-scroll {
  scrollbar-width: thin;
  scrollbar-color: var(--atlas-line) transparent;
}

/* ================================================================ controls */

.atlas-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 34px;
  padding: 0 12px;
  border: 1px solid transparent;
  border-radius: 10px;
  background: transparent;
  color: var(--atlas-ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: -0.005em;
  white-space: nowrap;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease, opacity 0.16s ease;
}

.atlas-btn > svg {
  flex: none;
}

.atlas-btn-label {
  overflow: hidden;
  text-overflow: ellipsis;
}

.atlas-btn-sm {
  height: 30px;
  padding: 0 10px;
  border-radius: 9px;
  font-size: 12px;
}

.atlas-btn-block {
  width: 100%;
}

.atlas-btn-primary {
  background: var(--dsw-alias-button-primary-fill, var(--atlas-ink));
  color: var(--dsw-alias-label-primary-foreground, var(--atlas-base));
  border-color: transparent;
}

.atlas-btn-secondary {
  background: transparent;
  color: var(--atlas-ink);
  border-color: var(--atlas-line);
}

.atlas-btn-ghost {
  background: transparent;
  color: var(--atlas-ink-2);
  border-color: transparent;
}

.atlas-btn-danger {
  background: var(--atlas-danger);
  color: var(--atlas-on-accent);
  border-color: transparent;
}

@media (hover: hover) {
  .atlas-btn:not(:disabled):hover {
    background: var(--atlas-hover);
  }

  .atlas-btn-primary:not(:disabled):hover {
    background: var(--dsw-alias-button-primary-hover, color-mix(in srgb, var(--atlas-ink) 86%, var(--atlas-base)));
  }

  .atlas-btn-secondary:not(:disabled):hover {
    background: var(--atlas-hover);
  }

  .atlas-btn-ghost:not(:disabled):hover {
    background: var(--atlas-hover);
    color: var(--atlas-ink);
  }

  .atlas-btn-danger:not(:disabled):hover {
    background: color-mix(in srgb, var(--atlas-danger) 86%, var(--atlas-base));
  }
}

.atlas-btn:disabled {
  opacity: 0.45;
}

.atlas-icon-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 30px;
  height: 30px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--atlas-ink-2);
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}

@media (hover: hover) {
  .atlas-icon-btn:not(:disabled):hover {
    background: var(--atlas-hover);
    color: var(--atlas-ink);
  }
}

.atlas-icon-btn.is-danger {
  color: var(--atlas-danger);
}

.atlas-icon-btn:disabled {
  opacity: 0.42;
}

.atlas-spinner {
  display: inline-block;
  flex: none;
  width: 14px;
  height: 14px;
  border: 1.5px solid currentColor;
  border-right-color: transparent;
  border-radius: 50%;
  animation: atlas-spin 0.8s linear infinite;
}

.atlas-check {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 16px;
  height: 16px;
  cursor: pointer;
}

.atlas-check input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  opacity: 0;
  cursor: pointer;
}

.atlas-check-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1.5px solid var(--atlas-line-strong);
  border-radius: 5px;
  background: transparent;
  color: transparent;
  transition: background-color 0.14s ease, border-color 0.14s ease, color 0.14s ease, box-shadow 0.14s ease;
}

.atlas-check-box.is-indeterminate {
  color: var(--atlas-accent);
  border-color: var(--atlas-accent);
  background: var(--atlas-accent-soft);
}

.atlas-check input:checked + .atlas-check-box {
  color: var(--atlas-on-accent);
  border-color: var(--atlas-accent);
  background: var(--atlas-accent);
}

.atlas-check input:focus-visible + .atlas-check-box {
  box-shadow: 0 0 0 3px var(--atlas-focus-soft);
}

@media (hover: hover) {
  .atlas-check:not(.is-disabled):hover .atlas-check-box {
    border-color: var(--atlas-accent);
  }
}

.atlas-check.is-disabled {
  opacity: 0.45;
}

.atlas-check.is-disabled,
.atlas-check.is-disabled input {
  cursor: default;
}

.atlas-dot {
  display: inline-block;
  flex: none;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--atlas-idle);
}

.atlas-dot.is-running {
  background: var(--atlas-success);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--atlas-success) 18%, transparent);
  animation: atlas-pulse 2.8s ease-in-out infinite;
}

.atlas-dot.is-waiting {
  background: var(--atlas-warn);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--atlas-warn) 16%, transparent);
}

.atlas-dot.is-failed {
  background: var(--atlas-danger);
}

.atlas-dot.is-unread {
  background: var(--atlas-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--atlas-accent) 14%, transparent);
}

.atlas-dot.is-archived {
  background: transparent;
  box-shadow: inset 0 0 0 1.5px var(--atlas-idle);
}

.atlas-tone-accent {
  --atlas-tone-bg: color-mix(in srgb, var(--atlas-accent) 13%, transparent);
  --atlas-tone-fg: var(--atlas-accent);
}

.atlas-tone-amber {
  --atlas-tone-bg: color-mix(in srgb, var(--atlas-warn) 18%, transparent);
  --atlas-tone-fg: color-mix(in srgb, var(--atlas-warn) 42%, var(--atlas-ink));
}

.atlas-tone-green {
  --atlas-tone-bg: color-mix(in srgb, var(--atlas-success) 15%, transparent);
  --atlas-tone-fg: color-mix(in srgb, var(--atlas-success) 42%, var(--atlas-ink));
}

.atlas-tone-rose {
  --atlas-tone-bg: color-mix(in srgb, var(--atlas-danger) 13%, transparent);
  --atlas-tone-fg: color-mix(in srgb, var(--atlas-danger) 44%, var(--atlas-ink));
}

.atlas-tone-neutral {
  --atlas-tone-bg: color-mix(in srgb, var(--atlas-ink) 7%, transparent);
  --atlas-tone-fg: var(--atlas-ink-2);
}

.atlas-tone-dot {
  display: inline-block;
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--atlas-idle);
}

.atlas-tone-dot.is-accent { background: var(--atlas-accent); }
.atlas-tone-dot.is-amber { background: var(--atlas-warn); }
.atlas-tone-dot.is-green { background: var(--atlas-success); }
.atlas-tone-dot.is-rose { background: var(--atlas-danger); }
.atlas-tone-dot.is-neutral { background: var(--atlas-ink-2); }

.atlas-tag {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 22px;
  padding: 0 8px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 999px;
  background: transparent;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1;
  white-space: nowrap;
}

.atlas-tag.is-status {
  padding-left: 7px;
}

.atlas-tag.is-accent {
  color: var(--atlas-accent);
  border-color: color-mix(in srgb, var(--atlas-accent) 24%, transparent);
  background: var(--atlas-accent-softer);
}

.atlas-tag.is-warning {
  color: color-mix(in srgb, var(--atlas-warn) 44%, var(--atlas-ink));
  border-color: color-mix(in srgb, var(--atlas-warn) 24%, transparent);
  background: color-mix(in srgb, var(--atlas-warn) 10%, transparent);
}

.atlas-tag svg {
  flex: none;
}

.atlas-tag .atlas-dot {
  width: 6px;
  height: 6px;
  box-shadow: none;
  animation: none;
}

/* ================================================================ top bar */

.atlas-top {
  flex: none;
  width: 100%;
  max-width: 1360px;
  margin: 0 auto;
  padding: calc(20px + var(--dsh-frame-top-clearance, 0px)) clamp(16px, 2.8cqw, 34px) 16px;
  display: grid;
  grid-template-columns: auto minmax(180px, 420px) minmax(0, 1fr) auto;
  grid-template-areas: 'brand search . actions';
  align-items: center;
  column-gap: 18px;
  row-gap: 12px;
}

.atlas-brand {
  grid-area: brand;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.atlas-brand-text {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.atlas-wordmark {
  font-family: var(--atlas-brand);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--atlas-ink);
  white-space: nowrap;
}

.atlas-tagline {
  font-size: 11.5px;
  line-height: 1.3;
  color: var(--atlas-ink-2);
  white-space: nowrap;
}

.atlas-search-wrap {
  grid-area: search;
  position: relative;
  width: 100%;
  max-width: 420px;
  min-width: 0;
}

.atlas-search {
  display: flex;
  align-items: center;
  width: 100%;
  max-width: none;
  height: 38px;
  min-width: 0;
  border: 1px solid var(--atlas-line);
  border-radius: 12px;
  background: color-mix(in srgb, var(--atlas-surface) 86%, transparent);
  transition: border-color 0.16s ease, box-shadow 0.16s ease, background-color 0.16s ease;
}

.atlas-search:focus-within {
  border-color: color-mix(in srgb, var(--atlas-accent) 55%, var(--atlas-line));
  background: var(--atlas-surface);
  box-shadow: 0 0 0 3px var(--atlas-focus-soft);
}

.atlas-search-icon {
  flex: none;
  margin: 0 8px 0 12px;
  color: var(--atlas-ink-2);
  opacity: 0.85;
}

.atlas-search-input {
  flex: 1;
  min-width: 0;
  height: 100%;
  padding: 0 6px 0 0;
  border: 0;
  outline: none;
  background: transparent;
  color: var(--atlas-ink);
  font-size: 13.5px;
  line-height: 1.4;
}

.atlas-search-input::-webkit-search-cancel-button,
.atlas-search-input::-webkit-search-decoration {
  display: none;
}

.atlas-search-input::placeholder {
  color: var(--atlas-ink-2);
  opacity: 0.72;
}

.atlas-search-input:focus-visible {
  outline: none;
}

.atlas-search-clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 26px;
  height: 26px;
  margin-right: 5px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--atlas-ink-2);
}

@media (hover: hover) {
  .atlas-search-clear:not(:disabled):hover {
    background: var(--atlas-hover);
    color: var(--atlas-ink);
  }
}

.atlas-top-actions {
  grid-area: actions;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px 8px;
  min-width: 0;
}

.atlas-top-actions .atlas-btn {
  height: 38px;
  border-radius: 12px;
}

/* ========================================================== frame + rail */

.atlas-body {
  flex: 1;
  width: 100%;
  max-width: 1360px;
  min-width: 0;
  min-height: 0;
  margin: 0 auto;
  padding: 0 clamp(16px, 2.8cqw, 34px) 22px;
  display: grid;
  grid-template-columns: 204px minmax(0, 1fr) 296px;
  column-gap: 16px;
  align-items: stretch;
}

.atlas-rail {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  padding-top: 4px;
}

.atlas-rail-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  padding: 2px 2px 8px 6px;
  min-height: 34px;
}

.atlas-rail-title {
  margin: 0;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-rail-head .atlas-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 8px;
}

.atlas-rail-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 2px 4px 8px 0;
  overscroll-behavior: contain;
}

.atlas-rail-items {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.atlas-rail-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  height: 38px;
  padding: 0 8px 0 6px;
  border: 1px solid transparent;
  border-radius: 11px;
  background: transparent;
  color: var(--atlas-ink-2);
  font-size: 13px;
  font-weight: 400;
  line-height: 1.3;
  text-align: left;
  transition: background-color 0.16s ease, color 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}

@media (hover: hover) {
  .atlas-rail-item:not(:disabled):hover {
    background: var(--atlas-hover);
    color: var(--atlas-ink);
  }
}

.atlas-rail-item.is-active {
  border-color: color-mix(in srgb, var(--atlas-accent) 18%, transparent);
  background: color-mix(in srgb, var(--atlas-accent) 10%, transparent);
  color: var(--atlas-ink);
  font-weight: 500;
}

.atlas-rail-item:disabled {
  opacity: 0.58;
}

.atlas-rail-mono {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
  font-family: var(--atlas-brand);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  background: var(--atlas-tone-bg, var(--atlas-accent-soft));
  color: var(--atlas-tone-fg, var(--atlas-ink-2));
}

.atlas-rail-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-rail-live {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--atlas-success);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--atlas-success) 16%, transparent);
}

.atlas-rail-count {
  flex: none;
  min-width: 14px;
  text-align: right;
  font-size: 11.5px;
  line-height: 1;
  color: var(--atlas-ink-2);
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
}

.atlas-rail-sep {
  flex: none;
  height: 1px;
  margin: 7px 8px;
  background: var(--atlas-line-soft);
}

.atlas-rail-skeleton {
  display: flex;
  align-items: center;
  gap: 9px;
  height: 38px;
  padding: 0 8px 0 6px;
}

.atlas-rail-skel-tile {
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 8px;
}

.atlas-rail-skel-label {
  width: 58%;
  height: 11px;
}

.atlas-sheet {
  background: var(--atlas-surface);
  border: 1px solid var(--atlas-line);
  border-radius: 20px;
  box-shadow: 0 1px 2px var(--atlas-quiet-shadow), 0 26px 64px -38px var(--atlas-shadow-color);
}

/* ================================================================ main */

.atlas-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow: visible;
}

.atlas-main-head {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px 16px;
  padding: 20px 22px 0;
}

.atlas-scope {
  display: flex;
  align-items: center;
  gap: 13px;
  flex: 1 1 260px;
  min-width: 0;
}

.atlas-seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 44px;
  height: 44px;
  border-radius: 14px;
  font-family: var(--atlas-brand);
  font-size: 18px;
  font-weight: 500;
  line-height: 1;
  background: var(--atlas-tone-bg, var(--atlas-accent-soft));
  color: var(--atlas-tone-fg, var(--atlas-accent));
}

.atlas-scope-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.atlas-kicker {
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-scope-title {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  font-size: 24px;
  font-weight: 600;
  line-height: 1.25;
  letter-spacing: -0.025em;
  color: var(--atlas-ink);
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.atlas-scope-title:focus-visible {
  outline: 2px solid var(--atlas-focus);
  outline-offset: 4px;
  border-radius: 6px;
}

.atlas-scope-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
  line-height: 1.5;
  color: var(--atlas-ink-2);
}

.atlas-scope-path {
  max-width: min(100%, 420px);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-family: var(--atlas-code);
  font-size: 11.5px;
}

.atlas-meta-sep {
  flex: none;
  opacity: 0.45;
}

.atlas-scope-actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
}

.atlas-scope-actions .atlas-btn {
  height: 36px;
}

.atlas-scope-menu-wrap {
  position: relative;
  display: inline-flex;
}

.atlas-scope-menu-wrap .atlas-icon-btn {
  width: 36px;
  height: 36px;
  border-color: var(--atlas-line);
  border-radius: 11px;
}

.atlas-metrics {
  display: grid;
  flex: none;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 18px 22px 0;
  border-top: 1px solid var(--atlas-line-soft);
  border-bottom: 1px solid var(--atlas-line-soft);
}

.atlas-metric {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 12px 0 13px;
}

.atlas-metric + .atlas-metric {
  padding-left: 18px;
  border-left: 1px solid var(--atlas-line-soft);
}

.atlas-metric-label {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-metric.is-running .atlas-metric-label::before {
  content: '';
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--atlas-success);
}

.atlas-metric-value {
  font-family: var(--atlas-brand);
  font-size: 24px;
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.03em;
  color: var(--atlas-ink);
  font-variant-numeric: tabular-nums;
}

.atlas-usage-strip {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 18px;
  margin: 10px 22px 0;
  padding: 9px 12px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 12px;
  background: color-mix(in srgb, var(--atlas-accent) 4%, var(--atlas-surface));
  color: var(--atlas-ink-2);
  font-size: 12px;
  line-height: 1.4;
}

.atlas-usage-strip-item {
  display: inline-flex;
  align-items: baseline;
  gap: 7px;
  min-width: 0;
}

.atlas-usage-strip-label {
  font-size: 9.5px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
  white-space: nowrap;
}

.atlas-usage-strip-value {
  font-family: var(--atlas-brand);
  font-size: 15px;
  font-weight: 500;
  line-height: 1.2;
  color: var(--atlas-ink);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.atlas-usage-strip-note {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  color: var(--atlas-ink-2);
  opacity: 0.8;
}

.atlas-usage-strip-spacer {
  flex: 1 1 auto;
}

.atlas-price-trigger {
  flex: none;
  margin-left: auto;
}

.atlas-price-trigger .atlas-btn-label {
  white-space: nowrap;
}

.atlas-banner,
.atlas-progress-banner {
  display: flex;
  flex: none;
  align-items: flex-start;
  gap: 8px;
  margin: 12px 22px 0;
  padding: 8px 10px;
  border-radius: 10px;
  font-size: 12px;
  line-height: 1.5;
}

.atlas-banner {
  background: color-mix(in srgb, var(--atlas-warn) 12%, transparent);
  color: color-mix(in srgb, var(--atlas-warn) 38%, var(--atlas-ink));
}

.atlas-banner svg {
  flex: none;
  margin-top: 2px;
}

.atlas-progress-banner {
  align-items: center;
  background: var(--atlas-accent-softer);
  color: var(--atlas-ink-2);
}

.atlas-toolbar {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 22px;
  border-bottom: 1px solid var(--atlas-line-soft);
}

.atlas-chips {
  display: flex;
  align-items: center;
  gap: 3px;
  min-width: 0;
  overflow-x: auto;
  padding: 2px;
  scrollbar-width: none;
}

.atlas-chips::-webkit-scrollbar {
  display: none;
}

.atlas-chip {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 6px;
  height: 29px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 9px;
  background: transparent;
  color: var(--atlas-ink-2);
  font-size: 12.5px;
  line-height: 1;
  white-space: nowrap;
  transition: background-color 0.16s ease, color 0.16s ease, opacity 0.16s ease;
}

@media (hover: hover) {
  .atlas-chip:not(:disabled):not(.is-active):hover {
    background: var(--atlas-hover);
    color: var(--atlas-ink);
  }
}

.atlas-chip.is-active {
  background: var(--atlas-ink);
  color: var(--atlas-base);
  font-weight: 500;
}

.atlas-chip:disabled {
  opacity: 0.5;
}

.atlas-chip-count {
  font-size: 10.5px;
  line-height: 1;
  opacity: 0.55;
  font-variant-numeric: tabular-nums;
}

.atlas-chip.is-active .atlas-chip-count {
  opacity: 0.7;
}

.atlas-toolbar-end {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
}

.atlas-select-all {
  margin-right: 1px;
}

.atlas-sort {
  position: relative;
  display: inline-flex;
  align-items: center;
}

.atlas-select {
  appearance: none;
  -webkit-appearance: none;
  height: 30px;
  padding: 0 26px 0 10px;
  border: 1px solid var(--atlas-line);
  border-radius: 9px;
  background: transparent;
  color: var(--atlas-ink-2);
  font-size: 12.5px;
  line-height: 1;
  cursor: pointer;
}

.atlas-select:focus-visible {
  outline: none;
  border-color: color-mix(in srgb, var(--atlas-accent) 55%, var(--atlas-line));
  box-shadow: 0 0 0 3px var(--atlas-focus-soft);
}

.atlas-select:disabled {
  opacity: 0.52;
  cursor: default;
}

.atlas-select-arrow {
  position: absolute;
  right: 8px;
  pointer-events: none;
  color: var(--atlas-ink-2);
}

.atlas-selection-bar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  margin: 12px 22px 0;
  padding: 8px 9px 8px 11px;
  border: 1px solid color-mix(in srgb, var(--atlas-accent) 20%, var(--atlas-line-soft));
  border-radius: 12px;
  background: var(--atlas-accent-softer);
  color: var(--atlas-ink-2);
  font-size: 12px;
  line-height: 1.4;
}

.atlas-selection-info {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.atlas-selection-mark {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  background: var(--atlas-accent);
  color: var(--atlas-on-accent);
}

.atlas-selection-count {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12.5px;
  font-weight: 500;
  color: var(--atlas-ink);
}

.atlas-selection-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 6px;
  min-width: 0;
}

.atlas-btn.atlas-selection-delete {
  color: var(--atlas-danger);
  border-color: color-mix(in srgb, var(--atlas-danger) 30%, var(--atlas-line));
}

@media (hover: hover) {
  .atlas-btn.atlas-selection-delete:not(:disabled):hover {
    background: color-mix(in srgb, var(--atlas-danger) 8%, transparent);
    color: var(--atlas-danger);
  }
}

.atlas-selection-progress {
  display: flex;
  flex: 1 1 160px;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  min-width: 0;
  color: var(--atlas-ink-2);
}

.atlas-selection-progress-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-selection-progress-fraction {
  flex: none;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

/* ================================================================= list */

.atlas-list-scroll {
  flex: 1;
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  padding: 8px 14px 14px;
  border-radius: 0 0 19px 19px;
  overscroll-behavior: contain;
}

.atlas-row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 8px 6px;
  border-radius: 12px;
  transition: background-color 0.14s ease;
}

.atlas-row + .atlas-row::before {
  content: '';
  position: absolute;
  top: 0;
  right: 8px;
  left: 34px;
  height: 1px;
  background: var(--atlas-line-soft);
  pointer-events: none;
}

@media (hover: hover) {
  .atlas-row:hover {
    background: var(--atlas-hover);
  }

  .atlas-row:hover .atlas-row-time {
    display: none;
  }

  .atlas-row:hover .atlas-row-quick {
    display: inline-flex;
  }
}

.atlas-row:focus-within .atlas-row-time {
  display: none;
}

.atlas-row:focus-within .atlas-row-quick {
  display: inline-flex;
}

.atlas-row.is-selected {
  background: var(--atlas-selected);
  box-shadow: inset 2px 0 0 var(--atlas-accent);
}

.atlas-row.is-archived .atlas-row-title {
  color: var(--atlas-ink-2);
}

.atlas-row-check {
  margin-left: 2px;
}

.atlas-row-main {
  display: flex;
  flex: 1;
  flex-direction: column;
  align-items: stretch;
  gap: 3px;
  min-width: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  text-align: left;
}

.atlas-row-main:focus-visible {
  border-radius: 6px;
  outline-offset: 3px;
}

.atlas-row-titleline {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.atlas-row-title {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--atlas-ink);
}

.atlas-row-pin {
  flex: none;
  color: var(--atlas-accent);
}

.atlas-row-flag {
  flex: none;
  padding: 0 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--atlas-warn) 14%, transparent);
  color: color-mix(in srgb, var(--atlas-warn) 44%, var(--atlas-ink));
  font-size: 10px;
  line-height: 1.65;
  white-space: nowrap;
}

.atlas-row-meta {
  display: flex;
  align-items: center;
  gap: 5px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--atlas-ink-2);
}

.atlas-row-ws {
  display: inline-flex;
  align-items: center;
  flex: 0 1 auto;
  gap: 5px;
  min-width: 0;
}

.atlas-row-ws-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-row-id {
  flex: none;
  font-family: var(--atlas-code);
  font-size: 10.5px;
  letter-spacing: 0.02em;
  opacity: 0.8;
}

.atlas-row-usage {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  font-variant-numeric: tabular-nums;
}

.atlas-row-usage-tokens {
  white-space: nowrap;
}

.atlas-row-usage-sep {
  opacity: 0.55;
}

.atlas-row-usage-cost {
  color: var(--atlas-ink);
  font-weight: 500;
  white-space: nowrap;
}

.atlas-row-state {
  flex: none;
  font-size: 11px;
}

.atlas-row-state.is-waiting {
  color: color-mix(in srgb, var(--atlas-warn) 46%, var(--atlas-ink));
}

.atlas-row-state.is-failed {
  color: var(--atlas-danger);
}

.atlas-row-side {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: flex-end;
  min-width: 84px;
}

.atlas-row-time {
  padding-right: 2px;
  white-space: nowrap;
  font-size: 11px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
  font-variant-numeric: tabular-nums;
}

.atlas-row-quick {
  display: none;
  align-items: center;
  gap: 1px;
}

.atlas-row-action.atlas-icon-btn {
  width: 26px;
  height: 26px;
  border-radius: 8px;
}

.atlas-row-action.is-on {
  color: var(--atlas-accent);
}

.atlas-row-action.is-danger:not(:disabled):hover {
  background: color-mix(in srgb, var(--atlas-danger) 9%, transparent);
  color: var(--atlas-danger);
}

.atlas-more-wrap {
  display: flex;
  justify-content: center;
  padding: 8px 0 4px;
}

.atlas-hits {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid var(--atlas-line-soft);
}

.atlas-list-scroll > .atlas-hits:first-child {
  margin-top: 0;
  padding-top: 4px;
  border-top: 0;
}

.atlas-hits-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 2px 8px 6px;
}

.atlas-hits-title {
  margin: 0;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-hits-count {
  font-size: 11px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
  opacity: 0.8;
}

.atlas-hits-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 8px 6px;
  font-size: 12px;
  line-height: 1.5;
  color: var(--atlas-ink-2);
}

.atlas-hits-message.is-error {
  color: var(--atlas-danger);
}

.atlas-hit {
  display: flex;
  flex-direction: column;
  gap: 4px;
  width: 100%;
  padding: 9px 8px;
  border: 0;
  border-radius: 11px;
  background: transparent;
  color: var(--atlas-ink);
  text-align: left;
  transition: background-color 0.14s ease;
}

@media (hover: hover) {
  .atlas-hit:hover {
    background: var(--atlas-hover);
  }
}

.atlas-hit.is-selected {
  background: var(--atlas-selected);
  box-shadow: inset 2px 0 0 var(--atlas-accent);
}

.atlas-hit-head {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

.atlas-hit-title {
  flex: 0 1 auto;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--atlas-ink);
}

.atlas-hit-where {
  flex: 0 1 auto;
  min-width: 0;
  margin-left: auto;
  padding-left: 10px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
  opacity: 0.85;
}

.atlas-hit-snippet {
  display: -webkit-box;
  overflow: hidden;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--atlas-ink-2);
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.atlas-hit-mark {
  padding: 0 2px;
  border-radius: 4px;
  background: color-mix(in srgb, var(--atlas-warn) 26%, transparent);
  color: var(--atlas-ink);
}

/* ================================================================ empty */

.atlas-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 46px 20px 52px;
  text-align: center;
}

.atlas-empty-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 54px;
  height: 54px;
  margin-bottom: 16px;
  border-radius: 18px;
  background: var(--atlas-accent-soft);
  color: var(--atlas-accent);
}

.atlas-empty-title {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  line-height: 1.45;
  letter-spacing: -0.01em;
  color: var(--atlas-ink);
}

.atlas-empty-body {
  max-width: 360px;
  margin: 6px 0 0;
  font-size: 12.5px;
  line-height: 1.65;
  color: var(--atlas-ink-2);
}

.atlas-empty-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 8px;
  margin-top: 18px;
}

.atlas-empty-inspector {
  padding: 36px 8px 20px;
}

/* ============================================================= skeleton */

.atlas-skel {
  display: block;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    var(--atlas-line-soft) 0%,
    color-mix(in srgb, var(--atlas-ink) 9%, transparent) 45%,
    var(--atlas-line-soft) 90%
  );
  background-size: 220% 100%;
  animation: atlas-shimmer 1.7s linear infinite;
}

.atlas-skeleton-list {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.atlas-skeleton-row {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 56px;
  padding: 8px;
}

.atlas-skel-check {
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 5px;
}

.atlas-skel-group {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.atlas-skel-title {
  height: 12px;
  max-width: 100%;
}

.atlas-skel-meta {
  width: 32%;
  height: 10px;
  opacity: 0.7;
}

.atlas-skel-time {
  flex: none;
  width: 44px;
  height: 10px;
}

`;

    ATLAS_CSS += String.raw`
/* ============================================================== inspector */

.atlas-inspector {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  overflow-y: auto;
  padding: 20px 20px 24px;
  color: var(--atlas-ink);
  scrollbar-width: thin;
  scrollbar-color: var(--atlas-line) transparent;
}

.atlas-inspector:focus {
  outline: none;
}

.atlas-inspector-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex: none;
  gap: 10px;
  min-height: 28px;
  margin-bottom: 8px;
}

.atlas-close-detail {
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.atlas-inspector-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: var(--atlas-ink);
  overflow-wrap: anywhere;
}

.atlas-tags {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
}

.atlas-inspector-note {
  margin: 12px 0 0;
  font-size: 12px;
  line-height: 1.65;
  color: var(--atlas-ink-2);
}

.atlas-inspector > .atlas-btn-block {
  margin-top: 14px;
}

.atlas-action-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 14px;
}

.atlas-action-grid .atlas-btn {
  justify-content: flex-start;
  width: 100%;
}

.atlas-quiet,
.atlas-quiet-danger {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  margin-top: 8px;
  padding: 8px 10px;
  border: 0;
  border-radius: 10px;
  background: transparent;
  text-align: left;
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  transition: background-color 0.16s ease, opacity 0.16s ease;
}

.atlas-quiet {
  color: var(--atlas-ink-2);
}

.atlas-quiet-danger {
  color: var(--atlas-danger);
}

.atlas-quiet svg,
.atlas-quiet-danger svg {
  flex: none;
}

@media (hover: hover) {
  .atlas-quiet:not(:disabled):hover {
    background: var(--atlas-hover);
  }

  .atlas-quiet-danger:not(:disabled):hover {
    background: color-mix(in srgb, var(--atlas-danger) 9%, transparent);
  }
}

.atlas-quiet:disabled,
.atlas-quiet-danger:disabled {
  opacity: 0.5;
}

.atlas-quiet-sep {
  height: 1px;
  margin-top: 10px;
  background: var(--atlas-line-soft);
}

.atlas-inspector-section {
  flex: none;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--atlas-line-soft);
}

.atlas-section-title {
  margin: 0 0 11px;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-inspector-workspace {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  min-width: 0;
}

.atlas-mono-tile {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: var(--atlas-tone-bg, var(--atlas-accent-soft));
  color: var(--atlas-tone-fg, var(--atlas-accent));
  font-family: var(--atlas-brand);
  font-size: 13px;
  font-weight: 500;
  line-height: 1;
}

.atlas-inspector-workspace-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.atlas-inspector-workspace-name {
  font-size: 13.5px;
  font-weight: 500;
  line-height: 1.45;
  color: var(--atlas-ink);
  overflow-wrap: anywhere;
}

.atlas-path {
  font-family: var(--atlas-code);
  font-size: 11px;
  line-height: 1.55;
  color: var(--atlas-ink-2);
  overflow-wrap: anywhere;
}

.atlas-link-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 10px;
  padding: 4px 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--atlas-accent);
  font-size: 12px;
  font-weight: 500;
  line-height: 1.4;
  text-align: left;
}

.atlas-link-btn svg {
  flex: none;
}

@media (hover: hover) {
  .atlas-link-btn:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}

.atlas-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.atlas-info-row {
  display: grid;
  grid-template-columns: 92px minmax(0, 1fr);
  column-gap: 10px;
  align-items: start;
  padding: 6px 0;
}

.atlas-info-label {
  font-size: 11.5px;
  line-height: 1.6;
  color: var(--atlas-ink-2);
}

.atlas-info-value {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
  min-width: 0;
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--atlas-ink);
}

.atlas-info-strong {
  font-weight: 500;
}

.atlas-info-sub {
  font-size: 11px;
  line-height: 1.5;
  color: var(--atlas-ink-2);
}

.atlas-usage-summary {
  display: flex;
  flex-wrap: wrap;
  align-items: stretch;
  gap: 8px;
}

.atlas-usage-summary-block {
  display: flex;
  flex: 1 1 130px;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 12px;
  background: color-mix(in srgb, var(--atlas-surface-2) 55%, transparent);
}

.atlas-usage-summary-label {
  font-size: 10.5px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
}

.atlas-usage-total-value,
.atlas-usage-cost-value {
  color: var(--atlas-ink);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.atlas-usage-cost-value {
  white-space: nowrap;
}

.atlas-usage-cost-muted {
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--atlas-ink-2);
}

.atlas-usage-buckets {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px 10px;
  margin-top: 10px;
}

.atlas-usage-bucket {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
  padding: 7px 9px;
  border-radius: 9px;
  background: var(--atlas-hover);
}

.atlas-usage-bucket-label {
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--atlas-ink-2);
}

.atlas-usage-bucket-value {
  color: var(--atlas-ink);
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.atlas-usage-models-wrap {
  margin-top: 12px;
}

.atlas-usage-models-title {
  margin-bottom: 5px;
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--atlas-ink-2);
}

.atlas-usage-models {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.atlas-usage-model {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 4px 8px;
  padding: 7px 9px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 9px;
}

.atlas-usage-model-route {
  display: flex;
  flex: 1 1 130px;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.atlas-usage-model-provider {
  font-size: 10.5px;
  line-height: 1.45;
  color: var(--atlas-ink-2);
  overflow-wrap: anywhere;
}

.atlas-usage-model-numbers {
  display: inline-flex;
  flex: none;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 8px;
  font-variant-numeric: tabular-nums;
}

.atlas-usage-model-tokens {
  font-size: 11px;
  color: var(--atlas-ink-2);
}

.atlas-usage-model-cost {
  color: var(--atlas-ink);
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
}

.atlas-usage-note {
  margin: 10px 0 0;
  font-size: 11px;
  line-height: 1.6;
  color: var(--atlas-ink-2);
  overflow-wrap: anywhere;
}

.atlas-code {
  max-width: 100%;
  padding: 1px 5px;
  border-radius: 6px;
  background: var(--atlas-hover);
  color: var(--atlas-ink-2);
  font-family: var(--atlas-code);
  font-size: 11.5px;
  line-height: 1.55;
}

.atlas-code-wrap {
  overflow-wrap: anywhere;
  word-break: break-word;
}

.atlas-bulk-summary {
  margin-top: 12px;
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--atlas-ink-2);
}

.atlas-bulk-list {
  display: flex;
  flex-direction: column;
  margin: 14px 0 0;
  padding: 0;
  list-style: none;
  border-top: 1px solid var(--atlas-line-soft);
}

.atlas-bulk-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  padding: 8px 0;
  border-bottom: 1px solid var(--atlas-line-soft);
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--atlas-ink);
}

.atlas-bulk-list-title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-bulk-list li.atlas-bulk-more {
  padding-left: 15px;
  border-bottom: 0;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
}

.atlas-bulk-clear {
  width: 100%;
  margin-top: 8px;
}

.atlas-progress {
  margin-top: 14px;
  padding: 11px 12px;
  border: 1px solid color-mix(in srgb, var(--atlas-accent) 14%, transparent);
  border-radius: 12px;
  background: var(--atlas-accent-softer);
}

.atlas-progress-head {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
}

.atlas-progress-label {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--atlas-ink);
}

.atlas-progress-fraction {
  flex: none;
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

.atlas-progress-track {
  height: 4px;
  margin-top: 8px;
  overflow: hidden;
  border-radius: 999px;
  background: color-mix(in srgb, var(--atlas-ink) 8%, transparent);
}

.atlas-progress-fill {
  height: 100%;
  border-radius: 999px;
  background: var(--atlas-accent);
  transition: width 0.2s ease;
}

/* ================================================================== menu */

.atlas-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 30;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 224px;
  padding: 5px;
  border: 1px solid var(--atlas-line);
  border-radius: 13px;
  background: var(--atlas-menu-bg);
  box-shadow: 0 18px 44px -18px var(--atlas-shadow-color), 0 2px 6px var(--atlas-quiet-shadow);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  animation: atlas-menu-in 0.14s ease;
}

.atlas-menu-item {
  display: flex;
  align-items: center;
  gap: 9px;
  width: 100%;
  height: 32px;
  padding: 0 9px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--atlas-ink);
  font-size: 12.5px;
  line-height: 1;
  text-align: left;
  white-space: nowrap;
}

.atlas-menu-item svg {
  flex: none;
  color: var(--atlas-ink-2);
}

@media (hover: hover) {
  .atlas-menu-item:not(:disabled):hover {
    background: var(--atlas-hover);
  }
}

.atlas-menu-item.is-danger {
  color: var(--atlas-danger);
}

.atlas-menu-item.is-danger svg {
  color: var(--atlas-danger);
}

.atlas-menu-item:disabled {
  opacity: 0.42;
}

.atlas-menu-sep {
  height: 1px;
  margin: 5px 7px;
  background: var(--atlas-line-soft);
}

/* ================================================================ dialog */

.atlas-overlay {
  position: absolute;
  inset: 0;
  z-index: 80;
  display: flex;
  overflow-y: auto;
  padding: 24px 16px;
  background: color-mix(in srgb, var(--atlas-base) 58%, transparent);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  animation: atlas-fade-in 0.16s ease;
}

.atlas-dialog {
  display: flex;
  flex-direction: column;
  width: min(440px, 100%);
  max-width: 100%;
  max-height: calc(100dvh - 48px);
  margin: auto;
  padding: 22px;
  border: 1px solid var(--atlas-line);
  border-radius: 20px;
  background: var(--atlas-surface);
  box-shadow: 0 30px 80px -24px var(--atlas-shadow-color), 0 2px 8px var(--atlas-quiet-shadow);
  outline: none;
  animation: atlas-dialog-in 0.18s ease;
}

.atlas-dialog-title {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  line-height: 1.35;
  letter-spacing: -0.02em;
  color: var(--atlas-ink);
}

.atlas-dialog-desc {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.65;
  color: var(--atlas-ink-2);
  overflow-wrap: anywhere;
}

.atlas-dialog-note {
  margin: 0;
  padding: 9px 11px;
  border-radius: 10px;
  background: color-mix(in srgb, var(--atlas-warn) 12%, transparent);
  color: var(--atlas-ink-2);
  font-size: 12.5px;
  line-height: 1.55;
}

.atlas-dialog-extra {
  min-width: 0;
  min-height: 0;
  margin-top: 14px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.atlas-field {
  display: flex;
  flex-direction: column;
  gap: 7px;
  margin-top: 16px;
  color: var(--atlas-ink-2);
  font-size: 12px;
  line-height: 1.5;
}

.atlas-field-label {
  font-size: 11.5px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
}

.atlas-input {
  width: 100%;
  height: 38px;
  padding: 0 11px;
  border: 1px solid var(--atlas-line);
  border-radius: 10px;
  outline: none;
  background: var(--atlas-base);
  color: var(--atlas-ink);
  font-size: 13.5px;
  line-height: 1.4;
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.atlas-input::placeholder {
  color: var(--atlas-ink-2);
  opacity: 0.65;
}

.atlas-input:focus {
  border-color: color-mix(in srgb, var(--atlas-accent) 55%, var(--atlas-line));
  box-shadow: 0 0 0 3px var(--atlas-focus-soft);
}

.atlas-input:disabled {
  opacity: 0.6;
}

.atlas-dialog-error {
  margin-top: 10px;
  color: var(--atlas-danger);
  font-size: 12px;
  line-height: 1.5;
}

.atlas-dialog-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 20px;
}

.atlas-dialog-list-label {
  margin-bottom: 6px;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-dialog-list {
  max-height: 152px;
  margin: 0;
  padding: 0;
  overflow-y: auto;
  list-style: none;
  border-top: 1px solid var(--atlas-line-soft);
  scrollbar-width: thin;
}

.atlas-dialog-list li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 2px;
  border-bottom: 1px solid var(--atlas-line-soft);
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--atlas-ink);
}

.atlas-dialog-list-dot {
  flex: none;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--atlas-warn);
}

.atlas-dialog-list-title {
  min-width: 0;
  overflow-wrap: anywhere;
}

.atlas-price-currencies {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 2px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 10px;
  background: var(--atlas-base);
}

.atlas-price-currencies .atlas-chip {
  height: 27px;
  padding: 0 9px;
  font-size: 12px;
}

.atlas-price-section {
  margin-top: 14px;
}

.atlas-price-section-title {
  margin-bottom: 6px;
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-price-model {
  margin-top: 7px;
  padding: 10px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 11px;
  background: var(--atlas-base);
}

.atlas-price-model-title {
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.4;
  color: var(--atlas-ink);
}

.atlas-price-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 8px;
}

.atlas-price-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  color: var(--atlas-ink-2);
  font-size: 10.5px;
  line-height: 1.4;
}

.atlas-price-field .atlas-input {
  height: 32px;
  padding: 0 8px;
  background: var(--atlas-surface);
  font-size: 12.5px;
}

.atlas-price-factor {
  max-width: 180px;
  margin-top: 10px;
}

.atlas-price-hint {
  margin: 6px 0 0;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.45;
}

.atlas-price-aliases {
  padding-top: 12px;
  border-top: 1px solid var(--atlas-line-soft);
}

.atlas-price-alias-row {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 6px;
}

.atlas-price-alias-row .atlas-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 32px;
  padding: 0 8px;
  font-size: 12.5px;
}

.atlas-price-alias-select {
  flex: 0 0 132px;
}

.atlas-price-alias-select .atlas-select {
  width: 100%;
  height: 32px;
  padding: 0 24px 0 8px;
  font-size: 12px;
}

.atlas-price-alias-row .atlas-icon-btn {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 8px;
}

.atlas-price-empty {
  margin: 8px 0 0;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-price-actions-row {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.atlas-price-note {
  margin: 14px 0 0;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.5;
}

/* ================================================================= toast */

.atlas-toast {
  position: absolute;
  left: 50%;
  bottom: 22px;
  z-index: 70;
  display: flex;
  align-items: flex-start;
  gap: 9px;
  width: min(420px, calc(100% - 32px));
  padding: 11px 10px 11px 12px;
  border-radius: 14px;
  background: var(--dsw-alias-toast-bg, var(--atlas-ink));
  color: var(--dsw-alias-toast-label, var(--atlas-base));
  box-shadow: 0 22px 54px -20px var(--atlas-shadow-color), 0 2px 6px var(--atlas-quiet-shadow);
  transform: translateX(-50%);
  animation: atlas-toast-in 0.2s ease;
}

.atlas-toast-icon {
  display: inline-flex;
  flex: none;
  margin-top: 1px;
  color: var(--atlas-success);
}

.atlas-toast.is-error .atlas-toast-icon {
  color: var(--atlas-danger);
}

.atlas-toast-body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.atlas-toast-title {
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
  overflow-wrap: anywhere;
}

.atlas-toast-detail {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 11.5px;
  line-height: 1.5;
  opacity: 0.72;
}

.atlas-toast-action {
  display: inline-flex;
  align-items: center;
  flex: none;
  gap: 5px;
  height: 26px;
  padding: 0 8px;
  border: 0;
  border-radius: 8px;
  background: color-mix(in srgb, var(--dsw-alias-toast-label, var(--atlas-base)) 12%, transparent);
  color: var(--dsw-alias-toast-action, var(--dsw-alias-brand-primary));
  font-size: 11.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.atlas-toast-action svg {
  flex: none;
}

.atlas-toast-close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 24px;
  height: 24px;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: inherit;
  opacity: 0.65;
}

@media (hover: hover) {
  .atlas-toast-close:hover {
    opacity: 1;
    background: color-mix(in srgb, currentColor 12%, transparent);
  }
}

.atlas-drawer-backdrop {
  display: none;
}

/* ============================================================ responsive */

@container atlaspage (max-width: 1120px) {
  .atlas-body {
    grid-template-columns: 204px minmax(0, 1fr);
    column-gap: 16px;
  }

  .atlas-inspector {
    position: absolute;
    top: 0;
    right: 0;
    bottom: 0;
    z-index: 41;
    width: min(360px, calc(100% - 32px));
    border-right: 0;
    border-radius: 20px 0 0 20px;
    box-shadow: -24px 0 60px -24px var(--atlas-shadow-color), 0 2px 8px var(--atlas-quiet-shadow);
    visibility: hidden;
    opacity: 0;
    pointer-events: none;
    transform: translateX(calc(100% + 32px));
    transition: transform 0.24s var(--atlas-ease), opacity 0.18s ease, visibility 0s linear 0.24s;
  }

  .atlas-inspector.is-open {
    visibility: visible;
    opacity: 1;
    pointer-events: auto;
    transform: none;
    transition: transform 0.24s var(--atlas-ease), opacity 0.18s ease, visibility 0s;
  }

  .atlas-drawer-backdrop {
    display: block;
    position: absolute;
    inset: 0;
    z-index: 40;
    background: color-mix(in srgb, var(--atlas-base) 50%, transparent);
    backdrop-filter: blur(3px);
    -webkit-backdrop-filter: blur(3px);
    animation: atlas-fade-in 0.16s ease;
  }
}

@container atlaspage (max-width: 1080px) {
  .atlas-top {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'brand actions'
      'search search';
    row-gap: 12px;
  }

  .atlas-search-wrap,
  .atlas-search {
    width: 100%;
    max-width: none;
  }
}

@container atlaspage (max-width: 820px) {
  .atlas-body {
    grid-template-columns: minmax(0, 1fr);
    grid-template-rows: auto minmax(0, 1fr);
    row-gap: 10px;
    padding-bottom: 14px;
  }

  .atlas-rail {
    display: block;
    min-height: 0;
    padding-top: 0;
  }

  .atlas-rail-head {
    display: none;
  }

  .atlas-rail-scroll {
    margin: 0 -2px;
    padding: 1px 2px 4px;
    overflow-x: auto;
    overflow-y: hidden;
    scrollbar-width: none;
  }

  .atlas-rail-scroll::-webkit-scrollbar {
    display: none;
  }

  .atlas-rail-items {
    flex-direction: row;
    align-items: center;
    gap: 6px;
    width: max-content;
    min-width: 100%;
  }

  .atlas-rail-item {
    width: auto;
    flex: none;
    height: 36px;
    padding: 0 11px 0 6px;
    gap: 7px;
    border: 1px solid var(--atlas-line);
    border-radius: 999px;
    background: var(--atlas-surface);
  }

  .atlas-rail-mono {
    width: 24px;
    height: 24px;
    border-radius: 50%;
    font-size: 11px;
  }

  .atlas-rail-sep {
    display: none;
  }

  .atlas-rail-skeleton {
    flex: none;
    width: 132px;
    height: 36px;
    padding: 0 8px 0 6px;
    border: 1px solid var(--atlas-line);
    border-radius: 999px;
  }
}

@container atlaspage (max-width: 620px) {
  .atlas-top {
    padding-top: calc(14px + var(--dsh-frame-top-clearance, 0px));
    padding-bottom: 12px;
    column-gap: 12px;
  }

  .atlas-tagline {
    display: none;
  }

  .atlas-add-workspace {
    width: 38px;
    padding: 0;
    gap: 0;
  }

  .atlas-add-workspace .atlas-btn-label {
    display: none;
  }

  .atlas-main-head {
    padding: 16px 16px 0;
  }

  .atlas-scope {
    gap: 11px;
  }

  .atlas-seal {
    width: 40px;
    height: 40px;
    border-radius: 13px;
    font-size: 16px;
  }

  .atlas-scope-title {
    font-size: 21px;
  }

  .atlas-metrics {
    margin: 14px 16px 0;
  }

  .atlas-usage-strip {
    gap: 5px 12px;
    margin: 10px 16px 0;
    padding: 8px 10px;
  }

  .atlas-price-trigger {
    width: 30px;
    padding: 0;
    gap: 0;
  }

  .atlas-price-trigger .atlas-btn-label {
    display: none;
  }

  .atlas-metric + .atlas-metric {
    padding-left: 12px;
  }

  .atlas-metric-value {
    font-size: 21px;
  }

  .atlas-metric-label {
    gap: 5px;
    font-size: 9.5px;
    letter-spacing: 0.08em;
  }

  .atlas-banner,
  .atlas-progress-banner,
  .atlas-selection-bar {
    margin-right: 16px;
    margin-left: 16px;
  }

  .atlas-toolbar {
    gap: 8px;
    padding: 10px 16px;
  }

  .atlas-toolbar-end {
    gap: 6px;
  }

  .atlas-select {
    padding: 0 24px 0 8px;
  }

  .atlas-list-scroll {
    padding: 6px 8px 10px;
  }

  .atlas-row {
    gap: 6px;
    padding: 8px 6px 8px 4px;
  }

  .atlas-row-id {
    display: none;
  }

  .atlas-row-side {
    min-width: 0;
  }

  .atlas-row-time {
    display: inline;
    font-size: 10.5px;
  }

  .atlas-row-quick {
    display: none;
  }

  .atlas-row:hover .atlas-row-quick,
  .atlas-row:focus-within .atlas-row-quick {
    display: none;
  }

  .atlas-row:hover .atlas-row-time,
  .atlas-row:focus-within .atlas-row-time {
    display: inline;
  }

  .atlas-row-main:focus-visible {
    outline-offset: 1px;
  }

  .atlas-row + .atlas-row::before {
    right: 6px;
    left: 26px;
  }

  .atlas-inspector {
    width: min(360px, calc(100% - 16px));
    padding: 18px 16px 22px;
    border-radius: 20px 0 0 20px;
  }

  .atlas-overlay {
    padding: 16px 12px;
  }

  .atlas-dialog {
    max-height: calc(100dvh - 32px);
    padding: 18px;
    border-radius: 18px;
  }

  .atlas-toast {
    bottom: 14px;
    width: calc(100% - 24px);
  }

  .atlas-empty {
    padding: 34px 12px 38px;
  }

  .atlas-scope-actions {
    gap: 6px;
  }

  .atlas-scope-actions .atlas-btn {
    height: 34px;
  }

  .atlas-scope-menu-wrap .atlas-icon-btn {
    width: 34px;
    height: 34px;
  }
}

@container atlaspage (max-width: 420px) {
  .atlas-chip {
    height: 28px;
    padding: 0 8px;
    font-size: 12px;
  }

  .atlas-metric-value {
    font-size: 19px;
  }

  .atlas-metric + .atlas-metric {
    padding-left: 9px;
  }

  .atlas-row-id {
    display: none;
  }

  .atlas-row-time {
    font-size: 10px;
  }

  .atlas-seal {
    width: 36px;
    height: 36px;
    border-radius: 12px;
    font-size: 15px;
  }

  .atlas-scope-title {
    font-size: 19px;
  }
}

@media (pointer: coarse) {
  .atlas-search-input,
  .atlas-input,
  .atlas-select {
    font-size: 16px;
  }

  .atlas-chip {
    height: 32px;
  }

  .atlas-select {
    height: 34px;
  }

  .atlas-icon-btn {
    width: 34px;
    height: 34px;
  }

  .atlas-check {
    width: 24px;
    height: 24px;
  }
}

/* ====================================================== tags & saved views */

.atlas-row-tags {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  min-width: 0;
  max-width: 100%;
  overflow: hidden;
}

.atlas-row-tag {
  display: inline-flex;
  align-items: center;
  flex: 0 1 auto;
  min-width: 0;
  max-width: 88px;
  padding: 1px 6px;
  overflow: hidden;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 999px;
  background: var(--atlas-accent-softer);
  color: var(--atlas-ink-2);
  font-size: 10px;
  line-height: 1.4;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-row-tag.is-more {
  background: transparent;
}

.atlas-tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-bottom: 8px;
}

.atlas-tag-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  max-width: 100%;
  min-height: 24px;
  padding: 0 4px 0 8px;
  border: 1px solid color-mix(in srgb, var(--atlas-accent) 18%, var(--atlas-line));
  border-radius: 999px;
  background: var(--atlas-accent-softer);
  color: var(--atlas-ink);
  font-size: 11.5px;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.atlas-tag-remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  width: 18px;
  height: 18px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--atlas-ink-2);
}

@media (hover: hover) {
  .atlas-tag-remove:not(:disabled):hover {
    background: var(--atlas-hover);
    color: var(--atlas-ink);
  }
}

.atlas-tag-remove:disabled {
  opacity: 0.45;
}

.atlas-tags-empty {
  margin: 0 0 8px;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-tags-form {
  display: flex;
  align-items: center;
  gap: 6px;
}

.atlas-tags-form .atlas-btn {
  flex: none;
}

.atlas-tags-input {
  flex: 1 1 auto;
  min-width: 0;
  height: 32px;
  padding: 0 9px;
  font-size: 12.5px;
}

.atlas-tags-bulk-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 7px;
}

.atlas-tags-error {
  margin: 6px 0 0;
  color: var(--atlas-danger);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-top-tool {
  flex: none;
}

.atlas-utility-bar {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
  padding: 8px 22px;
  border-bottom: 1px solid var(--atlas-line-soft);
}

.atlas-views-bar,
.atlas-utility-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  min-width: 0;
}

.atlas-views-select-wrap {
  min-width: 150px;
  max-width: 240px;
}

.atlas-views-select {
  width: 100%;
  min-width: 150px;
  max-width: 240px;
  height: 30px;
  font-size: 12px;
}

.atlas-views-bar .atlas-icon-btn {
  flex: none;
  width: 28px;
  height: 28px;
  border-radius: 8px;
}

.atlas-advanced-toggle.is-active {
  border-color: color-mix(in srgb, var(--atlas-accent) 34%, var(--atlas-line));
  background: var(--atlas-accent-softer);
  color: var(--atlas-ink);
}

.atlas-advanced-panel {
  flex: none;
  margin: 10px 22px 0;
  padding: 12px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 12px;
  background: color-mix(in srgb, var(--atlas-accent) 3%, var(--atlas-surface));
}

.atlas-advanced-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: end;
  gap: 10px 12px;
}

.atlas-advanced-field {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.4;
}

.atlas-advanced-tags {
  grid-column: span 2;
}

.atlas-advanced-label {
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-advanced-hint {
  font-size: 10.5px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
  opacity: 0.82;
}

.atlas-advanced-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  max-height: 86px;
  margin-top: 4px;
  overflow-y: auto;
}

.atlas-advanced-chips .atlas-chip {
  height: 26px;
  padding: 0 9px;
  border: 1px solid var(--atlas-line-soft);
  background: var(--atlas-surface);
  font-size: 11.5px;
}

.atlas-advanced-chips .atlas-chip.is-active {
  border-color: transparent;
  background: var(--atlas-ink);
  color: var(--atlas-base);
}

.atlas-advanced-empty {
  font-size: 11px;
  color: var(--atlas-ink-2);
}

.atlas-advanced-select {
  display: flex;
  width: 100%;
}

.atlas-advanced-select .atlas-select {
  width: 100%;
  height: 32px;
  padding: 0 26px 0 9px;
  font-size: 12px;
}

.atlas-advanced-field .atlas-input {
  width: 100%;
  height: 32px;
  padding: 0 8px;
  background: var(--atlas-surface);
  font-size: 12px;
}

.atlas-advanced-checks {
  display: flex;
  flex-wrap: wrap;
  grid-column: 1 / -1;
  gap: 8px 16px;
  margin-top: 2px;
}

.atlas-advanced-check {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.4;
  cursor: pointer;
  user-select: none;
}

.atlas-advanced-check input {
  width: 14px;
  height: 14px;
  margin: 0;
  accent-color: var(--atlas-accent);
}

.atlas-advanced-error {
  margin: 8px 0 0;
  color: var(--atlas-danger);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-bulk-extra-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 8px;
}

/* ================================================ dialogs: trash & audit */

.atlas-dialog-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
}

.atlas-dialog-head .atlas-icon-btn {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 9px;
}

.atlas-trash-dialog,
.atlas-audit-dialog {
  width: min(620px, 100%);
}

.atlas-trash-list {
  max-height: min(48vh, 440px);
  margin-top: 14px;
  overflow-y: auto;
  border-top: 1px solid var(--atlas-line-soft);
  scrollbar-width: thin;
}

.atlas-trash-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 11px 2px;
  border-bottom: 1px solid var(--atlas-line-soft);
}

.atlas-trash-entry-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.atlas-trash-entry-title {
  color: var(--atlas-ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.4;
  overflow-wrap: anywhere;
}

.atlas-trash-entry-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-trash-entry-id {
  max-width: 180px;
  overflow: hidden;
  color: var(--atlas-ink-2);
  font-family: var(--atlas-code);
  font-size: 10.5px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-trash-entry-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.atlas-trash-empty {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 30px 8px;
  color: var(--atlas-ink-2);
  font-size: 12px;
  line-height: 1.5;
  text-align: center;
}

.atlas-trash-empty strong {
  color: var(--atlas-ink);
  font-size: 13px;
  font-weight: 600;
}

.atlas-trash-foot {
  align-items: center;
  margin-top: 16px;
}

.atlas-trash-busy {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-right: auto;
  color: var(--atlas-ink-2);
  font-size: 12px;
}

.atlas-trash-empty-btn {
  margin-right: auto;
  color: var(--atlas-danger);
}

@media (hover: hover) {
  .atlas-trash-empty-btn:not(:disabled):hover {
    background: color-mix(in srgb, var(--atlas-danger) 8%, transparent);
    color: var(--atlas-danger);
  }
}

.atlas-audit-body {
  max-height: min(52vh, 480px);
  margin-top: 14px;
  overflow-y: auto;
  border-top: 1px solid var(--atlas-line-soft);
  border-bottom: 1px solid var(--atlas-line-soft);
  scrollbar-width: thin;
}

.atlas-audit-state {
  margin: 0;
  padding: 26px 6px;
  color: var(--atlas-ink-2);
  font-size: 12.5px;
  line-height: 1.5;
  text-align: center;
}

.atlas-audit-state.is-error {
  color: var(--atlas-danger);
}

.atlas-audit-entry {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 2px;
  border-bottom: 1px solid var(--atlas-line-soft);
}

.atlas-audit-entry:last-child {
  border-bottom: 0;
}

.atlas-audit-entry-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 8px;
}

.atlas-audit-action {
  color: var(--atlas-ink);
  font-size: 12.5px;
  font-weight: 600;
  line-height: 1.4;
}

.atlas-audit-outcome {
  display: inline-flex;
  align-items: center;
  padding: 2px 6px;
  border-radius: 999px;
  background: var(--atlas-accent-softer);
  color: var(--atlas-ink-2);
  font-size: 10.5px;
  line-height: 1.4;
  white-space: nowrap;
}

.atlas-audit-outcome.is-partial {
  background: color-mix(in srgb, var(--atlas-warn) 16%, transparent);
  color: color-mix(in srgb, var(--atlas-warn) 43%, var(--atlas-ink));
}

.atlas-audit-outcome.is-failed {
  background: color-mix(in srgb, var(--atlas-danger) 12%, transparent);
  color: var(--atlas-danger);
}

.atlas-audit-time {
  margin-left: auto;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.4;
  white-space: nowrap;
}

.atlas-audit-entry-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 4px 10px;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-audit-entry-ids {
  overflow: hidden;
  color: var(--atlas-ink-2);
  font-family: var(--atlas-code);
  font-size: 10.5px;
  line-height: 1.45;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-audit-total {
  margin-right: auto;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
}

.atlas-export-formats {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.atlas-export-option {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  padding: 10px 11px;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 11px;
  background: var(--atlas-base);
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.45;
  cursor: pointer;
}

.atlas-export-option.is-active {
  border-color: color-mix(in srgb, var(--atlas-accent) 36%, var(--atlas-line));
  background: var(--atlas-accent-softer);
}

.atlas-export-option input {
  flex: none;
  width: 15px;
  height: 15px;
  margin: 2px 0 0;
  accent-color: var(--atlas-accent);
}

.atlas-export-option-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.atlas-export-option-text strong {
  color: var(--atlas-ink);
  font-size: 12.5px;
  font-weight: 600;
}

@container atlaspage (max-width: 860px) {
  .atlas-advanced-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .atlas-advanced-tags {
    grid-column: 1 / -1;
  }
}

@container atlaspage (max-width: 620px) {
  .atlas-top-tool {
    width: 38px;
    padding: 0;
    gap: 0;
  }

  .atlas-top-tool .atlas-btn-label {
    display: none;
  }

  .atlas-utility-bar {
    padding: 8px 16px;
  }

  .atlas-views-select-wrap {
    flex: 1 1 140px;
    max-width: none;
  }

  .atlas-views-select {
    max-width: none;
  }

  .atlas-advanced-panel {
    margin: 10px 16px 0;
  }

  .atlas-trash-entry {
    flex-direction: column;
    align-items: stretch;
  }

  .atlas-trash-entry-actions {
    justify-content: flex-start;
  }
}

@container atlaspage (max-width: 420px) {
  .atlas-advanced-grid {
    grid-template-columns: minmax(0, 1fr);
  }

  .atlas-advanced-tags {
    grid-column: 1;
  }

  .atlas-utility-actions .atlas-btn-label {
    font-size: 11.5px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .atlas-page *,
  .atlas-page *::before,
  .atlas-page *::after {
    animation-duration: 0.001ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.001ms !important;
  }
}

@keyframes atlas-spin {
  to {
    transform: rotate(360deg);
  }
}

@keyframes atlas-pulse {
  0%, 100% {
    box-shadow: 0 0 0 2px color-mix(in srgb, var(--atlas-success) 16%, transparent);
  }
  50% {
    box-shadow: 0 0 0 4px color-mix(in srgb, var(--atlas-success) 5%, transparent);
  }
}

@keyframes atlas-shimmer {
  from {
    background-position: 200% 0;
  }
  to {
    background-position: -20% 0;
  }
}

@keyframes atlas-fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

@keyframes atlas-dialog-in {
  from {
    opacity: 0;
    transform: translateY(6px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes atlas-toast-in {
  from {
    opacity: 0;
    transform: translate(-50%, 8px);
  }
  to {
    opacity: 1;
    transform: translate(-50%, 0);
  }
}

@keyframes atlas-menu-in {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ================================================= v1.1 daily efficiency */

.atlas-top-pending.has-items {
  color: color-mix(in srgb, var(--atlas-warn) 45%, var(--atlas-ink));
}

.atlas-search-kbd {
  flex: none;
  margin-right: 8px;
  padding: 2px 6px;
  border: 1px solid var(--atlas-line);
  border-radius: 6px;
  background: var(--atlas-surface);
  color: var(--atlas-ink-2);
  font-family: var(--atlas-code);
  font-size: 10px;
  line-height: 1.4;
  white-space: nowrap;
}

.atlas-quick-panel {
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  left: 0;
  z-index: 35;
  display: flex;
  flex-direction: column;
  gap: 10px;
  max-height: min(70vh, 460px);
  padding: 12px;
  overflow-y: auto;
  border: 1px solid var(--atlas-line);
  border-radius: 14px;
  background: var(--atlas-menu-bg);
  box-shadow: 0 18px 46px -22px var(--atlas-shadow-color), 0 2px 8px var(--atlas-quiet-shadow);
  scrollbar-width: thin;
  animation: atlas-menu-in 0.14s ease;
}

.atlas-quick-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.atlas-quick-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.atlas-quick-section-title {
  font-size: 10px;
  font-weight: 500;
  line-height: 1.4;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--atlas-ink-2);
}

.atlas-quick-count {
  font-size: 10.5px;
  line-height: 1.4;
  color: var(--atlas-ink-2);
  font-variant-numeric: tabular-nums;
}

.atlas-quick-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.atlas-quick-chip {
  display: inline-flex;
  align-items: center;
  height: 26px;
  max-width: 100%;
  padding: 0 9px;
  overflow: hidden;
  border: 1px solid var(--atlas-line-soft);
  border-radius: 999px;
  background: var(--atlas-surface);
  color: var(--atlas-ink);
  font-size: 11.5px;
  line-height: 1;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: background-color 0.14s ease, border-color 0.14s ease;
}

.atlas-quick-chip.is-tag {
  color: var(--atlas-accent);
  border-color: color-mix(in srgb, var(--atlas-accent) 22%, var(--atlas-line-soft));
  background: var(--atlas-accent-softer);
}

.atlas-quick-chip.is-active {
  border-color: transparent;
  background: var(--atlas-ink);
  color: var(--atlas-base);
  opacity: 0.72;
}

.atlas-quick-refine {
  padding-top: 9px;
  border-top: 1px solid var(--atlas-line-soft);
}

@media (hover: hover) {
  .atlas-quick-chip:not(:disabled):hover {
    border-color: color-mix(in srgb, var(--atlas-accent) 36%, var(--atlas-line));
    background: var(--atlas-hover);
  }
}

.atlas-quick-recent {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.atlas-quick-recent-item {
  display: flex;
  align-items: center;
  gap: 7px;
  width: 100%;
  min-width: 0;
  padding: 6px 7px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--atlas-ink);
  font-size: 12px;
  line-height: 1.45;
  text-align: left;
  transition: background-color 0.14s ease;
}

.atlas-quick-recent-item span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.atlas-quick-recent-item svg {
  flex: none;
  color: var(--atlas-ink-2);
}

@media (hover: hover) {
  .atlas-quick-recent-item:hover {
    background: var(--atlas-hover);
  }
}

.atlas-quick-clear {
  padding: 2px 4px;
  border: 0;
  border-radius: 5px;
  background: transparent;
  color: var(--atlas-ink-2);
  font-size: 10.5px;
  line-height: 1.4;
}

@media (hover: hover) {
  .atlas-quick-clear:hover {
    color: var(--atlas-danger);
  }
}

.atlas-quick-tip {
  margin: 0;
  padding-top: 8px;
  border-top: 1px solid var(--atlas-line-soft);
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.5;
}

.atlas-quick-results {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.atlas-quick-result {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  min-width: 0;
  padding: 7px 8px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--atlas-ink);
  text-align: left;
  transition: background-color 0.12s ease;
}

.atlas-quick-result.is-active {
  background: var(--atlas-selected);
  box-shadow: inset 2px 0 0 var(--atlas-accent);
}

.atlas-quick-result-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.atlas-quick-result-title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.45;
}

.atlas-quick-result-meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--atlas-ink-2);
  font-size: 10.5px;
  line-height: 1.4;
}

.atlas-quick-result-flag {
  flex: none;
  color: var(--atlas-ink-2);
  font-size: 10px;
  line-height: 1.4;
  white-space: nowrap;
}

.atlas-quick-empty {
  margin: 0;
  padding: 10px 4px;
  color: var(--atlas-ink-2);
  font-size: 12px;
  line-height: 1.5;
}

.atlas-quick-foot {
  padding-top: 8px;
  border-top: 1px solid var(--atlas-line-soft);
  color: var(--atlas-ink-2);
  font-size: 10.5px;
  line-height: 1.45;
}

.atlas-usage-strip-result {
  display: inline-flex;
  align-items: center;
  height: 22px;
  padding: 0 8px;
  border-radius: 999px;
  background: var(--atlas-accent-soft);
  color: var(--atlas-accent);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1;
  white-space: nowrap;
}

.atlas-row-pending {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 3px;
  padding: 1px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--atlas-warn) 16%, transparent);
  color: color-mix(in srgb, var(--atlas-warn) 42%, var(--atlas-ink));
  font-size: 10px;
  line-height: 1.45;
  white-space: nowrap;
}

.atlas-row-note {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  color: var(--atlas-ink-2);
}

.atlas-row-state.is-unread {
  color: var(--atlas-accent);
}

.atlas-advanced-dates {
  grid-column: 1 / -1;
}

.atlas-date-presets {
  max-height: none;
  margin-top: 2px;
}

.atlas-date-presets .atlas-chip {
  height: 27px;
}

.atlas-followup-section .atlas-btn {
  width: 100%;
  justify-content: flex-start;
}

.atlas-followup-toggle.is-active {
  color: color-mix(in srgb, var(--atlas-warn) 44%, var(--atlas-ink));
  border-color: color-mix(in srgb, var(--atlas-warn) 34%, var(--atlas-line));
  background: color-mix(in srgb, var(--atlas-warn) 10%, transparent);
}

.atlas-followup-marked {
  display: flex;
  align-items: center;
  gap: 5px;
  margin: 0 0 7px;
  color: color-mix(in srgb, var(--atlas-warn) 45%, var(--atlas-ink));
  font-size: 11px;
  line-height: 1.45;
}

.atlas-followup-marked svg {
  flex: none;
}

.atlas-followup-hint {
  margin: 6px 0 0;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.45;
}

.atlas-note-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
}

.atlas-note-updated {
  color: var(--atlas-ink-2);
  font-size: 10.5px;
  line-height: 1.4;
  white-space: nowrap;
}

.atlas-note-input {
  display: block;
  width: 100%;
  min-height: 82px;
  height: auto;
  padding: 8px 9px;
  resize: vertical;
  background: var(--atlas-surface);
  font-size: 12.5px;
  line-height: 1.55;
}

.atlas-note-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 6px 8px;
  margin-top: 6px;
}

.atlas-note-count {
  color: var(--atlas-ink-2);
  font-size: 10px;
  line-height: 1.4;
  font-variant-numeric: tabular-nums;
  opacity: 0.78;
}

.atlas-note-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 5px;
  margin-left: auto;
}

.atlas-note-error {
  margin: 6px 0 0;
  color: var(--atlas-danger);
  font-size: 11.5px;
  line-height: 1.45;
}

.atlas-pending-dialog {
  width: min(680px, 100%);
}

.atlas-pending-body {
  display: flex;
  flex-direction: column;
  gap: 14px;
  max-height: min(56vh, 520px);
  margin-top: 14px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.atlas-pending-group {
  display: flex;
  flex-direction: column;
  min-width: 0;
  border-top: 1px solid var(--atlas-line-soft);
}

.atlas-pending-group-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 2px 4px;
}

.atlas-pending-group-title {
  margin: 0;
  color: var(--atlas-ink);
  font-size: 12px;
  font-weight: 600;
  line-height: 1.45;
}

.atlas-pending-group-hint {
  margin: 2px 0 0;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.45;
}

.atlas-pending-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  min-width: 22px;
  height: 20px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--atlas-accent-soft);
  color: var(--atlas-accent);
  font-size: 10.5px;
  font-weight: 500;
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.atlas-pending-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 2px;
  border-bottom: 1px solid var(--atlas-line-soft);
}

.atlas-pending-item:last-child {
  border-bottom: 0;
}

.atlas-pending-main {
  display: flex;
  flex: 1 1 auto;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
}

.atlas-pending-titleline {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.atlas-pending-item-title {
  min-width: 0;
  overflow-wrap: anywhere;
  color: var(--atlas-ink);
  font-size: 13px;
  font-weight: 500;
  line-height: 1.45;
}

.atlas-pending-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 5px;
  color: var(--atlas-ink-2);
  font-size: 11px;
  line-height: 1.45;
}

.atlas-pending-note {
  display: -webkit-box;
  margin: 3px 0 0;
  overflow: hidden;
  color: var(--atlas-ink-2);
  font-size: 11.5px;
  line-height: 1.55;
  overflow-wrap: anywhere;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.atlas-pending-actions {
  display: flex;
  flex: none;
  flex-wrap: wrap;
  align-items: center;
  justify-content: flex-end;
  gap: 5px;
}

@container atlaspage (max-width: 620px) {
  .atlas-pending-item {
    flex-direction: column;
    align-items: stretch;
  }

  .atlas-pending-actions {
    justify-content: flex-start;
  }

  .atlas-note-actions {
    margin-left: 0;
  }
}
`;

    function AtlasSidebarIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 20;
      return h(BrandGlyph, { size });
    }

    return {
      // Pure helpers exposed for the repository's unit tests.
      __test: {
        MESSAGES,
        AuditDialog,
        ExportDialog,
        NoteEditor,
        PendingCenterDialog,
        TagBulkEditor,
        TagEditor,
        TrashDialog,
        addTagToList,
        advancedToViewState,
        appendQuickOperator,
        buildPriceConfigFromDraft,
        buildUsagePricing,
        cleanNoteText,
        cleanTagList,
        clientStateFromHost,
        countAdvancedFilters,
        createDefaultPriceConfig,
        deriveUsageView,
        formatSearchFilter,
        formatCompactTokens,
        formatUsageCost,
        isPendingRow,
        isDefaultPriceConfig,
        matchesAdvancedFilters,
        matchesFilter,
        normalizeClientAdvanced,
        normalizeClientPriceConfig,
        normalizeClientViewState,
        parseQuickSearch,
        pendingCenterGroups,
        priceDraftFromConfig,
        pushRecentSearch,
        relativeDateBounds,
        removeTagFromList,
        rowMatchesParsedQuery,
        rowsToCsv,
        sortSessionRows,
        summarizeScopeUsage,
        usageCostNanos,
        usageCurrencyForLocale,
        viewStateKey,
      },
      inject: ['slots', 'locale', 'uiWorkspace', 'workspaces', 'sessions'],
      apply(context) {
        const uiWorkspace = context.uiWorkspace;
        const workspaces = context.workspaces;
        const sessions = context.sessions;

        const handlers = {
          openSession(sessionId) {
            uiWorkspace.openSession(sessionId);
          },
          startSession(workspaceId) {
            uiWorkspace.startSession(workspaceId);
          },
          archiveSession(sessionId, stopActivity) {
            return uiWorkspace.archiveSession(sessionId, stopActivity ? { stopActivity: true } : {});
          },
          unarchiveSession(sessionId) {
            return uiWorkspace.unarchiveSession(sessionId);
          },
          pinSession(sessionId) {
            return uiWorkspace.pinSession(sessionId);
          },
          unpinSession(sessionId) {
            return uiWorkspace.unpinSession(sessionId);
          },
          archiveAllSessions(workspaceId) {
            return uiWorkspace.archiveAllSessions(workspaceId);
          },
          forkSession(sessionId) {
            return uiWorkspace.forkSession(sessionId, undefined, { allowMigration: false });
          },
          pickDirectory() {
            return uiWorkspace.pickDirectory();
          },
          renameWorkspace(workspaceId, title) {
            return workspaces.rename(workspaceId, title);
          },
          deleteWorkspace(workspaceId) {
            return requestHostDeletion({ kind: 'workspace', workspaceId, deleteSessions: false });
          },
          deleteSessions(sessionIds) {
            return requestHostDeletion({ kind: 'sessions', sessionIds: [...sessionIds] });
          },
          deleteWorkspaceWithSessions(workspaceId) {
            return requestHostDeletion({
              kind: 'workspace',
              workspaceId,
              deleteSessions: true,
            });
          },
          createWorkspace(path) {
            return workspaces.create({ path });
          },
          async renameSession(sessionId, title) {
            const result = await sessions.using(
              sessionId,
              { source: 'atlas' },
              reference => reference.binding.session.rename(title),
            );
            if (!result || !result.ok) {
              const failure = new Error((result && result.error && result.error.message) || 'session rename failed');
              failure.code = result && result.error ? result.error.code : undefined;
              throw failure;
            }
            return result.value;
          },
          searchSessions(query, signal) {
            return sessions.search(query, signal);
          },
          loadSessionUsage(sessionIds) {
            return requestHostUsage(sessionIds);
          },
          loadPrices() {
            return requestHostPricing({ action: 'read' }).then(value => value.config);
          },
          savePrices(config) {
            return requestHostPricing({ action: 'write', config }).then(value => value.config);
          },
          loadData() {
            return requestHostData({ action: 'state' });
          },
          updateTags(updates) {
            return requestHostData({ action: 'tags.update', updates });
          },
          updateNote(sessionId, text) {
            return requestHostData({ action: 'notes.update', sessionId, text });
          },
          updatePending(updates) {
            return requestHostData({ action: 'pending.update', updates });
          },
          saveView(view) {
            return requestHostData({ action: 'views.save', view });
          },
          deleteView(id) {
            return requestHostData({ action: 'views.delete', id });
          },
          moveToTrash(sessionIds) {
            return requestHostData({ action: 'trash.move', sessionIds });
          },
          restoreTrash(entryIds) {
            return requestHostData({ action: 'trash.restore', entryIds });
          },
          purgeTrash(entryIds) {
            return requestHostData({ action: 'trash.purge', entryIds });
          },
          emptyTrash() {
            return requestHostData({ action: 'trash.empty' });
          },
          loadAudit(limit) {
            return requestHostData({ action: 'audit.list', limit });
          },
          exportSessions({ format, sessionIds }) {
            return requestHostData({ action: 'export', format, sessionIds });
          },
          getLocale() {
            return context.locale.getLocale().active;
          },
        };

        context.effect(
          () => context.locale.register(NS, { en: MESSAGES.en, zh: MESSAGES.zh }),
          'atlas: dictionaries',
        );

        context.slots.inject('main', () => context.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
          inject: () => handlers,
        }, AtlasPanel));

        context.slots.inject('sidebar.panellist', () => context.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 40,
          label: () => context.locale.bind(NS)('nav.label'),
        }, AtlasSidebarIcon));
      },
    };
  },
});
