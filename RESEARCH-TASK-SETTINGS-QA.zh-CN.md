# D7 · ResearchTaskSettings 研发任务参数

[组件](src/components/ResearchTaskSettings.tsx) · [示例](src/ResearchDemo.tsx) · [行为测试](tests/research-task-settings.spec.ts) · [本地安装清单](public/r/research-task-settings.json) · [逐帧记录](RESEARCH-TASK-SETTINGS-FRAMES.csv)

运行 `npm run dev`，进入 `/?lang=zh#components/research-task-settings`。示例只显示本地请求，既不派发任务也不执行验证命令。

## 如何验收

1. 保持默认开发执行器，把评审执行器改为 Codex CLI。在「更多参数」中把自动返工上限改为 0，点击「派发任务」。请求中应保留模型、推理强度、步数与数字 0。重置后直接派发，默认返工上限应省略。
2. 切换到「外部开发执行器」。内置模型、推理强度和步数同时隐藏，派发请求也省略这三项。切回内置执行器可以找回原值。禁用的 Claude Code 不可选择。
3. 点击目录名模拟移除项目，尝试提交。恢复目录后清空验证命令重试。将步数改为 201 并折叠，提交时应展开并定位首个无效字段。关闭研发开关后提交，整个 `researchTask` 字段省略。
4. 分别选择 Select、Switch、Text Field 进行独立对照。可试方向键和 End 跳过禁用项、Esc 合上选项、按住开关再松开、空格键切换、输入与清空。示例使用上游英文数据。

## 对照范围

Affect UI 没有同名的整套研发派发表单。三个基础控件依据 [MIT 开源仓库](https://github.com/flohoeller/affectui/tree/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/components) 的 Clean 实现适配，保留作者署名。下表只统计独立控件在参考配色下的对应状态。

| 公开演示 | 主要采样 | 动效 |
| --- | --- | --- |
| [Select](https://www.affectui.com/components/select) | 默认模型、悬停、展开、指针移动、End、选中、再次展开、Esc、移出 | 阴影 140 ms，菜单 200 ms，箭头 240 ms，高亮移动 180 ms，入场延迟 40 ms 后播放 280 ms |
| [Switch](https://www.affectui.com/components/switch) | Daily digest 初始、按住、关闭、空格开启 | 滑块与轨道过渡 160、200、260 ms |
| [Text Field](https://www.affectui.com/components/text-field) | 工作区名称、悬停、聚焦、清空按钮悬停、点击清空、输入、Esc 清空、失焦 | 边框阴影与按钮反馈 140 ms |

每种环境 21 个状态，分别为 1440 × 900 浅色、同尺寸深色和 390 × 844 浅色窄屏。Chromium、DPR 1、Inter，控件宽度 320 px。将两侧真实控件移入相同的隔离容器，等待字体加载、结束初始过渡，隐藏闪烁光标。冻结浏览器动效并按 60 Hz 设置每段动画的时间，另取区间终点。窄屏沿用桌面指针。对比截图全部像素、节点层次及几何、文本、样式与伪元素、选中及焦点状态、SVG 属性与路径、动画持续时间、缓动及关键帧。类名和生成的控件 ID 不作为比较字段。

共 828 对帧、93,814,840 个像素位置，像素差异和最大通道差均为 0。记录的节点字段、SVG 和动效参数全部相同。修正过控件字体继承和原生复选框焦点轮廓。此结果限定于上述样本，未覆盖整张表单、所有浏览器或触屏设备。

## 组合规则

参照 Mauvi 的 [IndependentResearchSettings](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/IndependentResearchSettings.tsx) 与 [ThreadComposer](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ThreadComposer.tsx#L597-L644)。仅覆盖新建任务参数。任务目标、验证命令和四个简报字段去除首尾空白，空简报不发送。默认开发执行器按内置处理，默认评审继承宿主设置。返工上限允许 0 至 5，步数为 1 至 200。模型切换会清除旧推理强度，短列表沿用 Mauvi UI 的 Effort 控件。无效或失效选项会阻止提交。

宿主提供目录和执行器、模型选项，通过 `onSubmit(request, signal)` 接收请求。异步提交锁定编辑，失败保留草稿，重试相同请求沿用幂等键。卸载或切换目录会通知宿主取消请求。受控模式由宿主在成功后清理草稿。演示未接入 Mauvi Agent。
