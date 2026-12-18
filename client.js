/**
 * Workspace & Session Manager — a workspace and session command center for DeepSeek Harness.
 *
 * This browser half is a plain Module Loader package: it draws its own controls
 * and styles, reads the framework's standard snapshot hooks, and performs every
 * mutation through the shipped Workspace and Session Client services. It never
 * imports a Harness Client package, touches another plugin's DOM, or adds model
 * request surface.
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
        "top.searchPlaceholder": "Search sessions, workspaces…",
        "top.clearSearch": "Clear search",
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
        "filter.pinned": "Pinned",
        "filter.running": "Running",
        "filter.archived": "Archived",
        "metrics.label": "Current scope totals",
        "metrics.sessions": "Sessions",
        "metrics.running": "Running",
        "metrics.pinned": "Pinned",
        "metrics.archived": "Archived",
        "sort.label": "Sort sessions",
        "sort.recent": "Recent activity",
        "sort.oldest": "Oldest first",
        "sort.title": "Title A–Z",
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
        "usage.tooltip": "Token usage: {tokens}. Estimated official-price cost: {cost}.",
        "usage.tooltipNoCost": "Token usage: {tokens}.",
        "usage.unpriced": "No official price",
        "inspector.usageSection": "Token usage",
        "inspector.usageTotal": "Total",
        "inspector.usageUncached": "Input · cache miss",
        "inspector.usageCacheRead": "Input · cache hit",
        "inspector.usageCacheWrite": "Input · cache write",
        "inspector.usageOutput": "Output",
        "inspector.usageEmpty": "No token usage recorded yet.",
        "inspector.usageModels": "Models",
        "inspector.cost": "Estimated cost",
        "inspector.costPending": "Calculating an official-price estimate…",
        "inspector.costUnavailable": "Cost data is unavailable for this session.",
        "inspector.costNote": "Estimated from DeepSeek's official list prices as of 2026-12-14, including cache and peak / off-peak rates. Actual charges may differ.",
        "inspector.costThirdParty": "This session includes models served by a third-party provider. Their cost only uses DeepSeek's official list prices as a reference, not that provider's bill.",
        "inspector.costUnpriced": "The models in this session have no official DeepSeek price, so no cost is shown.",
        "inspector.costPartial": "The estimate includes only models with official pricing; {tokens} more tokens are not included.",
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
        "top.searchPlaceholder": "搜索会话、工作区…",
        "top.clearSearch": "清除搜索",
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
        "filter.pinned": "已置顶",
        "filter.running": "运行中",
        "filter.archived": "已归档",
        "metrics.label": "当前范围统计",
        "metrics.sessions": "会话",
        "metrics.running": "运行中",
        "metrics.pinned": "已置顶",
        "metrics.archived": "已归档",
        "sort.label": "排序方式",
        "sort.recent": "最近活跃",
        "sort.oldest": "最早优先",
        "sort.title": "标题 A–Z",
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
        "usage.tooltip": "Token 用量：{tokens}。按官方价估算：{cost}。",
        "usage.tooltipNoCost": "Token 用量：{tokens}。",
        "usage.unpriced": "无官方定价",
        "inspector.usageSection": "Token 用量",
        "inspector.usageTotal": "总计",
        "inspector.usageUncached": "输入 · 缓存未命中",
        "inspector.usageCacheRead": "输入 · 缓存命中",
        "inspector.usageCacheWrite": "输入 · 缓存写入",
        "inspector.usageOutput": "输出",
        "inspector.usageEmpty": "还没有 Token 用量记录。",
        "inspector.usageModels": "模型明细",
        "inspector.cost": "估算费用",
        "inspector.costPending": "正在按官方价估算…",
        "inspector.costUnavailable": "此会话暂时无法获取费用估算。",
        "inspector.costNote": "按 DeepSeek 官方公开价（2026-12-14）估算，含缓存与峰谷时段差异；实际扣费以平台为准。",
        "inspector.costThirdParty": "本会话包含第三方渠道提供的模型；对应费用仅按 DeepSeek 官方公开价估算，不代表该渠道的实际扣费。",
        "inspector.costUnpriced": "当前会话的模型没有 DeepSeek 官方定价，因此不显示金额。",
        "inspector.costPartial": "以上金额只统计有官方定价的模型；另有 {tokens} Token 未计入。",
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
      pinned: 'filter.pinned',
      running: 'filter.running',
      archived: 'filter.archived',
    };
    const FILTER_ORDER = ['all', 'active', 'pinned', 'running', 'archived'];
    const SORT_KEYS = { recent: 'sort.recent', oldest: 'sort.oldest', title: 'sort.title' };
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

    function queryTokens(query) {
      const folded = foldText(query);
      if (!folded.trim()) return [];
      return folded.split(/\s+/).filter(Boolean);
    }

    function rowMatches(row, tokens, workspaceById) {
      if (tokens.length === 0) return true;
      const workspace = row.workspaceId == null ? null : workspaceById.get(row.workspaceId);
      const haystack = foldText([
        row.title,
        row.s.title,
        row.id,
        row.s.cwd,
        row.preset,
        workspace ? workspace.title : '',
        workspace ? workspace.path : '',
      ].join(' '));
      return tokens.every(token => haystack.includes(token));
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
     * possible; cost is the official-price estimate for known DeepSeek models.
     */
    function deriveUsageView(tokenUsage, atlasUsage) {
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
        const priceKey = OFFICIAL_USAGE_MODEL_KEYS.get(model.toLowerCase()) || null;
        const priced = priceKey !== null;
        const thirdParty = !OFFICIAL_USAGE_PROVIDERS.has(provider);
        let routeCnyNanos = 0;
        let routeUsdNanos = 0;
        if (priced) {
          routeCnyNanos = usageCostNanos(peakBuckets, OFFICIAL_USAGE_PRICES.CNY[priceKey].peak)
            + usageCostNanos(offPeakBuckets, OFFICIAL_USAGE_PRICES.CNY[priceKey].offPeak);
          routeUsdNanos = usageCostNanos(peakBuckets, OFFICIAL_USAGE_PRICES.USD[priceKey].peak)
            + usageCostNanos(offPeakBuckets, OFFICIAL_USAGE_PRICES.USD[priceKey].offPeak);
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

    function matchesFilter(row, filter) {
      if (filter === 'active') return !row.archived;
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
        'aria-busy': busy || undefined,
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
      children != null ? h('div', { className: 'atlas-dialog-extra' }, children) : null,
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

    function UsageSection({ usage, t, locale, loadState }) {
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
            ? h('p', { className: 'atlas-usage-note' }, t('inspector.costNote'))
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
        onViewCollection, canViewCollection, usageLoad,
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
          className: 'atlas-quiet-danger',
          disabled: busy,
          onClick: onDelete,
        }, h(Icon.Trash, { size: 15 }), h('span', null, t('inspector.delete'))),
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
        h(UsageSection, { usage: row.usage, t, locale, loadState: usageLoad }));
    }

    function BulkInspector(props) {
      const {
        rows, t, progress, busy, systemBusy, showClose, closeRef, onClose,
        onPin, onUnpin, onArchive, onRestore, onDelete, onClear,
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
      const now = useNow(60000);
      const rootRef = useRef(null);
      const listRef = useRef(null);
      const searchRef = useRef(null);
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

      const loading = sessionState.phase !== 'ready' || wsState.phase !== 'ready';
      const workspaceItems = Array.isArray(wsState.items) ? wsState.items : EMPTY_WORKSPACES.items;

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
          const usage = deriveUsageView(tokenUsage, atlasUsage);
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
            shortId: shortSessionId(id),
            migration: summary.formatStatus === 'migration-required',
          });
        }
        return output;
      }, [
        sessionState, statusMap, membership, workspaceById, usageFallback,
        wsState.pinnedSessionIds, wsState.archivedSessionIds,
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

      const tokens = useMemo(() => queryTokens(query), [query]);
      const rawTokens = useMemo(() => query.trim().split(/\s+/).filter(Boolean), [query]);

      const queryRows = useMemo(() => (
        tokens.length === 0 ? scopeRows : scopeRows.filter(row => rowMatches(row, tokens, workspaceById))
      ), [scopeRows, tokens, workspaceById]);

      const scopeFilteredRows = useMemo(
        () => scopeRows.filter(row => matchesFilter(row, filter)),
        [scopeRows, filter],
      );
      const scopeFilteredIds = useMemo(
        () => new Set(scopeFilteredRows.map(row => row.id)),
        [scopeFilteredRows],
      );

      const chipCounts = useMemo(() => {
        const counts = { all: queryRows.length, active: 0, pinned: 0, running: 0, archived: 0 };
        for (const row of queryRows) {
          if (!row.archived) counts.active += 1;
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
      const sortedRows = useMemo(() => {
        const sorted = filteredRows.slice();
        const byId = (left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0);
        if (sort === 'oldest') {
          sorted.sort((left, right) => (
            (Number(left.s.updatedAt) || 0) - (Number(right.s.updatedAt) || 0)
            || collator.compare(left.title, right.title) || byId(left, right)
          ));
        } else if (sort === 'title') {
          sorted.sort((left, right) => (
            collator.compare(left.title, right.title)
            || (Number(right.s.updatedAt) || 0) - (Number(left.s.updatedAt) || 0)
            || byId(left, right)
          ));
        } else {
          sorted.sort((left, right) => (
            (Number(right.s.updatedAt) || 0) - (Number(left.s.updatedAt) || 0)
            || collator.compare(left.title, right.title) || byId(left, right)
          ));
        }
        return sorted;
      }, [filteredRows, sort, collator]);

      const visibleRows = sortedRows;
      const visibleIds = useMemo(() => new Set(visibleRows.map(row => row.id)), [visibleRows]);
      const limitedRows = visibleRows.slice(0, listLimit);
      const checkedRows = useMemo(
        () => visibleRows.filter(row => checked.has(row.id)),
        [visibleRows, checked],
      );
      const activeCheckedCount = checkedRows.reduce((count, row) => count + (row.archived ? 0 : 1), 0);
      const candidate = inspectedId != null ? (rowsById.get(inspectedId) || null) : null;
      const inspectedRow = candidate && visibleIds.has(candidate.id) ? candidate : (visibleRows[0] || null);

      const q = query.trim();
      const contentPending = q.length >= 2 && (contentSearch.query !== q || contentSearch.status === 'loading');
      const contentDone = q.length >= 2 && contentSearch.query === q && contentSearch.status === 'done';
      const contentFailed = q.length >= 2 && contentSearch.query === q && contentSearch.status === 'error';
      const contentHits = useMemo(() => {
        if (!contentDone) return [];
        const seen = new Set();
        const output = [];
        for (const hit of contentSearch.items) {
          if (!hit || typeof hit.sessionId !== 'string' || seen.has(hit.sessionId)) continue;
          if (!scopeFilteredIds.has(hit.sessionId) || visibleIds.has(hit.sessionId)) continue;
          const row = rowsById.get(hit.sessionId);
          if (!row) continue;
          seen.add(hit.sessionId);
          output.push({ row, snippet: typeof hit.snippet === 'string' ? hit.snippet : '' });
        }
        return output;
      }, [contentDone, contentSearch.items, scopeFilteredIds, visibleIds, rowsById]);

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
      const showSearchEmpty = q.length > 0 && visibleRows.length === 0
        && contentHits.length === 0 && !contentPending && !contentFailed;
      const showScopeEmpty = q.length === 0 && scopeRows.length === 0;
      const showFilterEmpty = q.length === 0 && scopeRows.length > 0 && visibleRows.length === 0;
      const showEmpty = !loading && (showSearchEmpty || showScopeEmpty || showFilterEmpty);
      const showContentSection = q.length >= 2 && (contentPending || contentFailed || contentHits.length > 0);
      const contentLabelKey = visibleRows.length > 0 ? 'search.also' : 'search.found';

      // ------------------------------------------------------ usage projection

      useEffect(() => {
        usageMountedRef.current = true;
        return () => {
          usageMountedRef.current = false;
          usageQueueRef.current.length = 0;
        };
      }, []);

      // Sessions whose usage was cached before the usage projection was
      // registered have tokenUsage but no atlasUsage in their list summary. The
      // Session manager may already consider their projection baseline loaded,
      // so read just this projection through the authenticated usage route
      // and keep the result as a local fallback. Visible rows are read in
      // small batches; the conversation itself is never opened.
      useEffect(() => {
        const queued = [];
        const displayed = visibleRows.slice(0, listLimit);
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
              const batch = usageQueueRef.current.splice(0, 8);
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
      }, [visibleRows, listLimit, loadSessionUsage]);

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
        const nextQuery = query.trim();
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
      }, [query, searchSessions]);

      useEffect(() => {
        if (!toast) return undefined;
        const lifetime = toast.action ? 9000 : toast.tone === 'error' ? 8000 : 5000;
        const timer = setTimeout(() => {
          setToast(current => (current && current.id === toast.id ? null : current));
        }, lifetime);
        return () => clearTimeout(timer);
      }, [toast]);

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
        setQuery(nextQuery);
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
      }

      function clearQueryAndFocus() {
        changeQuery('');
        if (searchRef.current) searchRef.current.focus();
      }

      function searchEverywhere() {
        if (operationLocked) return;
        setScope('all');
        setFilter('all');
        setChecked(previous => (previous.size > 0 ? new Set() : previous));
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
        const metadataMatch = tokens.length > 0
          && rows.some(row => rowMatches(row, tokens, workspaceById));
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
            onClick: () => changeFilter('all'),
          }],
        };
      }

      let dialogNode = null;
      if (dialog && dialog.type === 'renameWorkspace') {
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
              await actions.deleteWorkspace(spec.workspaceId);
              if (normalizedScope === spec.workspaceId) {
                setScope('all');
                setFilter('all');
                setQuery('');
                setChecked(new Set());
              }
              pendingFocusRef.current = 'scope';
              if (narrow) closeDetail(false);
              notify('success', t('toast.workspaceDeleted'), spec.title);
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
            if (count === 1) {
              if (failures.length > 0) throw localizedFailure(describeError(failures[0], t));
              pendingFocusRef.current = 'scope';
              if (narrow) closeDetail(false);
              notify('success', t('toast.sessionDeleted'), spec.items[0].title);
              return;
            }
            if (failures.length === 0) {
              pendingFocusRef.current = 'scope';
              if (narrow) closeDetail(false);
              notify('success', t('toast.deletedMany', { count: deletedCount }));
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
            if (normalizedScope === spec.workspaceId) {
              setScope('all');
              setFilter('all');
              setQuery('');
              setChecked(new Set());
            }
            pendingFocusRef.current = 'scope';
            if (narrow) closeDetail(false);
            notify(
              'success',
              t(deletedCount === 1
                ? 'toast.workspaceSessionsDeletedOne'
                : 'toast.workspaceSessionsDeletedMany', { count: deletedCount }),
              spec.title,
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

      const topBar = h('header', { className: 'atlas-top' },
        h('div', { className: 'atlas-brand' },
          h(BrandMark, { size: 30 }),
          h('div', { className: 'atlas-brand-text' },
            h('span', { className: 'atlas-wordmark' }, t('nav.label')),
            h('span', { className: 'atlas-tagline' }, t('top.subtitle')))),
        h('div', { className: 'atlas-search' },
          h(Icon.Search, { size: 16, className: 'atlas-search-icon' }),
          h('input', {
            ref: searchRef,
            className: 'atlas-search-input',
            type: 'search',
            value: query,
            placeholder: t('top.searchPlaceholder'),
            'aria-label': t('top.searchLabel'),
            autoComplete: 'off',
            spellCheck: false,
            disabled: operationLocked,
            onChange: event => changeQuery(event.target.value),
            onKeyDown: event => {
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                event.stopPropagation();
                changeQuery('');
              }
            },
          }),
          query ? h('button', {
            type: 'button',
            className: 'atlas-search-clear',
            'aria-label': t('top.clearSearch'),
            title: t('top.clearSearch'),
            disabled: operationLocked,
            onClick: clearQueryAndFocus,
          }, h(Icon.Close, { size: 13 })) : null),
        h('div', { className: 'atlas-top-actions' },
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

      const syncBanner = wsState.state === 'error' && !loading
        ? h('div', { className: 'atlas-banner', role: 'status' },
          h(Icon.Warning, { size: 14 }),
          h('span', null, t('error.workspaceSync')))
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
      }, scopeHead, metricsRow, syncBanner, busyBanner, toolbar, selectionBar, listScroll);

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
          onViewCollection: () => viewWorkspaceCollection(inspectedRow),
          canViewCollection: inspectedRow.workspaceId != null
            && inspectedRow.workspaceId !== normalizedScope,
          usageLoad: usageLoads[inspectedRow.id],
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

.atlas-search {
  grid-area: search;
  display: flex;
  align-items: center;
  width: 100%;
  max-width: 420px;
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
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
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
  margin-top: 14px;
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

@container atlaspage (max-width: 860px) {
  .atlas-top {
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      'brand actions'
      'search search';
    row-gap: 12px;
  }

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
`;

    function AtlasSidebarIcon(props) {
      const size = typeof props.size === 'number' ? props.size : 20;
      return h(BrandGlyph, { size });
    }

    return {
      // Pure helpers exposed for the repository's unit tests.
      __test: {
        deriveUsageView,
        formatCompactTokens,
        formatUsageCost,
        usageCostNanos,
        usageCurrencyForLocale,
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
            return workspaces.delete(workspaceId);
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
