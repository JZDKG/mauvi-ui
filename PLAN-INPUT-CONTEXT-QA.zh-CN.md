# D2 · PlanInputContext 规划依据

[组件源码](src/components/PlanInputContext.tsx) · [演示数据](src/InputContextDemo.tsx) · [逐帧记录](PLAN-INPUT-CONTEXT-FRAMES.csv) · [行为测试](tests/plan-input-context.spec.ts)

## 验收入口

在组件库打开 `?lang=zh#components/plan-input-context`。默认展示折叠的规划依据，点标题展开四组内容。可单独展开某一组，选择「仅目标」查看缺少其他资料时的布局。选择「来源分组」可用鼠标或键盘展开文件，移除一个示例文件后总数会更新，点「重置」可恢复。

## 规划记录

依据 [Mauvi 的 PlanInputContextDetails](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/plan/PlanInputContextDetails.tsx) 与 [输入契约](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/src/shared/contracts/plan-types.ts) 实现。只在 Mauvi UI 开发和验证。

- 传 `context={plan.inputContext}`。目标、对话、附件和精修记录均为空时不渲染。默认折叠，`open` 可受控。切换 `contextId` 时重置局部状态。
- 对话区分用户与助手，合并预览中的空白，长于 120 个字符时保留 119 个字符与省略号，可查看全文。服务端截断单独标记。
- 附件只显示名称、摘要和截断状态。传入 `onOpenAttachment` 后可向宿主请求打开附件。附件正文不写入 DOM。精修记录按传入顺序编号。
- 规划记录只读。单独传 `parts` 可展示已知的词元数。仅在传入 `onRemoveItem` 后显示移除按钮，实际数据由宿主更新。示例使用本地状态，未接入业务数据。

## 对照范围

[Affect UI 原仓库的 Context Window Clean 文档](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/context-window-clean.md) 标注为 Pro，公开仓库提供接口与行为说明。本次使用[公开演示](https://www.affectui.com/components/context-window)的可见 DOM、SVG、计算样式和动画参数独立实现了来源分组。规划数据没有模型上限或词元用量，因此用现成的来源列表作为参照，未加入用量网格、会话压缩与新建对话。

取原站列表前三组 System prompt、Tools 和 Files，保持原站组件及其事件处理，隔离其他区域。演示数据为 4.2K、12.8K、46.1K，文件为 schema.prisma、billing.ts、meeting-notes.md。标题、四组中文业务内容、长文展开与附件打开回调通过独立测试验收。

| 交互 | 参数 |
| --- | --- |
| 分组悬停 | 背景 120ms ease-out，其他组的透明度 220ms，数值颜色 160ms |
| 折叠箭头 | 300ms，旋转 180 度 |
| 展开与收起 | 高度 420ms，缓动 cubic-bezier(.22,1,.36,1)。展开时透明度延迟 80ms 后持续 320ms，收起时持续 240ms |
| 移除按钮与文件行 | 悬停 160ms，行高 240ms，透明度 180ms |
| 触控与减少动态效果 | 主行 38px，文件行 34px，移除按钮 30px。系统设置减少动态效果时取消过渡 |

## 测量方法与结果

Chromium、DPR 1、Inter、英文参考配色，桌面浅色和深色组件宽 360px，窄屏浅色组件宽 290px。为统一边缘绘制，两边的卡片、图标、列表项与按钮使用相同的合成设置。对齐每段新动画的起点，按 60 Hz 采样并包含末帧。帧表中的 ms 为段内时间。文件总数在移除前和更新后核对，数字滚动的中间值未逐帧采样。

每种条件 15 段，涵盖默认、分组切换、展开和折叠、按钮悬停与移开、键盘焦点、失焦、移除及结束状态。共 678 对截图、70,430,640 个像素位置，逐通道比较无容差，差异像素数及最大通道差均为 0。采集的文字、节点层级、相对几何、焦点、颜色、字体、阴影、部分 ARIA 与数据属性、SVG 图形属性、动画时序及关键帧相同。内部类名、自动 ID、外层页面与其他设备不在结论范围内。默认安装采用库的可读配色，父元素设置 `data-agent-tones="reference"` 并加载 Inter 可切换到对照条件。
