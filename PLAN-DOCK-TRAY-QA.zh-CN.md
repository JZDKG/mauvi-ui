# D5 · PlanDockTray 计划进度托盘

[组件和类型](src/components/PlanDockTray.tsx) · [演示](src/DockDemo.tsx) · [行为回归](tests/plan-dock-tray.spec.ts) · [弹层逐帧结果](PLAN-DOCK-TRAY-FRAMES.csv) · [托盘入场时间点](PLAN-DOCK-TRAY-MOTION.csv)

## 如何验收

进入组件库 `?lang=zh#components/plan-dock-tray`，保留默认的 Affect UI 配色。所有点击只更新本地模拟数据。该组件是独立安装项，未接入 Mauvi Agent。

1. 在输入框写一段文字，点击标题或右侧箭头。详情应定位到「导出 CSV 文件」。关闭详情后输入仍在。
2. 点击「暂停派发」，再点一次「模拟下一步」。完成数从 1/4 升到 2/4，接下来需要新派发的任务会等待，托盘中没有取消计划的操作。
3. 恢复派发后再推进一步。计划进入验证中，详情定位到「核对行数」。继续推进后依次经过待审批、待你处理和已完成。审批通过后，即使计划先收到 completed，仍需验收。
4. 选择「Running Now · 后台任务」。悬停任务与右侧按钮，暂停和恢复第一项，打开第二项待办。列表中进度环和步骤文字会推进。Esc 关闭并恢复焦点，方向键打开并选择首尾项，Home、End 和 Tab 在行与操作间移动。点击外部关闭。
5. 逐帧对照使用英文示例。可在浅色、深色和窄屏下选择片段，拖动时间轴，检查逐像素差异。任务标题和步骤沿用英文数据，中文切换控制文字及业务示例。

## 参考来源与测量边界

Affect UI [原仓库](https://github.com/flohoeller/affectui/tree/35a2183a04776dbfc35b94c15ebf098a3dbdad8d) 将两项标为 Pro。本次依据公开文档和公开演示的渲染结果实现，未取得受限组件源码。

| 参照 | 对照范围 | 结果 |
| --- | --- | --- |
| [Running Now 说明](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/running-now-clean.md) 与[演示](https://www.affectui.com/components/running-now) | `mode="tasks"` 的触发器与后台任务弹层。包括进度环、按钮 SVG、标题、文字切换、键盘焦点、行及弹层 | 1,671 对截图及采集的 DOM 字段相同，SVG 属性、关键帧和时间参数一致 |
| [Run Controls 说明](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/run-controls-clean.md) 与[演示](https://www.affectui.com/components/run-controls) | 队列托盘的背景、4px 内边距、10px 圆角和任务行入场。单行高度 30px，窄容器允许标题和状态分行 | 三种条件各 23 个时间点，透明度、变换矩阵、模糊及时间参数一致 |

单计划托盘的业务内容、详情联动与暂停派发是 Mauvi 扩展。Affect UI 的停止和续写针对回答流，不能直接代替派发语义。没有将这些扩展、输入框、演示站外框或整个网页计作等价像素对照。

## 后台任务弹层逐帧结果

| 显示条件 | 视口 | 取景 | 交互段 | 帧对 | 差异像素 | 最大通道差 |
| --- | --- | --- | ---: | ---: | ---: | ---: |
| 浅色桌面 | 1440 × 900 | 420 × 440 | 29 | 557 | 0 | 0 |
| 深色桌面 | 1440 × 900 | 420 × 440 | 29 | 557 | 0 | 0 |
| 浅色窄屏 | 390 × 844 | 390 × 440 | 29 | 557 | 0 | 0 |
| 合计 | | | 87 | 1,671 | 0 | 0 |

Chromium 156，DPR 1，Inter 英文。先同步五项任务与 1,900ms 推进间隔，再锁定各段的数据时钟。用 Web Animations API 从交互起点按 60 Hz 采样并包含末帧。共检查 301,448,400 个像素位置，通道差 1 即计为不同。对照文本、节点类型与父子关系、相对几何、计算样式、伪元素、输入值、焦点、滚动位置、关键状态与 ARIA 属性、SVG 路径与属性。忽略内部类名、自动生成的 ID 和动画名称。两边 PNG 和所测字段文件逐字节相同，动效集合按目标和参数比较。

两边使用相同背景、位置和浏览器合成设置。把示例移入测试容器时，窄屏弹层曾保留 8px 的旧偏移，浅色页脚也有抗锯齿差异。组件已按视口保留 16px 安全边距，观察触发器与面板尺寸。采样时在最终容器重新测量并重启入场，重测浅色和窄屏从入场到首次关闭的 13 段。录入的比较结果保留完整边缘，没有裁去图标或放宽颜色容差。零差异限于这些视口、字体、交互段和采样时刻。

- 触发器、行与按钮悬停 140ms，弹层从上方 4px、缩放 0.98 淡入 180ms，箭头旋转 200ms。关闭时隐藏列表。
- 待办徽标与打开按钮缩放淡入 260ms，计数和步骤文字上下交替 340ms。进度环变色 400ms，扇区变化 700ms。
- 托盘入场 360ms，从下方 6px、模糊 2px、透明度 0 过渡到稳定态。主缓动为 cubic-bezier(.22,1,.36,1)。减少动态效果偏好下禁用动画。

## 宿主接入约定

参照 [Mauvi 的 ActivePlanDockTray](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/PlanDockTray.tsx)、[进度计算](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/plan/plan-card-helpers.ts) 和[会话详情](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/pages/ThreadDetailPage.tsx)。

- `plan` 是唯一状态来源。优先使用服务端 `progress`，缺失时按工单中最大 seq 的指派、合并、丢弃、验证失败和阻塞状态计算。审批优先于提问。服务端的验证或审阅阶段、待验收与待处理事实可以覆盖历史完成提示。
- 通过 `onOpenPlanPanel` 返回计划 ID 及可定位的任务、工单 ID。宿主决定显示详情的位置及何时隐藏托盘。可将输入框作为 children 放入同一外框。组件内部不发送消息。
- `onPause` 和 `onResume` 接收 ID 与 AbortSignal。动作只向宿主请求变更。等待中防重复，失败显示错误并可重试，计划或可执行操作改变时终止旧请求。缺少回调时隐藏对应操作。权限、派发、执行与持久化由宿主负责。
- `mode="tasks"` 用 tasks 传入稳定 ID 的任务列表，支持受控开合、默认展开、首尾对齐、打开单项和查看全部。通过 `locale` 切换中英文。默认使用库的可读配色，复查参照色时加载 Inter 并在外层设置 `data-agent-tones="reference"`。

## 回归结果

- D5 的 7 项 Playwright 用例通过。首次回归发现「打开全部」多传了点击事件，主按钮的无障碍名称未完整匹配可见文字。现在回调不传事件，主按钮直接使用可见标题、状态和数量作为名称。修复后复测 7 项以及全库 65 个组件的明暗主题自动无障碍扫描均通过，见证据包 wcag.log。
- 组件目录筛选、两种动效偏好的服务端水合、窄屏、TypeScript、库构建与 65 份安装清单检查通过。独立项目使用本地 shadcn 清单安装并构建，实际挂载托盘与弹层，确认暂停、恢复、保留草稿和键盘聚焦。Vite 仍提示部分分块超过 500 kB。
- 生产页面和离线验收页在 320、390、1440px 宽度通过交互检查，离线对照的 1,671 帧均通过原图 RGBA 校验。

[本阶段在线演示](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/plan-dock-tray) · [安装清单](https://jzdkg.github.io/mauvi-ui/r/plan-dock-tray.json)
