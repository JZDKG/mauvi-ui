# C6 · 完整对话记录

本地组件库入口为 `#components/thread-transcript`，中英文均可用。安装文件为 [thread-transcript.json](public/r/thread-transcript.json)。组件库内切换到 Affect UI 配色可复查参考色值。安装后默认使用对比度更高的辅助文字，需要参考色时给父容器加 `data-agent-tones="reference"`，深色模式在上层设置 `data-theme="dark"`。

## 来源与范围

核对了 [Agent Workbench](https://www.affectui.com/components/agent-workbench) 的工具与文件关系图。C6 要处理同一轮内的连续消息，因此采用 [Agent / Thread 的公开演示](https://www.affectui.com/screens/agent-thread/full) 作为对话列的直接参考。[原仓库的接口和动效说明](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/agent-thread.md) 标明实现属于 Pro。本次根据公开说明与演示 DOM 独立编写。未安装或获取 Pro 源码。对照内容限于消息列，不包含应用侧栏、输入框、全屏工作区、任务详情抽屉或决策面板。

[Mauvi 的 ThreadTranscript 与 ProcessDisclosure](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ThreadTranscript.tsx#L242) 用作需求依据。所有示例只操作本地数据。

## 如何验收

1. 在「对话与任务」中悬停工具汇总，单击或按 Enter 展开，检查三行工具的图标、耗时和连接线。用键盘打开任务，按 Esc 关闭，焦点应返回原按钮。
2. 选择「并行工具与流式回答」。三个工具分别完成，最后一次完成后等待约 650 ms 再收起。手动选择展开或折叠后保留选择。启用减少动态效果时直接显示终态。
3. 选择「Mauvi · 审批与回执」。向上查看前一轮，按「回到最新消息」返回。展开思考摘要，核对追加指令，再批准或拒绝。检查审批结果、可展开的压缩记录与 Markdown 回复。重播后可以验收另一条分支。

## 逐帧结果

| 场景 | 每个环境的帧对 | 三种环境合计 |
| --- | ---: | ---: |
| 消息和两张任务卡入场 | 27 | 81 |
| 工具悬停、展开、移开、收起 | 78 | 234 |
| 任务悬停、按下、释放 | 21 | 63 |
| 键盘聚焦和展开 | 39 | 117 |
| 并行运行、完成标记、流式光标 | 203 | 609 |
| 合计 | 368 | 1,104 |

[逐帧记录](THREAD-TRANSCRIPT-FRAMES.csv) 覆盖 1440px 桌面浅色、深色及 390px 窄屏浅色。Chromium、DPR 1、Inter，按 60 Hz 采样并保留各段终点。两边共比较 240,307,648 个像素位置，非零差异像素为 0，最大通道差为 0。采集的节点层级、文字、焦点、ARIA、几何、颜色、字体、阴影、伪元素、SVG 属性、关键帧和时序字段相同。类名和自动生成的内部 ID 不用于比较。

参考站第一轮取自实际渲染的消息节点，保留工具折叠和键盘事件；运行、完成标记和打字分别用第三轮的公开 DOM 快照复现。固定时间文字、已输出的词和计时值，在相同宽度的独立容器中重启动画，统一顶部留白和合成层。按动画时间设置播放位置。此方法比较分段动效，不衡量网络、实时生成速度或完整演示的绝对时钟。消息上移 8px，入场 420ms，任务卡 380ms，列表高度 460ms、透明度 300ms，箭头旋转 240ms，完成标记 320ms。运行扫光 1.8s，头像周期 1.2s，光标周期 1.1s。

另在实际组件库的生产构建中检查了 1440、390 和 320px 视口。桌面与 390px 消息内容宽分别为 680 和 352px，初始文本及 SVG 属性相同。绝对页面位置变化时可见 SVG 几何字段的浮点舍入差异。零差异结论仅适用于上表的受控采样。中文、Mauvi 业务状态和自定义任务详情单独做功能测试。

## 数据约定

- `turns` 提供整轮快照，`parts` 提供轮内事件。每次渲染分别按稳定 ID 去重，取最高 `revision`，同版本取数组中最后一项，再按 `seq`、`id` 排序。单独传入新批次时，宿主需先合并历史及增量。工具组内同 ID 更新原行。
- 追加回执区分已接收、已读取、待确认和未接收。待确认时只调用宿主的核对动作。审批通过 `request.onDecision` 处理，未提供决策动作的待审批记录只读。
- 通过 `threadId` 隔离不同会话的滚动和折叠状态。传入 `maxHeight` 开启自动跟随，向上翻阅后暂停。日志聚焦时按 End 恢复跟随。
- 思考、审批、摘要压缩和 Markdown 分别由 ReasoningSummary、ApprovalCard、ContextCompaction 和 MarkdownMessage 渲染。可用 custom 事件插入宿主自己的卡片。
