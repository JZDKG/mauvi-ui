# C1 · MarkdownMessage 与 TableBlock

仅在 Mauvi UI 开发。组件库详情页打开 `#components/markdown-message` 或 `#components/table-block`，在演示场景选择器里切换参考数据、Mauvi 消息、流式代码、只读导出和复制失败。消息里的表格默认只读。可编辑 Design Stack 使用英文原始数据。

## 对照范围

[Affect UI 公开仓库](https://github.com/flohoeller/affectui/tree/5f44064aa6432b45fbe486bc8f8229504fbeec54/skills/affectui/references/items) 提供三个 Clean 组件的 Pro 使用文档。交互实现依据公开演示 DOM、CSSOM、SVG 和浏览器返回的动画关键帧独立编写，未使用私有组件包。Mauvi 侧参考 [消息渲染](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/Markdown.tsx)、同版本表格序列化、任务标识和 Markdown 解析规则。

| 公开演示 | 实测部分 | 状态 × 环境 | 采样帧对 | 差异像素 |
|---|---|---:|---:|---:|
| [Data Table](https://www.affectui.com/components/data-table) | Design Stack 全卡、图标、表头悬停、升降序与恢复、聚焦、扩选、Esc 收起选区、标签菜单、点击外部、F2 编辑与取消、单选、全选、清除、添加行、提交 Mauvi、撤销及重做 | 20 × 3 | 729 | 0 |
| [Code Block](https://www.affectui.com/components/code-block) | 第一块 agents/reviewer.ts，10 行，标记第 8、9 行。初始、悬停、复制、移出、图标恢复 | 5 × 3 | 198 | 0 |
| [AI Answer](https://www.affectui.com/components/ai-answer) | 首段开头九个词，从 Alfama 到 offsite。单独保留这组原始词节点，对齐位置与动效起点 | 1 × 3 | 81 | 0 |

[逐帧数据](./MARKDOWN-FRAMES.csv) 共 1,008 对采样帧、210,852,960 个像素位置。实测截图 RGBA、文本、采集的 DOM 字段、SVG 属性及动画签名一致。任一颜色通道差 1 即算差异。没有在统计中排除影子、边缘或图标。按状态保存的原始数据独立于演示页播放器。

## 采集和复查

- 环境时钟 2027-01-02，Linux Chromium 156.0.8078.79，en-US，100% 缩放，DPR 1。1440 × 900 桌面浅色、深色和 390 × 844 窄屏浅色。窄屏使用鼠标，未模拟触控设备。等待 document.fonts.ready，Inter 拉丁可变字体，代码使用系统等宽字体。本地 Inter 文件 SHA-256 为 `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62`。
- 两侧统一示例、视口和卡片容器。使用 Chromium 动画时钟和 Web Animations API 在每次触发后以 1000/60 ms 为步长定位，含零时刻和末帧。关闭局部栅格和多线程动画，固定演示层合成，编辑时隐藏两侧闪烁光标。每个时间点从浏览器重新截图。该方法比较确定性时间点，无法测量真实设备的掉帧率。
- 记录节点层级、相对坐标、尺寸、颜色、阴影、字体、行高、字重、变换、滤镜、边框、伪元素、焦点、滚动、输入值和 SVG 几何属性。动画仅映射类名及关键帧名称前缀，比较时长、缓动、延迟、方向、填充和关键帧。未对所有 HTML 属性或原站完整页面做同一性声明。
- 表头悬停 140 ms，排序图标旋转 220 ms，标签菜单 180 ms 从向上 4 px、缩放 0.98 和透明开始，增行高度过渡 380 ms。代码复制图标透明度与模糊 200 ms、缩放 320 ms。浏览器时钟核对两侧第 1,399 ms 仍为 Copied，第 1,400 ms 恢复 Copy code。正文 13/20 px，强调字重 500，从 3 px 模糊淡入 420 ms，缓动为 `cubic-bezier(.22,1,.36,1)`。
- 原站在焦点停留于网格的标签弹层里按 Esc 未关闭。Mauvi UI 允许直接按 Esc 取消，此处存在有意的行为差异。对照表中的 Dismiss 取两侧点击标题关闭并将焦点放回网格的状态。未覆盖 AI Answer 来源卡、完整问答、不同代码样本、所有语言的语法高亮、其他渲染引擎或主题组合。

## Mauvi 独有场景

- 消息支持 GFM、中文标点附近的加粗、表格行内代码竖线、未闭合代码围栏、文档及行内模式。流式更新同一代码块时保留 DOM，已有表格内容不变时保留选区。代码区溢出后可用键盘滚动，支持行号、换行、行高亮和最大高度。
- TableBlock 接收 header 和 rows。工具栏可按当前排序复制全部或勾选行。Markdown 导出保留行内标记、列对齐和转义。CSV 按原值处理逗号、引号和换行。电子表格打开外部内容时可能解释公式，宿主可用 onCopy 按自身规则处理。表格编辑默认关闭，开启后支持键盘、框选、增删行、标签、TSV 剪贴板和历史记录。
- 任务引用通过 onOpenTaskReference 交回宿主，支持校验过的行 ID、recordId 和 threadId。预览由 resolvePreview 提供处理器。禁用原始 HTML，不主动载入远程图片。未连接工作台、文件服务或任务后端。
- 两个本地 shadcn 项位于 public/r。安装 markdown-message.json 时会包含表格、复制反馈、共享样式和两个 Markdown 依赖。单独使用 table-block.json 无需安装 Markdown 解析器。

## 自动验证

`tests/markdown.spec.ts` 覆盖格式、导出、流式围栏、任务链接、标签菜单、历史、粘贴、失败反馈、滚动与详情页。另检查注册表与源码一致性、ESM 和 CommonJS、NodeNext 类型消费、59 个组件在两种动效偏好下的水合，以及整站双主题自动无障碍检查。离线演示和安装用例另在独立 Chromium 页面检查。
