# D4 · AgentPlan 与 PlanWorkbench

[只读清单](src/components/AgentPlan.tsx) · [执行看板](src/components/plan-live.tsx) · [共享计划卡](src/components/plan-steps.tsx) · [演示](src/PlanDemo.tsx) · [测试](tests/plan-views.spec.ts) · [计划卡逐帧数据](PLAN-VIEWS-FRAMES.csv) · [业务图标逐帧数据](PLAN-VIEWS-MARKERS.csv)

## 验收入口

| 地址 | 建议操作 | 预期结果 |
| --- | --- | --- |
| `?lang=en#components/agent-plan` | 拖柄排序、双击改名、Esc 取消、Alt + 方向键移动、增删，点击 Run plan | 季度汇报计划运行到制作幻灯片时超时，Retry from here 保留已完成步骤，完成后可重跑 |
| `?lang=zh#components/agent-plan` | 选择「只读任务进度」，点击卡片外的「模拟下一步」 | 完成数、横线和当前步骤同步推进，卡片内没有输入框、拖柄或操作按钮 |
| `?lang=zh#components/plan-workbench` | 查看失败日志，重试，模拟下一步，逐项验收和合并 | 两个前置任务都合并后，模拟下一步才会派发最后一项。暂停派发仍允许执行中的任务推进 |
| 同一看板 | 展开「更多」，尝试审阅、查看变更、丢弃或取消计划 | 打开与操作相符的表单或确认项。点击工单标题选择工单。重置恢复示例数据 |
| 两个入口 | 选择「编辑与运行」或「经典视图」 | 前者共用 D3 的计划卡和演示数据。后者保留各自原有组件 |

## 参考与测量

[Affect UI 原仓库](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/agent-plan-clean.md) 标记 Agent Plan Clean 为 Pro。实现依据公开说明和[在线演示](https://www.affectui.com/components/agent-plan)的渲染结果，未取得私有实现。直接检查节点层级、文字、焦点、输入框值、状态及部分 ARIA 属性、几何、32 项计算样式与伪元素、SVG 路径与属性、Web Animations 时序和关键帧。原始类名、内部 ID、站点外壳及光标闪烁不在比较范围。

在 Chromium 156、DPR 1、英文 Inter、参考配色下，统一背景与合成层，先确定视口再挂载。同步五步演示数据，以交互起点为零，用虚拟时钟对齐业务状态与计时文本，将连续动画定位到段内相位。按 60 Hz 采样，另含末帧。每个入口使用独立挂载和捕获，同一组参考截图分别比较两次。逐通道检查，不忽略抗锯齿，单个通道差 1 即计为差异。

| 条件 | 卡片宽度 | 截图 | AgentPlan 帧对 | PlanWorkbench 帧对 | 差异像素 |
| --- | ---: | ---: | ---: | ---: | ---: |
| 桌面浅色 | 440 | 500 × 564 | 662 | 662 | 0 |
| 桌面深色 | 440 | 500 × 564 | 662 | 662 | 0 |
| 窄屏浅色 | 334 | 374 × 564 | 662 | 662 | 0 |

每种条件 31 段，涵盖初始、悬停与移出、拖起、移动 61px、松手、键盘聚焦、改名与取消、上下换位、增删、还原初稿、按下与运行、完成、失败、重试和再次运行悬停。每个入口 1,986 对、513,007,632 个像素位置。共 3,972 对，PNG 和 DOM 采样数据分别逐字节一致，SVG、动效时间与关键帧集合一致。

| 交互 | 采样参数 |
| --- | --- |
| 悬停与排序 | 悬停 140ms，拖起阴影 200ms，换位和回弹 420ms，主要缓动 cubic-bezier(.22,1,.36,1) |
| 增删 | 添加上移 6px，持续 380ms。删除高度 260ms，透明度 180ms，间距 420ms |
| 运行 | 添加栏收缩 420ms，淡出 260ms，页脚入场 320ms。八条射线周期 800ms、间隔 100ms，文字扫光 1.6s |
| 完成与失败 | 标记弹入 360ms，连线填充 560ms，勾线延迟 80ms 后绘制 420ms。错误详情上移 3px，持续 360ms |

## Mauvi 专属状态

单任务和执行看板参照 Mauvi 的 [TaskProgressList](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/TaskProgressList.tsx) 和 [PlanLiveWorkbench](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/plan/PlanLiveWorkbench.tsx)。两者在 Affect UI 没有整卡等价示例。单独对齐同类状态标记的位置、主题与时间，在 20 × 20 区域检查像素及标记子树、SVG 和关键帧。图标独立合成，避免任务行高度变化引入边缘微小色差。窄屏看板使用两行标题对齐前两项行高。

只读清单按每种条件 84 对采样运行与完成，合计 252 对。执行看板另加下一任务启动与失败，每种条件 142 对，合计 426 对。全部 678 对图标的 RGBA、所测子节点字段、SVG 和动效参数均一致。

- `AgentPlan mode="progress"` 接收 `steps`，每项包含 `id`、`description` 和 `pending | in_progress | completed` 状态。可访问名称包含完成数，当前步骤标记为 `aria-current="step"`。旧接口也可传 `readOnly`。
- `PlanWorkbench mode="live"` 传入 `planId`、`title`、`status` 和 `items`。按需提供版本、执行器、分支、规划依据、验证日志、审阅记录和验收目标。通过 `focusItemId` 定位任务，用 `selectedTicketId` 和 `onSelectTicket` 同步工单选择。
- `actions` 和任务的 `availableActions` 由宿主授权。`onAction(request, signal)` 接收命令与中止信号，宿主回传新快照才会更新执行状态。请求期间锁定重复操作，失败可保留输入重试。版本、验收依据或授权变更时丢弃失效确认，撤销过期请求。
- 验收绑定工单和验证结果。单项合并检查前置任务与冲突文件，批量合并检查依赖图。宿主仍需校验权限、版本与执行结果，负责实际派发、验证、审阅和合并。所有演示只用本地内存，未接入 Mauvi Agent。
- 两组件的 `mode="plan"` 接受 `steps` 或 `defaultSteps`，由宿主处理 `onChange`、`onRun`、`onRetry` 等。省略模式保持原接口。安装后默认使用库配色，复查参考色需要加载 Inter 并在外层设置 `data-agent-tones="reference"`。

零差异结论限于所测公开场景与对应图标，不能外推到其他浏览器、字体、像素密度、未采样时刻或新增业务界面。

## 回归与安装

D4 的 9 项 Playwright 测试和 D3 的 9 项编辑器测试通过。检查了 64 个组件的两种动效偏好水合测试、明暗主题自动无障碍扫描、旧接口的合并依赖及窄屏控件。两个组件详情页各在 1440、390、320px 视口验证切换、编辑运行及宿主更新。独立 React 项目用本地 shadcn 清单安装三项，通过类型检查、Vite 构建与挂载交互。构建仍有 Vite 大于 500 kB 的分块提示。

首次只读断言统计了测试页面自带的按钮，已把检查范围限定在挂载容器。新增的折叠回归曾检测到隐藏任务仍可按列表角色查询，已同时设置 inert 和 aria-hidden，补测收起高度、键盘跳过、重新展开和重试。最终 D4 测试结果见证据包的 pass.log 与 collapse.log，前两轮日志保留在 test.log 与 retest.log 中。

离线对照页对下方每个状态的帧做无损压缩，全部 1,986 帧解码后通过原始 RGBA 校验。两份组件截图逐字节相同，因此只展示一套对照。证据包中的 proof.csv 保存三份独立采样的截图和 DOM 哈希，可按包内说明恢复相同文件。
