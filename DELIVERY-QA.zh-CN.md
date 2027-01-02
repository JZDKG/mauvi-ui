# E4 · 交付文件和 PDF 阅读

[文件卡](src/components/ArtifactCard.tsx) · [PDF 阅读器](src/components/DeliveryPdfPreview.tsx) · [本地演示](src/DeliveryDemo.tsx) · [交互测试](tests/delivery.spec.ts) · [逐帧记录](DELIVERY-FRAMES.csv)

在仓库运行 `npm run dev`，打开 `/?lang=zh#components/artifact-card` 或 `/?lang=zh#components/delivery-pdf-preview`。用右上角的样式选项切换参考色阶与高对比度色阶。所有示例使用本地文件，未连接 Mauvi Agent。

## 基准与边界

- Affect UI [Dropzone 公开演示](https://www.affectui.com/components/dropzone) 提供单行文件、格式标记、成功标记、重试、超限和移除状态。[仓库说明](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/dropzone-clean.md) 标记其为 Pro，未提供实现源码。文件行依据演示的可见 DOM、SVG、样式和浏览器动画实现。[Quick Chat](https://www.affectui.com/components/quick-chat) 以文件夹呈现多项成果，未用作单文件基准。
- Affect UI [Pagination 演示](https://www.affectui.com/components/pagination) 展示表格翻页。读取 [MIT 源码](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/components/pagination-clean.tsx) 并以 `compact` 和 `pageCount={3}` 渲染原版。Mauvi UI 复用已有的 [分页组件](src/components/collection-pages.tsx)，保留其许可。对照范围为整条 compact 导航，包含页码、按钮、焦点轮廓和箭头。
- Mauvi 的 [ArtifactCard](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ArtifactCard.tsx) 和 [DeliveryPdfPreview](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/DeliveryPdfPreview.tsx) 用于核对业务。未向该仓库写入代码。

## 逐帧复查

2027-01-02 UTC，Chromium 156.0.8078.79，缩放 100%，DPR 1，英文。桌面浅色和深色使用 1440 × 900，窄屏浅色使用 390 × 844。两侧均使用本仓库的 Inter 可变字体，SHA-256 为 `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62`。参考色阶用 `data-agent-tones="reference"`，默认安装保留较高的辅助文字对比度。

| 样本 | 操作 | 对照范围 |
| --- | --- | --- |
| File | Q3-Board-Report.pdf，4.2 MB，移入、移出、键盘聚焦、移除 | 整行入场 420 ms，大小信息上移 3 px 用时 240 ms，勾号按 0.4、1.15、1 缩放 420 ms，移除闪光 280 ms，观察至 460 ms |
| Error | Product-Demo.mp4，参考样本设置为 25 MB 上限 | 整行超限状态，380 ms 内水平摇动 ±3 px |
| retry | Budget-2027.xlsx 的重试键，移入、按住、移出 | 单独的按钮和 SVG，背景和图标颜色过渡 120 ms，按下旋转 120° 用时 300 ms |
| page1 / page2 / page3 | 由第 1 页依次到第 3 页，首尾两页分别检查可用箭头的悬停、移出和键盘焦点 | 页码、禁用箭头、14 px SVG、1.5 描边、120 ms 颜色过渡 |

在等宽容器中挂载两边独立的区域副本。保留源文件行可见子节点，DOM 比较不计已隐藏的上传进度条、实现类名、无障碍文案和宿主外框。使用原生指针、焦点和移除状态，暂停浏览器动画，按 60 Hz 指定时间并加入终点。按状态独立采样，检查每帧标签顺序、文本、尺寸和坐标、字重、颜色、阴影、变换、SVG 属性、浏览器动画时间与关键帧。CSS 伪元素的表现纳入整帧像素比较。桌面裁切 460 × 84，窄屏 334 × 84。按 RGBA 各通道零容差比较，保留两边的原始像素哈希。时间是动画时间轴上的采样点，不能据此推断真实设备刷新率或掉帧。

共 57 组交互状态，每种环境 181 对帧，合计 543 对。19,065,816 个像素位置逐通道相同，最大通道差为 0，采集的节点、样式、SVG 与动画字段差异为 0。首轮因参考侧错过浅色重试键悬停起点而记录到 3,932 个差异像素。改为在指针事件和 transitionrun 时暂停过渡，重新采集全套样本。未使用时间偏移、裁掉按钮或颜色容差。

## 业务扩展

| 场景 | 预期行为 |
| --- | --- |
| 下载、打开、预览 | 地址由宿主传入。路径仅供查看。原生链接不反馈 HTTP 状态，需要识别失效时使用 `onDownload(id, signal)`，让回调在失败时抛出带 status 的错误。预览回调优先于新标签页。HTML 示例在无脚本权限的沙箱内打开。 |
| 缺失、超限、失效 | 宿主决定文件状态。默认上限标签为 5 MB。过大、缺失、404 或 410 均停用文件操作，普通错误允许重试。切换文件时取消旧请求。 |
| 打开 PDF | 宿主提供稳定的字节数组和文档标识。示例按需导入 `unpdf/pdfjs`，关闭 Wasm，复制字节后传给解析器。可换用结构兼容的渲染器。组件安装清单不强制引入 PDF 引擎。 |
| 翻页和调整宽度 | 第 1 页起算，首尾按钮按边界禁用，单页两个方向均禁用。按容器重算 180–640 px 画布显示宽度，像素比上限 2。渲染中锁定翻页，不抢焦点。每页最多提供 2,000 字符给辅助技术。 |
| 异常恢复 | 空文档、损坏、单页渲染失败均在阅读区提示并允许重试。切换文件后回到首页，取消旧渲染，清理旧页面并释放文档。迟到的画面与文本不能覆盖新页面。 |

下载和打开按钮、真实 PDF 内容、加载与失败恢复、中文文案和宿主回调均为扩展状态。原站无相同的 PDF 阅读器，整张业务卡、文档画布及外部容器不计入同源对照。

## 回归记录

- 本地生产构建实测 1440 px 英文浅色鼠标、834 px 中文浅色触摸、390 px 英文深色触摸、320 px 中文深色触摸。三种触摸环境均开启减少动态效果。逐一切换 7 种文件卡场景和 4 种阅读场景，检查预览开合、文字、按钮、错误和横向溢出。
- [6 个交互测试](tests/delivery.spec.ts)覆盖 ID 与链接的隔离、异步取消、下载与重试、翻页和焦点保持、旧画面与文本隔离、解析和绘制错误恢复。71 项组件在普通与减少动态效果下完成服务端渲染后的交互检查。浅色、深色均通过自动 WCAG 检查。
- 两份 [文件卡清单](public/r/artifact-card.json) 和 [阅读器清单](public/r/delivery-pdf-preview.json) 在独立 React 项目中通过 shadcn 安装、类型检查、Vite 打包及浏览器验证。DPR 2 下核对了真实画布像素尺寸、翻至第二页、可访问文本与下载的 PDF 字节。示例使用 [unpdf 与 PDF.js](public/samples/NOTICE.txt)，仅演示按需引入。
- 完整 `npm test` 通过，包含站点构建、库打包、测试类型检查、19 项 Node 测试和 295 项 Playwright 测试。
