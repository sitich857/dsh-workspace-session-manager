# 标签、视图、回收站、导出与删除审计设计

本文记录 2026-12 新增功能的设计决定。实现遵循现有原则：不引入第三方依赖、不增加智能体工具、不发起模型请求；客户端不直接访问磁盘，Host 对路径和输入做校验。

## 范围

| 功能 | 交付内容 |
| --- | --- |
| 标签 | 单会话添加 / 移除标签，批量添加 / 移除，行内标签摘要，按标签筛选 |
| 保存视图 | 保存、应用、更新、删除命名视图；保存范围、快捷筛选、搜索词、排序和高级筛选 |
| 高级筛选 | 标签（任一匹配）、模型、智能体预设、最近活跃日期范围、Token 上下限、需要迁移、含未计价 Token |
| 回收站 | 移入回收站、恢复、永久删除单条、清空；保留原工作区位置及归档 / 置顶状态 |
| 导出 | 单条或所选会话导出 Markdown、JSON；按面板当前价格与用量导出 CSV 元数据 |
| 删除审计 | 记录回收站操作与永久删除；面板内查看最近记录 |

不在本轮范围：自动过期清理、跨设备同步、导出附件二进制、导出回收站内尚未恢复的会话、删除审计的修改 / 删除（日志只追加）。

## 持久化

所有数据归 Host 所有，位于 `$DSH_HOME/session-atlas/`（默认 `~/.dsh/session-atlas/`）。旧的 `pricing.json` 保持不变。

```text
session-atlas/
  pricing.json            # 既有价格设置
  state.json              # 版本 1：标签、保存视图、回收站元数据
  trash/<entryId>/<n>/    # 回收站会话目录内容（n 为原目录序号）
  audit.jsonl             # 只追加的 JSON Lines 审计日志
```

`state.json` 形状：

```json
{
  "version": 1,
  "tags": { "<sessionId>": ["重点", "待跟进"] },
  "views": [{
    "id": "uuid", "name": "高消耗", "createdAt": 0, "updatedAt": 0,
    "state": {
      "scope": "all", "filter": "active", "sort": "cost", "query": "",
      "advanced": {
        "tags": [], "model": "", "preset": "", "from": "", "to": "",
        "minTokens": null, "maxTokens": null,
        "needsMigration": false, "hasUnpriced": false
      }
    }
  }],
  "trash": [{
    "id": "uuid", "sessionId": "session-...", "title": "...", "movedAt": 0,
    "dirs": [{ "root": "/abs/session/root", "relative": "project/session", "blob": "0" }],
    "workspaceId": "ws", "workspaceTitle": "...", "workspacePath": "/abs/project",
    "workspaceIndex": 0, "nextSessionId": null, "archived": false, "pinned": false
  }]
}
```

约束：

- 状态读写由 Host 内的串行队列保护；写入使用临时文件 + 原子替换，文件权限 `0600`，目录 `0700`。
- 读取到损坏的 `state.json` 时**拒绝操作**（`atlas/invalid-state`），绝不把它当作空状态覆盖，以免丢失回收站索引。文件不存在才表示空状态。
- 标签去首尾空白、压缩连续空白；每会话最多 12 个，每个最多 32 个字符；按不区分大小写去重。
- 每个会话最多 12 个标签；保存视图最多 50 个，名称最多 60 个字符且不区分大小写唯一。
- 回收站元数据由 Host 生成。`dirs[].root` 必须是绝对路径，`relative` 不能是绝对路径或包含 `..`；恢复时再次校验目标必须位于原根目录内部。`blob` 只能是数字序号。
- 审计日志使用 `appendFile` 追加；单条写入失败不影响已完成的删除，但会记录警告并向客户端返回提示。读取时跳过损坏行。

## Host 路由

新增同源、经连接层认证、仅 owner 使用的 `POST /api/session-atlas/data`，要求 `x-dsh-atlas: 1`。沿用现有定价路由的请求体校验与 `atlas/*` 错误码风格。

| `action` | 请求 | 响应 `value` |
| --- | --- | --- |
| `state` | — | `{ state: { tags, views, trash } }`（`trash` 不含内部目录映射） |
| `tags.update` | `{ updates: [{ sessionId, tags: string[] }] }` | `{ state }` |
| `views.save` | `{ view: { id?, name, state } }` | `{ state }` |
| `views.delete` | `{ id }` | `{ state }` |
| `trash.move` | `{ sessionIds }` | `{ state, report }` |
| `trash.restore` | `{ entryIds }` | `{ state, report }` |
| `trash.purge` | `{ entryIds }` | `{ state, report }` |
| `trash.empty` | — | `{ state, report }` |
| `audit.list` | `{ limit? }`（默认 200，最大 500） | `{ entries, total }` |
| `export` | `{ format: "markdown" \| "json", sessionIds }` | `{ file: { filename, mime, content } }` |

`report` 统一包含 `completed` 与 `errors` / `warnings`，客户端根据结果刷新状态并提示部分失败。

## 回收站语义

- `trash.move` 先复用现有删除预检：拒绝仍有活动工作的会话；空闲在线会话先按下线生命周期释放。随后把 JSONL 会话目录（包含可能的 `.zstd` / `.lock` 等全部内容）移动到 `trash/<entryId>/<n>/`，**保留该会话的投影缓存**（否则恢复后标题和列表摘要会丢失），清理工作区记账，并通知 DSH 会话目录移除。只有永久删除回收站条目或清空回收站时才清理投影缓存。
- 移动目录优先 `rename`；跨文件系统时回退到递归复制后删除源目录。单个会话移动中途失败时反向恢复已移动目录。
- 不会移动：其他会话、项目文件、附件；标签保留；原归档 / 置顶、工作区与顺序信息写入回收站元数据。
- 恢复时：
  1. 校验条目存在、目标路径安全且会话当前不存在（避免覆盖）。
  2. 把目录移回原路径；失败时回滚本次已恢复的目录。
  3. 原工作区仍存在则重新挂入；原工作区已删除但目录仍存在则尝试按原名称重建后挂入；否则会话回到“未归类”。按记录的下一会话恢复顺序，恢复归档 / 置顶状态；任何一步失败作为 warning 返回，不丢失会话。
  4. 尽力通过 `sessionController.list` 取得合法摘要并发出 `api-session/added`，让已打开页面刷新。若 DSH 版本不支持，仍以磁盘恢复为准，提示用户刷新。
  5. 写入审计并移除回收站条目。
- 永久删除回收站条目只删除 `trash/<entryId>/` 与元数据，同时清理该会话标签；不触碰当前活动会话。
- 回收站不自动过期清空；由用户显式永久删除或清空。空回收站和永久删除都走危险确认。

## 标签与保存视图

- 标签是可选的本地组织数据，不写入会话日志，不影响模型上下文。删除活动会话后清理标签；移入回收站保留，永久清除回收站时清理。
- 保存视图只保存界面筛选状态，不保存勾选、抽屉、打开 / 选中会话等临时状态。应用视图会清空当前勾选。
- 视图状态中的 `scope` 允许 `all`、`unfiled` 或安全的工作区 ID；不存在的 ID 在客户端回退到 `all`。`filter`、`sort` 只接受固定枚举。

## 客户端界面

- 顶部：`回收站（N）`、`删除审计` 按钮。
- 列表工具栏下方新增工具条：已保存视图下拉、保存视图、删除当前视图、高级筛选按钮（带激活数量）。高级筛选展开为内联面板，字段变化即时生效。
- 会话行显示标签摘要；检查器新增标签编辑区；批量检查器提供批量添加 / 移除标签。
- 检查器和批量检查器新增导出入口，导出对话框选择 Markdown / JSON / CSV。CSV 在客户端基于当前行数据、当前价格和用量生成，包含标签。Markdown / JSON 经 Host 读取当前会话日志生成，只读、不打开 Agent。
- 回收站与删除审计使用独立对话框；永久删除、清空回收站沿用确认和焦点管理。

## 导出格式

- **Markdown**：按当前模型表面（surface）的用户、助手与工具结果生成可读文本；读取失败时回退到日志中的用户 / 助手事件。包含标题、会话 ID、工作区、导出时间。批量导出按会话分节。
- **JSON**：保留 `sessionQuery.readSession` 返回的原始 header、继承事件数与全部事件，并附加标题与导出时间；批量导出为 `{ exportedAt, sessions: [...] }`。
- **CSV**：一行一会话，列为会话 ID、标题、工作区、路径、归档、置顶、运行、状态、预设、更新时间（ISO）、总 Token、已计价 Token、未计价 Token、人民币费用、美元费用、模型摘要、标签。
- Markdown / JSON 单次最多 50 个会话；CSV 支持当前勾选项（与面板列表一致，受 500 条批量限制）。导出不改变会话、不写审计。

## 删除审计

记录动作：`trash.move`、`trash.restore`、`trash.purge`、`trash.empty`、`delete.sessions`、`delete.workspace`、`workspace.remove`。每条包含 `id`、`time`、`action`、`outcome`（`success` / `partial` / `failed`）、会话或条目 ID 列表、工作区信息、计数和错误摘要。由预检直接拒绝、没有发生写入的请求不记审计。审计在 Host 内记录，客户端只负责展示。

## 实现顺序与验证

1. Host：状态存储、校验、数据路由；标签 / 视图动作；回收站文件移动与恢复；审计与导出。单元测试覆盖校验、原子写、目录移动 / 回滚、路由拒绝非法输入。
2. Client：数据加载、标签、视图、高级筛选；回收站 / 审计 / 导出界面；双语字典与样式。
3. 文档同步，运行 `npm test`、`npm pack --dry-run`，重新组合插件，检查插件仍为 active。
4. 代码审查：重点检查路径安全、恢复冲突与回滚、持久化损坏行为、React 状态与可访问性。
