# C4 · ModelPicker 与 EffortSlider 验收

在 [模型选择器](https://jzdkg.github.io/mauvi-ui/#components/model-picker) 里悬停 Opus，再移到 Haiku，观察速度、质量、成本和首个 token 的等待时间。打开 Extended thinking，切到 High，再按右方向键循环到 Low。试用 Web search、Auto、Home、End、Esc 和点击外部关闭。也可直接打开[分段强度选择器](https://jzdkg.github.io/mauvi-ui/#components/effort-slider)。

## 参考与复核

Affect UI 的 [Clean 版说明](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/skills/affectui/references/items/model-picker-clean.md) 将组件列为 Pro。本次按[公开演示](https://www.affectui.com/components/model-picker)渲染出的 DOM、CSS、SVG 与可观察交互实现。未使用私有 React 源码。推理强度的参照物是模型菜单内展开的分段控件。

对齐英文样例、Inter、Chromium、DPR 1、背景与组件坐标。桌面 1440 × 900 分浅色和深色，窄屏 390 × 844 为浅色。在独立舞台固定渲染图层，用模拟时钟推进 JavaScript，Web Animations 按 60 Hz 设置当前时间并补齐端点。动效包括 320 ms 弹层变换、200 ms 淡入、160 ms 淡出、420 ms 展开、220 ms 强度滑块和 560 ms 指标变化。演示重置后 700 ms 自动打开。

| 环境 | 交互状态 | 截图区域 | 对比帧数 | 差异像素 |
| --- | ---: | --- | ---: | ---: |
| 桌面浅色 | 22 | 378 × 491 | 542 | 0 |
| 桌面深色 | 22 | 378 × 491 | 542 | 0 |
| 窄屏浅色 | 22 | 344 × 491 | 542 | 0 |

[逐帧数据](./MODEL-CONTROLS-FRAMES.csv) 覆盖 292,734,200 个像素位置，最大通道差为 0。节点层级、文本、尺寸、伪元素、颜色、阴影、焦点、所采集的 ARIA 与 SVG 属性均一致。对动画名和类名前缀做归一化后，每组起始时的动画参数与关键帧一致。此结论限于以上环境、区域、采样时刻和字段。组件库外框、其他浏览器及下列扩展场景不在零差异统计内。

## Mauvi 场景

按 [Mauvi 的模型设置](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ModelPicker.tsx) 增加独立的 ModelCatalogPicker。演示仅使用模拟数据，没有连接 Mauvi Agent。

- 在「演示场景」里切换模型目录。搜索模型名称、ID 或分组，选择具体模型或跟随系统默认。切换时只保留目标模型支持的推理强度。步数上限为受控输入，范围 1 到 200，允许留空。
- 试用连接设置、失败重试和只读状态。重试后焦点回到搜索框，Esc 先返回设置，再关闭并聚焦触发按钮。目录支持按需加载、取消请求和通过 revision 刷新。
- 通过 ModelPicker 的 metrics 模式和 EffortSlider 的 segmented 模式使用新界面。默认保留原搜索选择器与点阵滑杆。两项安装文件共享同一个强度控件。
