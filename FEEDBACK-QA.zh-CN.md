# C5 · 空态与通知验收

在本地组件库打开 `#components/empty-state` 或 `#components/notification-stack`。两个页面的「演示场景」都可切换空态、通知卡片、加载与数据、首次添加、刷新失败、加载失败和各自的原有示例。参考场景使用站点的英文样例。Mauvi 场景使用本地模拟数据，不会创建实际任务或访问 Mauvi Agent。

## 来源与范围

沿用 [Affect UI 公开仓库](https://github.com/flohoeller/affectui/tree/5f44064aa6432b45fbe486bc8f8229504fbeec54/components) 中 MIT 授权的 Clean 版本，保留[许可](public/affectui-LICENSE.txt)。空态操作按钮还参考了同版本的 button-clean。公开演示中的时间、文案、图标、按钮与容器样式用于复核。通知最后一张关闭后 1,200 ms 自动回放只用于演示。示例按钮沿用演示站行为，实际操作由宿主传入。

| 对照来源 | 每个环境的状态 | 每个环境的帧对 | 总帧对 | 差异像素 |
| --- | ---: | ---: | ---: | ---: |
| [Empty State](https://www.affectui.com/components/empty-state) | 7 | 63 | 189 | 0 |
| [Notification Stack](https://www.affectui.com/components/notification-stack) | 21 | 266 | 798 | 0 |
| [Skeleton](https://www.affectui.com/components/skeleton) | 6 | 150 | 450 | 0 |

[逐帧明细](FEEDBACK-FRAMES.csv) 覆盖 196,247,520 个像素位置。两侧统一为 Chromium、Inter、DPR 1。桌面 1440 × 900 浅色与深色，窄屏 390 × 844 浅色。截图保留图标、文字、卡片及阴影。空态覆盖悬停、按压、移开、键盘焦点与回车。通知逐张测试操作、关闭、补位、清空和回放。加载测试骨架切换至真实行、再返回骨架并播放完整扫光周期。

两侧对齐舞台、时钟和合成层，在 60 Hz 采样点及动作终点读取动画。JavaScript 时钟按毫秒推进，CSS 动画通过 Web Animations 设置时间。首次对比发现窄屏阴影与舞台边角有细微色差。复测在两侧窄屏空态和通知的舞台、通知卡片上同时设置 will-change: transform，保留原截图范围。最终 1,437 对受控采样中最大通道差为 0。逐帧检查了文本、层级、几何、颜色、阴影、字体、焦点、部分 ARIA 与 SVG 属性和伪元素。各交互起点检查了动画时间、缓动与关键帧，比较时统一了组件命名空间。结果限于这些字段和采样条件，不代表任意浏览器或宿主页面的每一帧。

- 通知卡片按 12px 间距堆叠，最多露出两层。前卡用 320ms 退出，位移 40px 并缩至 0.98，透明度过渡 240ms。后卡与容器在 460ms 内补位，缓动为 cubic-bezier(0.22, 1, 0.36, 1)。
- 加载延迟 150ms，淡入 300ms，扫光周期 1,600ms。开启减少动态效果时，Mauvi UI 关闭扫光和淡入。原有插画空态和可展开通知保留默认行为。

## Mauvi 扩展

按 [Mauvi States.tsx](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/States.tsx) 补齐内容和交互。两项安装文件分别提供以下导出。

| 安装文件 | 导出与验收方式 |
| --- | --- |
| `public/r/empty-state.json` | `EmptyState` 的 panel 模式支持自定义 detail、action、icon，设 bare 与 tall 可嵌入详情栏。`LoadingState` 标明局部区域忙碌，`Skeleton` 的 line 参数保留行高。 |
| `public/r/notification-stack.json` | `NotificationStack` 的 cards 模式支持图案、链接、关闭、键盘焦点接续和自动消失。`InlineNotice` 提供信息、成功和错误反馈。`ErrorNotice` 支持 stale、busy、onRetry 和自定义失败说明。 |

在「刷新失败」中连续重试两次。第一次返回错误，操作进行中重复点击不会发出第二个请求。旧数据在宿主列表中保持挂载。第二次成功后首条时间更新，并显示确认信息。切换「加载失败」可检查无历史数据时的重试。「首次添加」演示空态按钮的成功反馈。扩展场景单独做功能验证，未计入参考帧统计。

## 本地构建的组件库页面

另外在中文组件库检查了空态、初始通知栈与载入后的列表。桌面与 390px 窄屏的宽高、可见文本、SVG 属性均与参考一致。扣除各自页面的定位偏移后，空态图标与通知卡片部分几何字段仍有浮点差异，最大为 0.00006103515625 CSS px。列表未测得字段差异。320px 额外检查了横向溢出和重试流程。组件库页面的检查与独立舞台的逐帧统计分开记录。

构建、类型检查、7 项 Node 检查及 12 项浏览器回归通过，覆盖双主题 WCAG 和 60 个组件的水合检查。用两个本地安装文件在独立 React 19 项目中执行 shadcn 安装、编译和浏览器挂载，验证了 6 个导出。未推送远程或更新线上组件库。
