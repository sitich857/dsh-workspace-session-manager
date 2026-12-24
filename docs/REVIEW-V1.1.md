# V1.1 功能审查记录

审查对象：`HEAD (5dad5a4)` 之后的新增 v1.1 工作树改动，规格为 [DESIGN-V1.1.md](DESIGN-V1.1.md)。

## 规格轴自查

| 功能 | 核对结果 |
| --- | --- |
| 待处理中心 | 顶栏计数、自动关注 / 手动标记分组、完成 / 查看 / 打开、`pending` 筛选与 `is:pending` 共用 `isPendingRow`；已归档会话保留标记但不在中心与筛选中出现 |
| 会话备注 | 每会话一条，2000 字符上限，Host 与 Client 使用一致的换行规范化 / 控制字符校验；保存、删除、行内图标、搜索命中、回收站保留与永久清理均已接线 |
| 相对日期筛选 | 今天 / 昨天 / 近 7 / 30 / 90 天按本地日历计算；视图持久化 `datePreset` 并保持相对；自定义日期切换时清除预设；`now` 每分钟刷新并驱动筛选重算 |
| 筛选结果费用汇总 | 搜索或筛选生效时用量条汇总最终 `visibleRows`（分页前）而非当前页；显示结果数量、无结果与无用量提示；未筛选时保持范围汇总；顶部范围计数不混入筛选 |
| 快捷搜索 | `/` 与 Ctrl/Cmd+K、操作符解析、带引号 / 转义值、快捷建议、标签建议、最近搜索、前 5 条结果键盘选择、本地与服务端搜索分离均已实现并测试 |

## 标准轴自查

- Host 输入校验：`notes.update` 校验会话 ID、类型、长度与控制字符；`pending.update` 校验批量范围、布尔值、重复 ID；`datePreset` 仅接受固定枚举；`filter` 扩展 `pending`；ID 校验拒绝 `__proto__` / `constructor` / `prototype`。
- 持久化：`notes` / `pending` 为 `state.json` 版本 1 的可选增量字段，缺失按空对象读取，损坏仍按 `atlas/invalid-state` 拒绝且不覆盖；写入继续使用串行队列与原子替换。
- 回收站 / 删除：移入与恢复保留备注和待处理标记；永久删除会话、永久删除回收站条目与清空回收站清理二者；标签清理路径统一改名并覆盖三项元数据。
- Client 状态：新增数据只在 Host 返回完整 state 时批量替换；备注编辑按会话 key 重置本地草稿；待处理标记复用行级 busy 集合防止重复提交；快捷搜索面板失焦 / Esc / 打开对话框时关闭。
- 可访问性：搜索框使用 combobox / aria-expanded / aria-controls / aria-activedescendant；快捷结果使用 listbox / option；待处理中心复用对话框焦点陷阱与关闭后焦点恢复；列表与详情按钮提供包含会话标题的 aria-label。
- 样式：全部新增 CSS 使用宿主 `--dsw-alias-*` 语义令牌、现有 `--atlas-*` 派生变量与容器查询，不引入新依赖或构建步骤。
- 文档与元数据：`README.md`、`README.en.md`、`docs/DETAIL.md`、`docs/DETAIL.zh.md`、`locale/*.json`、`package.json` 同步到 1.1.0；新增 `DESIGN-V1.1.md` 与本审查记录。

## 自查发现及处理

| 发现 | 处理 |
| --- | --- |
| 自定义日期存在时，“不限时间”筹码仍因 `datePreset === ''` 显示为选中 | 仅当预设为空且起止日期均为空时选中“不限时间” |
| 部分浏览器点击快捷面板按钮时按钮不抢焦点，失焦可能先关闭面板导致点击丢失 | 快捷面板内按钮 `mousedown` 阻止默认聚焦变化，点击后由处理函数显式关闭面板 |
| 打开对话框后快捷面板状态可能残留 | `dialog` 变化时主动关闭快捷面板 |
| 备注保存后带首尾空白的草稿未同步为已保存的清理文本 | 保存 / 删除成功后同步本地草稿 |
| 保存视图 / 快捷搜索失败场景中文案需避免与下方对话内容命中混淆 | 快捷面板无本地匹配提示改为“没有标题、标签或备注匹配” |

## 独立审查发现及处理

另由只读审查代理对完整 diff 做了规格、状态、React 与可访问性检查。未发现阻塞问题，提出的 8 项改进均已处理：

| 发现 | 处理 |
| --- | --- |
| 对话内容命中只受范围 / 筛选筹码约束，未再校验 `tag:` / `note:` / `is:` 操作符 | `contentHits` 额外通过 `rowMatchesParsedQuery` 校验操作符（自由文本留空），并补充依赖；文档明确对话附加命中不计入筛选结果费用汇总 |
| 快捷条件追加路径不可达，去重使用子串判断（如 `tag:workshop` 抑制 `tag:work`） | 查询结果面板下方保留快捷筛选 / 标签筹码并可追加；新增 `appendQuickOperator` 按解析后的 token 精确去重；应用后静默恢复搜索框焦点并关闭面板 |
| `formatSearchFilter` 未给含反斜杠的值加引号 | `needsQuotes` 纳入反斜杠，并补充转义往返测试 |
| 快捷标签按字母序取前 4 个而非常用标签 | 按标签出现次数降序（同频按排序器）取前 4 个 |
| 英文筛选结果数量缺少 “Filtered results ·” 前缀 | 改为 `Filtered results · {visible} / {total} sessions` |
| `datePreset` 非空时仍校验 `from` / `to` | Host 在预设非空时直接规范化为空字符串并跳过日期校验，补充测试 |
| `clientStateFromHost` 对待处理时间戳接收数字字符串 / `null` | 与 Host 一致：要求对象条目且时间戳为非负有限数字 |
| README 引用了不存在的 `REVIEW-V1.1.md` | 新增本文件并同步打包验证数量 |

## 验证

- `node --check client.js host/impl.js test/client.test.mjs test/host.test.mjs`
- `npm test`：44 项通过（Host 18 项，Client 23 项，Manifest 3 项）
- 无 React 依赖的浅渲染冒烟：`AtlasPanel`（空数据与有数据、快捷筛选 / 结果面板、高级筛选日期预设、待处理弹窗）、`SingleInspector`、`PendingCenterDialog`、`NoteEditor` 均可渲染
- `npm pack --dry-run`：18 个文件正常打包（版本 1.1.0）
- 双语字典键数量一致（470 / 470）

## 已知边界

- 最近搜索只存于浏览器 `localStorage`，不随 Host 状态同步，也不跨设备共享；存储不可用时降级为仅在当前页面生命周期内保留。
- 待处理中心不提供截止时间、提醒或自动清零；自动关注项依赖 DSH 实时状态解除，手动标记需用户点击完成。
- 单条备注上限 2000 字符，不支持多条 / 富文本 / 附件。
- 相对日期按运行浏览器的本地时区计算，不跟随 Host 时区。

## 合并前代码审查（2026-12-24）

按仓库 Standards 轴（零依赖、无构建、Host 校验与失败关闭、客户端主题令牌）与 Spec 轴（`DESIGN-V1.1.md`）复查工作树 diff。未发现硬性标准违规或功能缺失；处理的判断项：

- 合并 `toggleRowPending` / `completePendingRow` 的重复提交流程为 `runPendingUpdate`，并改用 `readableFailure` 保留本地化错误。
- 合并 `NoteEditor` 保存 / 删除的重复 busy / error 流程为 `runAction`。
- 合并快捷搜索空查询与输入查询两处重复的快捷筛选 / 标签筹码渲染为 `quickFilterChips` / `quickTagChips`。
- 移除未使用的 `.atlas-quick-results-head` 样式与 `quickTags` 别名。

保留的判断项：日期预设枚举在 Host / Client 各保留一份（与现有标签、备注校验常量一样属于跨运行时边界，避免引入构建或共享模块）；待处理行模型继续使用扁平字段；快捷面板保留在 `AtlasPanel` 内联以维持单文件结构。

Spec 轴复查补充修正：`/` 聚焦搜索框不再全选现有文本（仅 `Ctrl/Cmd+K` 全选）；待处理徽标覆盖自动关注与手动标记的完整待处理集合；输入查询时点击快捷筛选 / 标签筹码保持面板打开以继续追加；搜索词与保存视图统一限制为 500 字符；Host 测试补齐损坏 `pending` 状态与永久删除元数据清理路径；`DESIGN-V1.1.md` 同步澄清顶栏计数、详情徽标位置、最近搜索记录时机与“查看详情”清理范围。
