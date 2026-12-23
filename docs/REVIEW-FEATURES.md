# 功能审查记录（2026-12-22）

审查对象：工作区 `HEAD (e9e877d)` 之后的工作树改动，规格为 [DESIGN-FEATURES.md](DESIGN-FEATURES.md)。  
审查方式：规格轴由独立审查代理只读检查；标准轴在仓库无 `CODING_STANDARDS.md` / `CONTRIBUTING.md` 的前提下，按仓库约束（零依赖、无构建、Host 输入验证、客户端主题令牌）和 Fowler 代码坏味道基线人工检查。

## Spec 审查发现及处理

| 发现 | 处理 |
| --- | --- |
| Markdown 导出缺少规格要求的工作区字段 | Host 导出补充工作区解析，Markdown / JSON 均带 `workspace`；工作区不可用时写 `Unfiled` |
| 审计追加失败只写日志，没有返回客户端 | `safeAudit` 返回是否成功；回收站 / 删除报告附带 `atlas/audit-failed` warning，客户端以 Toast 提示“操作已完成，但审计未写入” |
| 审计条目缺少工作区信息与计数 | 所有删除 / 回收站 / 工作区审计补充 `workspaces` 与 `counts`（requested / completed / failed）；客户端审计对话框展示多工作区数量 |
| CSV 列多出 `workspaceId`，且没有 500 行上限 | 移除额外列以匹配规格列顺序；CSV 导出超过 500 行拒绝并提示；Markdown / JSON 仍限 50 个会话 |
| 恢复时未检查原工作区目录是否存在就重建工作区 | 先 `stat` 并确认是目录再调用 `workspaceRegistry.create`；目录不存在时保持“未归类”并返回 warning |
| 归档与置顶状态恢复用 `else if`，两者同时为真时丢失置顶状态 | 改为独立的归档、置顶恢复尝试；不可恢复时记录 warning |
| 连续恢复多个会话时，只在下一位仍存在时才能定位，顺序可能颠倒 | 恢复顺序优先用 `nextSessionId`，不可用时按原 `workspaceIndex` 在当前成员中找插入锚点，否则追加 |

## Standards 自查及处理

- 四个 Host POST 路由头部校验、JSON 解析和请求体检查重复；已抽出 `readAtlasJsonRequest` 共用，保留各路由的错误处理与操作语义。
- 新增 CSS 全部使用宿主 `--atlas-*` 语义令牌；未新增第三方依赖、构建步骤或模型请求。
- 新路由、状态仓库、回收站路径、导出内容和审计读取沿用既有的输入校验与 owner-only 认证模式。
- 遗留观察（非本轮阻塞）：客户端仍是单文件模式（由 Module Loader 约束决定），Host 也继续集中在单文件中；`TrashDialog` 与 `AuditDialog` 的遮罩 / 初始焦点恢复逻辑存在少量重复，后续再抽公共对话框壳更合适。

## 验证

- `node --check client.js host/impl.js`
- `npm test`：38 项通过
- 临时无 React 依赖的浅渲染冒烟：`AtlasPanel` 初始渲染以及 `TagEditor`、`TagBulkEditor`、`TrashDialog`、`AuditDialog`、`ExportDialog` 均可渲染
- `npm pack --dry-run`：15 个文件正常打包

## 回收站无法使用复核（2026-12-22 晚）

- 复核发现 DSH Host 进程自 2026-12-18 起持续运行，上次更新后运行中的 Host 仍使用旧模块，没有新的 `/api/session-atlas/data` 路由；Client 与 Host 版本不一致时回收站会表现为空或操作无响应。
- 处理：通过禁用 / 重新启用 `include:session-atlas` 强制重载 Host 与 Client。随后在真实 Host 进程中直接验证了 `state`、`tags.update`、`views.save` / `views.delete`、`trash.move`、`trash.restore`、`audit.list`、`export`、`usage` 与 `pricing` 路由。
- 验证 `trash.move` / `trash.restore` 时先备份了一个 517 字节的冷会话，移入回收站后恢复并逐文件对比一致；测试产生的状态和审计记录已清理。
- 客户端补充：数据路由不可用时提示刷新页面或重启 DSH，并禁用回收站入口与保存视图，避免把“Host 未加载”误判为空回收站。
- 验证完成后需刷新 DSH 页面；Host 与 Client 更新不同步时，仅刷新页面可能仍不足，需要重新启用插件或重启 DSH。

## 回收站恢复后标题变“未命名”修复（2026-12-22 深夜）

- 根因：`trash.move` 之前调用了 `dropProjectionCache`。DSH 的冷会话列表摘要（标题、更新时间、列表投影）来自持久化投影缓存；缓存被删除后，文件虽然恢复、工作区成员也已恢复，但列表只能显示无标题摘要。`sessionController.list` 的 `projections` 为空，工作区原始成员列表实际包含恢复的会话。
- 修复：移入回收站时保留投影缓存；仅在永久删除回收站条目 / 清空回收站时调用 `dropProjectionCache`。恢复时若发现缓存缺失（兼容旧版本留下的回收站条目或已恢复会话），通过 `sessionQuery.observeSession` → `sessions.prepare(..., { mode: 'restore' })` → `sessionProjectionCache.write(session)` 重建标题和列表摘要，不打开会话、不发起模型请求；随后发出 `api-session/added`。
- 真实 Host 复核：两个此前恢复的会话均通过上述路径重建了 18 个投影（含标题），`sessionController.list` 能返回标题，工作区仍分别为原工作区；随后 Host 重新加载仍保持标题。测试覆盖回收站期间保留缓存、永久删除时清理缓存，以及缺失缓存的重建路径（38 项测试通过）。
