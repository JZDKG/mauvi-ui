# E3 · TicketResultPanel 验收

[演示](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/ticket-result-panel) · [安装清单](public/r/ticket-result-panel.json) · [组件](src/components/TicketResultPanel.tsx) · [逐帧数据](TICKET-RESULT-PANEL-FRAMES.csv) · [交互测试](tests/ticket-result-panel.spec.ts)

## 参照范围

[Affect UI Review Center](https://www.affectui.com/components/review-center) 对应的 [原仓库说明](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/review-center-clean.md) 将其标为 Pro。仓库只公开使用说明。实现依据公开演示的 DOM、计算样式、SVG 和动画对象。没有获取需要密钥的源码。

从审阅队列中选取和单项验收直接相关的三个区域。两侧使用相同的英文样例和参考色阶，独立呈现标题与原因、Approve 主按钮、Approved 回执。对照不含风险队列、代码差异、编辑、拒绝、跳过和撤销。业务面板的执行事实、版本标识和异常状态另测。

| 区域 | 状态 | 计时 |
| --- | --- | --- |
| 标题和原因 | 首个 webhook 任务的标题、说明与换行 | 15/24 px 标题，13/20 px 说明 |
| 主按钮 | 入场、悬停、移出、键盘聚焦、确认和复位 | 入场 220 ms，悬停过渡 200 ms，按下缩放至 0.97 用时 140 ms，确认标志保持 560 ms |
| 回执 | 从右侧 8 px 入场、延时淡出 | 入场 360 ms，演示回执停留至 5,700 ms 后淡出 300 ms |

- Chromium 156.0.8078.79、Inter、DPR 1。桌面浅色与深色使用 1440 × 900 视口，浅色窄屏使用 390 × 844 视口。按 60 Hz 取样并包含起点与终点。Fade 的时间相对淡出开始，未采集静止等待段。
- 在两侧的实际页面中分别提取上述区域的 DOM 副本，在同尺寸独立容器内保留各自样式。对原始控件触发 A 键并观察按压状态，同步到对应副本。按采样时间定位浏览器动画，重建 SVG 布局后读取并截图。按钮勾号的路径、1.8 宽描边和圆端点均纳入比较。
- 27 组状态共 333 对帧，逐通道比较 22,477,500 个像素位置。所采集的节点结构与样式、文字、SVG 属性、关键帧和像素差异均为零。结论限于上述三个区域与取样条件。

## 业务验收

依据 Mauvi 的 [结果面板](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/TicketResultPanel.tsx) 和 [版本契约](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/src/shared/contracts/ticket-acceptance.ts)。本次只交付 Mauvi UI。演示的所有提交均为本地模拟。

1. 展示产出类型、步数、实际耗时和工具调用，保留失败、中断、取消与丢弃时的历史事实。完整摘要留在时间线。报告已生成时仍检查任务是否就绪。
2. 仅显式开启人工验收且目标有效、任务就绪时提供按钮。历史成果需明确给出 `verificationId: null`。缺失目标和等待核验均禁止提交。按钮聚焦后才响应 A，避免在其他任务或输入法组合期间误触。
3. 调用 `onAccept(ticketId, target, signal)` 时传完整核验 ID 和 commit。仅缩短界面上的显示。宿主必须核对版本，确认成功后再完成 Promise。返回 409 时通知宿主刷新并锁定旧目标。普通错误允许重试。
4. 任务、分派、核验 ID 或 commit 改变时中止旧请求，忽略迟到结果。回填已接受的版本化成果时，需同时提供 accepted 状态与匹配的 `acceptedTarget`。丢弃优先于已验收。
5. 验收回执在业务面板内持续保留。演示页的 Review Center 场景展示原站的短时回执。没有为真实验收提供无后端支持的撤销操作。
