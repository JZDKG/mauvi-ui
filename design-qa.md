# Mauvi UI 五个组件的设计复核

本轮输入框的菜单、悬停和语音逐项测量见 [Agent 输入框交互对照](./CHAT-COMPOSER-QA.zh-CN.md)。

## 范围与方法

对照 [Affect UI Web 组件展示](https://www.affectui.com/components) 的 Clean 浅色演示。在 Chromium 中检查公开的 DOM、计算样式、位置、状态变化、交互和 API 说明。以改动前的 Mauvi UI `6def93a` 为基线，功能由本项目独立实现。对照页上方运行 Mauvi 组件，下方并排展示两站截图，折叠区保留原版 Mauvi 预览。

| 核对项 | 公开参考 | Mauvi 实测或实现 |
| --- | --- | --- |
| 输入框主体 | 宽度上限 560 px，空白状态主体高 106 px，底栏高 36 px | 560 × 142 CSS px，展示页缩放后 680 × 172.41 px |
| 文字和操作区 | 13 px 字号，20 px 行高，按钮高 28 px，圆角 16 px | 相同尺寸，书写区从 40 px 自适应增高 |
| 弹层 | 加号同宽，审批宽 468 px，其他菜单宽 260 px | 受容器宽度和可见高度限制，超出时在菜单内部滚动，键盘焦点跟随选项 |
| 配色 | 浅色底层 #f5f5f5，次要文字为黑色 45% 透明度，说明文字为黑色 36% 透明度 | 对照页可切换参考灰度。组件默认加深次要文字以通过 AA 检查 |
| 桌面画布 | 队列和瀑布图 756 px，树 760 px，地铁图 804 px | 在 1440 px 宽视口中分别为 756、756、760、804 px |
| 窄屏 | 审批缩为图标，队列堆叠，瀑布条移到名称下，树改为缩进，地图整体缩放 | 320 px 浏览器中五个详情页均无整页横向滚动。密集地图的站名会随之缩小，可点站点查看详情 |

## 实际交互

- [ChatComposer](https://www.affectui.com/components/chat-composer) 有 5 组菜单、9 个添加入口、3 种审批、7 个默认模型、4 个目录及 3 个应用。覆盖计划开关、目录反选、应用多选、录音确认和撤销、输入法组合键、Shift+Enter、发送与停止。窗口尺寸变化时重新定位菜单，切换审批模式带有模糊过渡。输入框的 `onSubmitPrompt` 可接收完整配置。选中权限本身不会获得系统权限。
- [AgentQueue](https://www.affectui.com/components/agent-queue) 的任务从队列进入工作槽，进度和限流状态随时钟更新，完成与失败分别计数。可调并发、暂停、置顶、取消和重试。图表根据入队、开工和完成时间采样。
- [TraceWaterfall](https://www.affectui.com/components/trace-waterfall) 的条形和当前时刻线随运行推进。六项总量包含折叠的子调用。Enter 查看调用详情，Esc 恢复行焦点，左右方向键控制分支。
- [AgentTree](https://www.affectui.com/components/agent-tree) 的节点位置和连线同步变化。节点和汇总栏可打开决策窗口，拒绝或失败可恢复。演示重试创建新节点并保留首次尝试。
- [AgentMetroMap](https://www.affectui.com/components/agent-metro-map) 的 6 条线路有 21 个站点。测试中列车在 Review 等待，批准后从第 4 站继续到第 7 站 Production，拒绝则停止。覆盖换乘、键盘选择和只有一个站点的线路。

## 复测与边界

在仓库根目录运行 `npm test`。新增测试见 [agent-views.spec.ts](./tests/agent-views.spec.ts)。检测包含 Chromium、明暗主题、键盘、窄屏、减少动态效果及 axe 自动检查。自动检测不能代替人工使用各类读屏软件。宿主需自行提供任务事件、鉴权、应用授权、文件上传、模型和语音转写。

灰度对照样式在 [chat-composer-reference.css](./examples/chat-composer-reference.css)。在组件详情页选择 Affect UI 即可对照。也可引入该样式并给浅色外层添加 `data-composer-tones="reference"` 即可。该配色的部分小字低于 WCAG AA 的 4.5∶1 正文要求，仅用于视觉对照。对照页“参考灰度”开关不影响提交行为。

原站付费源码不可见。输入框图标几何取自公开演示的 SVG，其他图标使用开放授权素材与本地绘制。动画时长、弹簧、图表取样和任务事件按可观察结果实现。各站数据及播放时点不同，未作逐帧一致性承诺。

## 验证结果

首次全库运行发现输入框浅灰标签对比度不足，后续在鼠标悬停的状态下又发现地铁图例过淡。已加深默认文字、提高未聚焦图例的不透明度，并调整读屏名称和菜单结构。浅色对照样式单独提供，不参与默认主题测试。

- 生产站点和组件库构建通过，52 个注册项与源文件一致。打包、类型和服务端渲染等 7 项 Node 检查通过。
- 分批回归覆盖 87 个浏览器用例。原 52 个演示页的自动可访问性复测通过。最后用生产构建复测本轮新增的 8 项，全部通过，包括五个新版视图和审批菜单的明暗主题检查。
- 离线 HTML 在断网 Chromium 页面载入，验证了参考灰度切换时保留草稿、示例语音提交、五个视图的窄屏布局、重试和批准后继续行进。环境限制直接打开本地文件网址，离线检查通过加载 HTML 内容完成。

## C5 空态、通知与加载

[对照及验收范围](./FEEDBACK-QA.zh-CN.md) · [逐帧记录](./FEEDBACK-FRAMES.csv)

公开演示的 34 个状态分别在桌面浅色、桌面深色和 390px 浅色下采集。统一时钟与浏览器合成条件后，1,437 对帧的差异像素为 0。另检查了 320px 宽度、重试期间的旧数据位置、键盘关闭后的焦点和减少动态效果设置。Mauvi 专属场景独立验证。

final result: passed

## C6 完整对话记录

[对照与验收范围](./THREAD-TRANSCRIPT-QA.zh-CN.md) · [逐帧记录](./THREAD-TRANSCRIPT-FRAMES.csv)

Agent / Thread 对话列共 13 个状态，分别在桌面浅色、深色与 390px 浅色下采集。1,104 对受控帧的差异像素为 0。另检查多轮回放、审批、核对回执、上下文压缩、键盘与滚动跟随。

final result: passed

## D1 · PlanExploration

英文 Thinking State 参考示例覆盖 3 种显示条件、20 段状态，共 1,620 对采样帧。统一时钟与合成条件后，记录的节点字段、SVG、动效参数和像素均相同。等待、恢复、重试、任务及问答通过独立功能测试核验。详见 [核验说明](./PLAN-EXPLORATION-QA.zh-CN.md) 和 [逐帧记录](./PLAN-EXPLORATION-FRAMES.csv)。

## D2 · PlanInputContext

规划依据默认折叠，按需显示原始目标、对话、附件和精修记录。以 Context Window 的前三组来源为对照，三种显示条件共 678 对采样帧零像素差异。数字滚动只核对更新前后，业务扩展另测。见 [核验说明](PLAN-INPUT-CONTEXT-QA.zh-CN.md) 和 [逐帧记录](PLAN-INPUT-CONTEXT-FRAMES.csv)。

## D3 · PlanDraftEditor

Agent Plan Clean 的五步计划覆盖拖动、键盘编辑、增删、运行、失败重试和完成。三种条件共 1,986 对采样帧，逐通道和所采集的 DOM、SVG、动效参数均无差异。Mauvi 草稿的依赖、版本冲突和精修建议单独验收。见 [核验说明](PLAN-DRAFT-EDITOR-QA.zh-CN.md) 和 [逐帧记录](PLAN-DRAFT-EDITOR-FRAMES.csv)。

## D4 · AgentPlan / PlanWorkbench

两个入口各自挂载对照 Agent Plan Clean 的 31 种状态，明暗桌面和浅色窄屏合计 3,972 对帧。单任务只读清单和执行看板另测 678 对状态图标。所有采样的逐通道差值均为零。业务界面由宿主控制，单独验收授权、版本、执行器、依赖、冲突与验收目标。[方法与范围](PLAN-VIEWS-QA.zh-CN.md)。

## D5 · PlanDockTray

任务弹层在浅色、深色和窄屏的 29 个交互段共对照 1,671 对帧，像素及采集字段一致。输入框上方的单计划托盘单独验证 Run Controls 的入场动效和外框，69 个取样点的位移、透明度与模糊一致。业务验收覆盖任务定位、审批优先、等待验收、工单回退和只暂停后续派发。[采样方法与边界](PLAN-DOCK-TRAY-QA.zh-CN.md)。

## D6 · PlanChanges

英文时间轴在桌面明暗和窄屏浅色的 14 个片段共对照 1,122 对采样帧。像素、采集字段、SVG 和动画参数一致。变更与交接另按 Mauvi 的规则验证版本、依赖、回执与过期请求。[验收步骤与测量范围](PLAN-CHANGES-QA.zh-CN.md) · [逐帧结果](PLAN-CHANGES-FRAMES.csv)

## D7 · ResearchTaskSettings

- 用 Affect UI 的 Select、Switch、Text Field 分别对照浅色、深色和窄屏。修正表单控件字体继承与开关键盘焦点轮廓。828 对帧的像素、采集的 DOM 字段、SVG 和动效参数无差异。
- 组合表单根据 Mauvi 新建任务规则验收。外部开发执行器省略内置模型参数，显式零次返工和继承默认值分别处理。详见[验收说明](RESEARCH-TASK-SETTINGS-QA.zh-CN.md)和[逐帧记录](RESEARCH-TASK-SETTINGS-FRAMES.csv)。

## E1 · AgentQueue / AgentInbox / SessionSidebar

- 按 Affect UI 演示修正队列状态脉冲、深色图标、收件箱布局切换和分页。上述三处的 722 对采样帧中，像素、采集字段、SVG 和动画参数均无差异。
- 七种任务状态、跨页定位、游标重试、会话全文搜索及加载更多按 Mauvi 规则另验。详见[验收说明](COLLECTIONS-QA.zh-CN.md)及[逐帧记录](COLLECTIONS-FRAMES.csv)。

## E2 · RetryTaskForm

See [the interaction audit](RETRY-TASK-FORM-QA.zh-CN.md) and [frame data](RETRY-TASK-FORM-FRAMES.csv). Compare Select, Text Area and Button in isolation, including a full redraw of button SVGs on both sides. Test the inline workflow separately for draft recovery, unavailable executors, version conflicts and replay of an unacknowledged submission. The local demo has no connection to Mauvi Agent.

## E3 · TicketResultPanel

The [result panel audit](TICKET-RESULT-PANEL-QA.zh-CN.md) records 333 frame pairs for the Review Center heading, approval action and receipt. [Frame data](TICKET-RESULT-PANEL-FRAMES.csv) covers geometry, computed styles, SVG attributes, keyframes and color differences. Separate workflow tests exercise version changes, duplicate submission, cancellation and stale responses.

## E4 · ArtifactCard / DeliveryPdfPreview

[验收说明](DELIVERY-QA.zh-CN.md)与[逐帧数据](DELIVERY-FRAMES.csv)包含文件行、重试按钮和紧凑分页的 543 对帧。采样区域内的像素和已记录的 DOM、SVG、动效字段均一致。下载失效、内联打开、宿主预览、真实多页 PDF、取消和重试按扩展行为单独验收。

E4 final result: passed

## E5 · ReworkComparison

[验收说明](REWORK-COMPARISON-QA.zh-CN.md)、[逐帧数据](REWORK-FRAMES.csv)和[在线曲线采样](REWORK-LIVE.csv)覆盖英文 Diff Timeline、键盘与文件悬停叠加、深浅色和窄屏。424 对受控帧及 5 对同位置截图未见像素差异。报告保留序列化精度、不同父容器的差异和复查方式。返工证据与归档原件比较单独验收，未接入 Mauvi Agent。

## E6 · 证据反馈

[单项代码审阅与证据反馈](./EVIDENCE-FEEDBACK-QA.zh-CN.md) 覆盖代码差异、风险提示、审阅操作、版本变化后的批注恢复与返工确认。
