# Mauvi UI 与 Affect UI 组件对比

对照基线为 Mauvi UI 的 `6def93a` 和 [Affect UI 的 Web 组件目录](https://www.affectui.com/components)（Clean 浅色）。下表的 M 代表改动前的 Mauvi，A 代表 Affect。最后一列单列本次改动与仍需处理的差异。

## 第二轮进展

优先队列中的四个执行组件和 ChatComposer 已在 `#components/组件名` 中更新。下表保留第一轮基线，方便核对改动前后。实现依据是公开演示 DOM、计算样式、交互与 API 说明，各组件独立编写。

| 组件 | 新版入口与操作 | 原有接入方式 |
| --- | --- | --- |
| ChatComposer | `#components/chat-composer` 选择审批、附件、计划模式、模型、目录和应用。可确认或放弃示例转写 | `variant="classic"` 或传入 MCP、上下文用量 |
| AgentQueue | `#components/agent-queue` 查看积压趋势、暂停、调整并发、提升优先级、取消和重试 | `tasks` 使用拖动调度视图 |
| TraceWaterfall | `#components/trace-waterfall` 查看六项指标，用方向键选择调用、折叠分支和检查输入输出 | `spans` 使用原有扁平结构 |
| AgentTree | `#components/agent-tree` 在节点或汇总栏审批及重试，折叠后保留后代费用 | `root` 不含 `task` 时显示紧凑树 |
| AgentMetroMap | `#components/agent-metro-map` 选择线路或换乘站，等评审站变为橙色后批准或拒绝 | 不传顶层 `stations` 时使用原有分行线路 |

演示中的队列、调用、协作树和地铁图各自使用本地时钟与数据。真实任务流、连接应用、审批策略与文件上传由宿主接入。见 [本轮复核记录](./design-qa.md)。

## 第一轮重点

1. **先让人看懂执行过程。** M 的 AgentQueue、TraceWaterfall、AgentTree 都能展示结果，但同屏看不到任务如何被领取、运行、失败和恢复。A 在这些变化发生时保留原位置，用移动、连线和计数更新解释变化。下一步可让三者共用一条可重放的运行记录，用同一组时间戳与任务 ID 对齐进度。
2. **把操作放到问题发生的位置。** A 在树节点里处理失败，在线路站点处理拒绝，在队列里调整并发。M 有独立审批卡和队列操作，但几处状态标记缺少直接处理入口。应优先补充回调、等待与失败恢复，再添加过渡。
3. **压低次要信息的视觉权重。** M 的彩色标签、点阵底、卡片边框和阴影经常同时出现。A 的 Clean 预览以中性色为主，把颜色留给异常、正在执行和焦点。紧凑列表适合延续 M 的密度，树与图适合单独放宽画布。
4. **保留已经好用的能力。** M 的审批撤销、代码审阅批注、模型搜索、任务拖动、键盘操作与中英双语有独立价值。尤其不要用关系图替换现有任务看板。

## 展示网站

| 任务 | 改动前 | Affect UI | 本次处理 |
| --- | --- | --- | --- |
| 浏览 | 52 个纵向演示，搜索弹窗跳锚点 | 侧栏、分类、卡片缩略图、收藏、新增筛选 | 首页改为按需加载的 52 个真实预览，支持分组、收藏、新增筛选和折叠侧栏。保留 #docs 和原锚点 |
| 试用 | 演示与说明同页，只有部分支持重置 | 独立详情、预览与代码切换、重放、主题和风格设置 | #components/组件名 进入独立预览，切代码时保留演示状态，可重置、切换主题、背景风格与模拟窄容器 |
| 使用代码 | 示例、参数表、GitHub 和安装命令 | 代码、安装、使用场景、API 和快捷键 | 可直接查看并复制本库 TSX 和配套文件。保留原安装方式，尚无逐组件适用场景与快捷键章节 |

A 的 Web 和 Mobile 是不同平台的目录，M 的手机按钮只改变预览容器宽度。M 的简洁与经典切换调整背景及阴影，不提供第二套组件源码。收藏保存在当前浏览器。展示页使用本地演示数据，不执行模型请求、审批、服务器连接或文件上传。

## 25 个同名组件

| 组件与参考链接 | 视觉 | 动效 | 功能 | 结论及本次处理 |
| --- | --- | --- | --- | --- |
| [AgentQueue](https://www.affectui.com/components/agent-queue) | M 上下排列工作槽和待办，A 并列队列、执行槽、结果，另列吞吐量、P95 等待及积压曲线 | M 手动领取后移动，A 持续流转，暂停时卡片位置与形状过渡 | M 支持优先级、拖动、指定执行器。A 还可调并发、显示限流倒计时、提升任务和查看失败 | 已实现动态队列、限流、指标、历史趋势和任务操作。展示数据为本地模拟。 |
| [TraceWaterfall](https://www.affectui.com/components/trace-waterfall) | M 用实色条显示跨度、最慢项、总价。A 顶部并列六项指标，区分已完成与运行中 | M 初始条形入场，演示时间范围固定。A 的运行条、游标和时间范围一起推进 | M 可折叠和查看提示。A 还可展开输入输出、错误，按方向键逐行检查 | 已实现运行时刻线、动态范围、六项指标、键盘折叠和调用详情。 |
| [AgentTree](https://www.affectui.com/components/agent-tree) | M 缩进树便于纵向扫描，A 横向分支卡显式展示模型与工具 | M 节点入场和呼吸点，A 新增节点时画连接线，时间与成本同步变化 | 两者均可折叠与汇总。M 用静态耗时文案，A 的等待和失败可直接批准、拒绝或重试 | 已实现卡片树、动态连接线、节点决策、失败重试和累计费用。 |
| [AgentMetroMap](https://www.affectui.com/components/agent-metro-map) | M 每行一条线路，虚线连接交接点。A 多条线路共用坐标和换乘站，标签可换方向 | M 有列车、脉冲和聚焦，A 按列车位置区分已走与未走路径 | M 支持线路高亮和批准。A 可开站点或线路卡，也能拒绝 | 已实现二维布线、换乘、线路和站点详情、批准与拒绝。密集站名在极窄画布下会缩小。 |
| [AgentHandoff](https://www.affectui.com/components/agent-handoff) | M 是双方交接单，列明文件和未带入信息。A 同屏呈现多个参与者与交接记录 | M 箭头过渡到接收完成。A 交接时沿连接线亮起并落入下一列 | M 确认接收。A 能拖交接单给下游、查看丢失原因及恢复条目 | 适合新增多方接力视图，保留现有单次确认 |
| [AgentHealthCard](https://www.affectui.com/components/agent-health-card) | M 聚焦单个 Agent 的三项指标和近期运行。A 汇总多 Agent 的同一时间轴 | M 展开最近错误。A 总览条展开为多行分时条，容器高度约 420 ms 过渡 | M 单次详情更直接，A 可跨 Agent 定位故障时段 | 优先补齐多对象监控时需要的分时采样 |
| [AgentPlan](https://www.affectui.com/components/agent-plan) | M 用进度条和状态点。A 还显示预计时长、每步说明及工具名 | M 打开时已处于部分完成。A 从编辑切换执行，行内编号变为计时和完成标识 | 两者能增删、改名和排序。A 对外暴露运行、取消、重试，M 的步骤主要由内部管理 | 优先补齐运行控制与受控步骤 |
| [AgentCheckpoints](https://www.affectui.com/components/agent-checkpoints) | M 主轴加废弃分支，A 每个节点可含文件、成本和父级 | M 回退时生成分支。A 随执行追加节点，旧路径退色 | M 通过 onRewind 通知回退。A 由 parent 与 head 重建路径，能表达多次尝试 | 建议支持外部持久化的多分支历史 |
| [AgentInbox](https://www.affectui.com/components/agent-inbox) | M 原有一个带状态筛选的列表。A 有待处理、运行、完成三列及列表 | M 原有展开约 220 ms。A 切换视图有约 560 ms 的位置过渡，两者不是同一个动作 | 均有批准、拒绝、重试和查看。原演示回调仅返回成功，未更新任务 | 已补列表和看板切换，共享筛选、展开及操作状态，演示能更新任务。暂用淡入切换 |
| [AIAnswer](https://www.affectui.com/components/ai-answer) | M 答完才列出来源，A 先呈现问题、来源卡，再列答案和追问 | M 逐词淡入，原先追加文本会从头播放。A 先显示读取来源、写作，再进入完成态 | M 原有角标预览、复制和本地投票。A 支持停止、追问、反馈原因及组合引用 | 已补问题、来源前置、续播、停止、重新生成、追问与反馈。仍缺组合引用与长来源折叠 |
| [ChatComposer](https://www.affectui.com/components/chat-composer) | M 单排工具栏含 MCP 数量和上下文环。A 将目录与应用连接分到第二层 | M 模型与 MCP 面板弹出。A 的审批菜单有约 380 ms 揭示过渡，录音可先审阅 | M 原演示的附件按钮未接回调。A 还可选择目录、切换审批和连接应用 | 已补齐五组菜单、目录和应用选择、九个添加操作、录音审阅、键盘操作和提交上下文。转写为示例文本。 |
| [ModelPicker](https://www.affectui.com/components/model-picker) | M 搜索框、推荐分组、价格标签。A 同列展示速度、质量和成本刻度 | M 高亮跟随行。A 的刻度约 360 ms 填充，启用思考后展开强度 | M 更适合从长列表搜索，A 可同时设置推理和联网 | 已补深度思考、推理强度和联网开关。尚未展示三维评分及首字延迟 |
| [ToolCallCard](https://www.affectui.com/components/tool-call-card) | M 用三色块做组标，A 组头概括失败数，失败行直接显示文字 | 原演示一开始已有三条结果。A 依次出现调用、计时、等待、失败和重试 | 两者可展开、复制和重试。A 会按卡片推导组状态 | 已补详情顺序播放、等待提示、受控展开、失败展开和开始时间。组头仍由调用方汇总 |
| [ThinkingLoader](https://www.affectui.com/components/thinking-loader) | M 原来只有胶囊，A 另有小号和无框形态 | M 原来整图 900 ms 旋转，A 八条射线各自以 800 ms 周期明暗交替，文字约 460 ms 入场 | M 原来自动循环。A 可指定阶段、停在末项、按耗时生成完成标签 | 已补逐条明暗、受控阶段、循环开关、尺寸和无框。保留默认循环，未增加耗时格式函数 |
| [CodeBlock](https://www.affectui.com/components/code-block) | M 的关键字对比更强，A 的标题栏与行号更淡，长行可换行 | 两者核心反馈都是复制后的标记，M 另有整块入场 | 都支持行号、高亮和复制。原 M 没有组件级限高和手动换行 | 已补换行、限高、复制开关及复制成功回调，源码面板复用限高 |
| [ApprovalCard](https://www.affectui.com/components/approval-card) | M 适合命令与风险预览，A 能放联系人、字段和富内容 | 均能暂停倒计时并收起已决项。A 在完成时分段呈现确认图标 | M 支持宿主确认及撤销。A 有编辑、始终允许及自定义操作 | 补可选详情和编辑入口。长期授权应由宿主明确处理 |
| [AgentActivityLog](https://www.affectui.com/components/agent-activity-log) | 两者都有分支、汇合、时间和对象标签。A 的来源标识更好区分 | M 按时间逐行追加。A 节点入场约 240 ms、连线绘制约 360 ms | 两者均能内联回答，A 的对象标签可带链接和图标 | 核心接近。优先补能打开实际工具和文件的链接 |
| [AutonomyDial](https://www.affectui.com/components/autonomy-dial) | M 左右两栏，A 上下分组，用行内风险级别和锁区分例外 | M 切档有跨组移动。A 同时滚动数量并移动项目 | M 的锁定项由输入数据指定，A 可单独固定动作 | 核心接近。可增加可编辑例外清单 |
| [MessageActions](https://www.affectui.com/components/message-actions) | 都是扁平图标栏。M 末尾是分享，A 为朗读 | 均有复制确认、重生成和点踩原因。A 朗读时图标变为均衡器 | M 有分享回调和多选原因。A 可传朗读状态和自定义操作集 | 适合增加可选朗读，隐藏未接入的操作 |
| [CommandMenu](https://www.affectui.com/components/command-menu) | M 默认显示触发器，打开才看到分组。A 默认展开，展示工具图标及摘要 | M 整个弹层进出，A 主要靠选中行、结果和快捷提示变化 | M 模糊搜索和全局快捷键可用。A 前五个工具支持数字快捷键 | 可在演示里直接展示展开态，补快速执行 |
| [SegmentedControl](https://www.affectui.com/components/segmented-control) | 两者均有胶囊、滑轨、下划线。A 更完整地展示图标与角标 | 都能拖动指示器且支持键盘移动 | M 有单项禁用。A 还有整组禁用、等宽、尺寸和标签页语义 | 核心接近。补标签页与面板关联 |
| [DecisionInbox](https://www.affectui.com/components/decision-inbox) | M 一次展开一个决定并标明风险，A 同时展示各项的两个选择 | 均会确认后折走。A 的确认与行移除分段发生 | M 节约窄屏空间，A 批量决策点击更少 | 取舍。可增加同时展开选项 |
| [NotificationStack](https://www.affectui.com/components/notification-stack) | 两者均为纸叠卡片。M 额外显示当前位置 | M 使用弹簧递补，A 关闭时位移约 320 ms，栈高约 460 ms 过渡 | M 另有自动关闭与独立动作回调 | 核心接近。保留 M 的计时选项 |
| [EmptyState](https://www.affectui.com/components/empty-state) | M 针对无任务、无结果、错误绘制插画。A 使用轻量图标，支持无框 | M 切换场景时替换插画与内容。A 的操作按钮图标和文字分别入场 | M 已有状态预设和操作，A 更便于嵌入已有面板 | 取舍。补无框和自定义图标即可 |
| [AgentBoard](https://www.affectui.com/components/agent-board) | M 是按状态分列的任务看板。A 是 Agent、项目与产出三层关系图 | M 拖卡跨列。A 按更新绘制约 700 ms 的连线并强调交付路径 | M 改变任务归属，A 追踪谁产出了什么及哪些项目待审 | 同名异义。建议另建关系图，保留原看板 |

## 13 个用途相近的组件

这组对应 12 个参考示例。DiffView 和 DiffAnnotation 从阅读、审阅两个角度参考同一个 Inline Diff。不同数据模型之间只比较相同任务。

| Mauvi 与参考链接 | 视觉 | 动效 | 功能 | 结论 |
| --- | --- | --- | --- | --- |
| [AgentMemory](https://www.affectui.com/components/memory-panel) | M 按条目列来源与置信度，A 按类别分段并配总开关 | M 删除时移除行，A 关闭记忆会展开说明并保留条目 | M 有搜索、编辑和遗忘。A 另有暂停、恢复与撤销 | 先补误删恢复，其次做分项暂停 |
| [BrowserPreview](https://www.affectui.com/components/computer-use) | M 浏览器外框和底部快照条，A 突出操作者、当前步骤及接管按钮 | M 模拟光标与点击涟漪，A 接管后转换控制状态 | M 侧重回放，A 支持接管和归还 | 只有接入真实控制会话时才应提供接管 |
| [CitationSources](https://www.affectui.com/components/cited-answer) | M 以编号连接来源列表，A 把引用句与原文片段联动 | M 聚焦显示预览，A 切换引文时替换片段并标记匹配词 | M 能折叠来源，A 更便于核对原文 | 已有来源摘要，可再补原文匹配区间 |
| [ContextUsage](https://www.affectui.com/components/context-window) | M 横条和配额，A 用单元格矩阵与可展开文件明细 | M 分段高亮，A 压缩时有约 900 ms 的波纹清除 | M 可压缩并显示配额，A 可逐个移除文件 | 先做逐项移除，保留横条以节省空间 |
| [CostCard](https://www.affectui.com/components/usage-meter) | M 金额与模型拆分，A 分类别额度、每日分布和上限 | M 金额滚动，A 切周期时同步变更分布和用量 | 金额与额度口径不同，M 适合核对成本，A 适合判断剩余用量 | 可借鉴周期切换，避免把金额和配额混算 |
| [DiffView](https://www.affectui.com/components/inline-diff) | M 按文件和代码行分色，A 把词级增删放进句子 | M 折叠文件、展开未改动行，A 高亮当前建议并浮出操作 | M 强于代码上下文，A 可逐条接受、拒绝与撤销 | 若扩展到写作场景，另做词级审阅 |
| [DiffAnnotation](https://www.affectui.com/components/inline-diff) | M 行下方有讨论和批注编辑器，A 使用贴近文本的选择浮层 | M 插入批注撑开代码行，A 逐项定位待决变更 | M 支持讨论和提交返工，A 强在直接应用变更 | 保留讨论，按宿主能力增加逐条处理 |
| [FileTree](https://www.affectui.com/components/tree-view) | M 扩展名颜色和 Git 标记，A 用缩进线和右侧辅助信息 | M 动画折叠目录，两者都能用方向键定位节点 | M 有独立搜索，A 有按前缀跳转及受控选择 | 补键入定位，保留 Git 信息 |
| [PromptEditor](https://www.affectui.com/components/prompt-library) | M 模板、变量栏与实时预览，A 多模板列表加句内填写 | M 编辑时替换变量，A 切模板后更新填写进度 | M 有版本差异，A 有完整性校验与使用入口 | 可组合为编辑和使用两个视图 |
| [ScheduleCard](https://www.affectui.com/components/scheduled-runs) | M 单任务、周期和倒计时，A 一周多任务排布 | M 时钟更新和开关切换，A 将任务按容量放入时段 | M 管单条调度，A 还可拆分和移动任务 | 另建多任务调度面板更合理 |
| [StreamingText](https://www.affectui.com/components/response-stream) | M 播放控制条，A 是带状态与操作的完整回答 | M 逐词淡入并调速。A 停止后保留已写部分并可续写 | M 专注播放，A 支持失败恢复、干预与排队 | 保留基础文字组件，恢复逻辑放在会话层 |
| [UsageChart](https://www.affectui.com/components/token-budget) | M 按日柱线叠加，A 按运行显示模型色和超额线 | M 切换范围重绘，A 柱形约 520 ms 生长 | M 可看 7 天或 30 天趋势，A 可定位哪次超支 | 增加可选阈值和超额标注 |
| [VoiceWaveform](https://www.affectui.com/components/voice-session) | M 单麦克风及转写，A 双声道与分项延迟 | M 波形随录音更新，A 在说话双方之间切换并显示停顿 | 听写与实时通话职责不同 | 不对单人听写强加通话控制 |

## 14 个未配对的组件

在这次检查的 Web 目录中，没有选出职责和交互足够接近的独立组件。以下只记录 M 的基线与改进建议，不据此判定 A 缺少这些能力。

| 组件 | 视觉 | 动效 | 功能 | 建议 |
| --- | --- | --- | --- | --- |
| ArtifactPreview | 文档、代码、图表共用标题和版本条 | 切换内容、图表入场 | 切版本、下载、放大 | 保持版本切换时的内容定位 |
| AttachmentTray | 文件瓦片、扩展名和环形进度 | 上传进度与解析扫光 | 移除和重试 | 已在输入框示例中复用，演示只读本地文件元数据 |
| BriefingDigest | 决策、审批计数和打扰配额集中在顶部 | 调整建议被处理后退出 | 按优先级处理待办 | 把操作结果与配额变化关联 |
| EffortSlider | 点阵刻度和档位说明 | 滑块弹簧跟随 | 拖动和按键选档 | 与 ModelPicker 的三档控件保持术语一致 |
| ExecutorCard | 状态、路径、版本及沙箱信息 | 诊断转圈及开关滑动 | 探测和自检 | 保留错误原因与重新检测入口 |
| McpServerCard | 传输、信任级别、工具与密钥各自分区 | 工具列表展开与测试进度 | 调整权限、写入密钥、测试连接 | 保留只写密钥设计 |
| PlanWorkbench | 文件冲突和依赖关系同屏 | 状态更新后行位置变化 | 暂停调度、重试及合并 | 复杂依赖增加聚焦路径 |
| QuestionWizard | 步骤点、数字选项与自填行 | 步间滑动，提交后收起 | 多问题回答和回看 | 保持修改后的校验与回焦 |
| SandboxCard | 资源条、文件和终端输出分层 | 运行时间和日志更新 | 停止、重启 | 增加主动暂停跟随日志的选项 |
| SessionSidebar | 分组、未读点和执行器状态 | 选中条随会话移动 | 搜索、重命名、归档和删除确认 | 窄屏优先保留标题和待处理提醒 |
| SettingsPanel | 搜索和分组控件 | 保存反馈和开关过渡 | 更新、失败反馈及危险操作 | 维持宿主确认后才显示成功 |
| TerminalView | 独立暗色终端和工具栏 | 逐行输出与光标闪烁 | 停止、复制、展开与重播 | 可加查找与跳转错误行 |
| VerificationReport | 环形通过率、逐项输出与证据 | 检查项依次入场，重跑切状态 | 重跑与归档 | 优先突出首次失败与相关证据 |
| WebSearchTrail | 按查询分组显示来源 | 每组独立收起，搜索态变化 | 查看来源和查询摘要 | 可与 CitationSources 共用来源编号 |

## 核验方式与边界

- 在独立副本中运行改动前版本，使用 Chromium 以 1440 × 940 采集全部 52 个示例的预览区。参考站检查 Web 目录与 37 个公开详情页，目录与 AI Answer 另查 390 × 844。两站文案、数据量、首屏高度和播放阶段不同，截图用于核对层次与状态，不作逐像素打分。
- 动效来自浏览器可见状态的多次采样、部分实际点击和本库代码核对。时长是浏览器报告的单段动画配置或本库定义值，不能代表帧率、实际延迟或整段时长。参考站手动触发的路径包括切换 Inbox 视图、运行计划、暂停队列、批准请求、点踩、关闭通知、压缩上下文、接管浏览器及停止输出等。
- 功能以本地组件接口、演示接线和参考站公开 API 表为依据。未取得或复用任何 Pro 源码，未对每一种数据组合、浏览器和付费安装流程做穷举。本文中“已补”只指明确列出的变化。
