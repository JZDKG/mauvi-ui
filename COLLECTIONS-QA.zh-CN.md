# E1 · 任务队列、收件箱与会话侧栏

[AgentQueue](src/components/AgentQueue.tsx) · [AgentInbox](src/components/AgentInbox.tsx) · [SessionSidebar](src/components/SessionSidebar.tsx) · [组合示例](src/CollectionDemo.tsx) · [行为测试](tests/collections.spec.ts) · [逐帧数据](COLLECTIONS-FRAMES.csv)

运行 `npm run dev`，访问 `/?lang=zh#components/agent-queue`。在示例选择器内切换场景。全部操作均使用本地数据。另可打开 `#components/agent-inbox` 和 `#components/session-sidebar` 查看独立组件。

## 验收路径

1. 在「实时时间轴」按住或悬停暂停按钮，再点击暂停、调整并发、恢复。检查状态文案、深色图标及实时脉冲。减少并发后，未分配的任务返回等待队列。
2. 选择「任务列表」。展开第一条任务，前往下一页，再点「定位当前任务」。原任务重新展开并获得焦点。依次检查等待处理、已中断、失败、排队中、运行中、已完成、已取消。筛选时回到第一页。切换每页条数后，之前的页首任务应仍在可见范围。
3. 在「任务收件箱」展开一项，再切换看板和列表。用方向键、Home 和 End 选择筛选标签。点击隐藏项的定位按钮，返回包含该任务的页面。等待用户输入与审批操作相互独立，只有原有的审批状态提供批准和拒绝操作。
4. 在「会话侧栏」搜索“索引”，切换「全文」，再打开「需要处理」。尝试加载更多，会话按项目分组。选中后清空搜索，若当前会话在后续批次，可点「定位当前会话」。
5. 选择 Pagination 查看与 Affect UI 同数据的控件。共 1,284 条，每页 25、50 或 100 条。第一页和末页分别禁止向前、向后越界。

## 接口和边界

- [任务列表](src/components/task-history.tsx) 通过 `<AgentQueue mode="history" items={tasks} pageSize={20} />` 启用。原有的 `jobs` 时间轴与 `tasks` 调度队列保留。传 `activeId` 和 `onSelect` 可让宿主管理选中项。
- 远程模式用 `loadPage({ state, cursor, limit }, signal)` 替代 `items`。默认上限 20。返回 `{ items, nextCursor? }`。切换状态会重置游标并取消旧请求，重复游标会停止继续前进，重试保留失败的查询。定位已选远程任务会用上次记录的状态和游标重取该页。若服务端移动或删除了该任务，精确定位仍需宿主支持按 ID 查询。
- 收件箱传 `allStates` 和 `pageSize`。兼容旧的 `waiting`、`done`。会话侧栏传 `browse`，本地全文匹配标题、项目和可选的 `searchText`。远程查询由 `onSearch({ search, scope, attention }, signal)` 接收，非空查询防抖 250 ms。宿主响应取消信号并维护累计去重后的会话列表，通过 `hasMore`、`onLoadMore`、`loading`、`error` 和 `onRetry` 控制后续请求。

Mauvi 规则来自 [TaskQueuePanel](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/TaskQueuePanel.tsx)、[TaskList](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/TaskList.tsx) 和 [SessionList](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/SessionList.tsx)。未引入 Mauvi Agent 依赖。

## 逐帧对照

| 参考 | 比较区域 | 重点 |
| --- | --- | --- |
| [Agent Queue](https://www.affectui.com/components/agent-queue) | 顶部操作栏 | 1,400 ms 实时脉冲，暂停、恢复、减少和增加并发，140 ms 悬停，深色图标 |
| [Agent Inbox](https://www.affectui.com/components/agent-inbox) | 标题与布局切换栏 | 看板和列表的 SVG、悬停、按下后的选中态及 180 ms 切换 |
| [Pagination](https://www.affectui.com/components/pagination) | 整个分页控件 | 上一页、下一页、每页条数及范围，120 ms 页码过渡和 140 ms 阴影过渡 |

分页基于 [Affect UI 的 MIT 源码](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/components/pagination-clean.tsx)，许可随安装清单分发。队列和收件箱操作栏依据演示站可见 DOM、SVG、样式和浏览器动画实测。未找到会话侧栏的同名公开演示，全文筛选、任务历史、数据加载与定位单独做功能验收。

使用 Chromium、DPR 1 和 Inter。取两边实际渲染的对应控件，在同尺寸的独立容器内对齐起点。冻结浏览器动画后按 60 Hz 设置时间，另取区间终点。对照每个像素、节点层次、文字、几何、关键计算样式、伪元素、选择与焦点状态、SVG 属性和路径、动画时长、缓动与关键帧。组件类名及生成的 ID 不列入相等条件。浅色和深色各 258 对，390 像素窄屏浅色 206 对。窄屏沿用桌面指针，布局切换栏按上游隐藏按钮，因此不模拟这四个不可见交互。

共 56 个环境与状态组合、722 对帧，86,792,640 个像素位置。差异像素和最大通道差均为 0，采集的 DOM 字段、SVG 及动画参数一致。仅适用于上述采样区域和参考配色，未对整个时间轴、看板全文、侧栏或其他浏览器作像素一致承诺。

### 窄屏布局切换

在 520 px 及以下的收件箱工具栏中保留两个 32 px 的图标选项和本地化无障碍名称。原站在此宽度隐藏布局开关。该移动端扩展单独验证，桌面参考帧不覆盖此变化。320 px 验收从目录打开收件箱，切换到列表，核对选中状态和页面宽度。
