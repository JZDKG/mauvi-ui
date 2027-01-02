# C3 · CommandMenu 与 AttachmentTray 验收

在 Mauvi UI 组件库打开 `#components/command-menu` 或 `#components/attachment-tray`。先试英文参考场景，再从「演示场景」选择 Mauvi 草稿。文件演示在浏览器内模拟上传，工作区列表为样本。没有连接 Mauvi Agent 或上传本地文件。

## 对照范围

公开仓库 [flohoeller/affectui](https://github.com/flohoeller/affectui/tree/5f44064aa6432b45fbe486bc8f8229504fbeec54) 将这两个 Clean 版本标为 Pro。此次查阅公开的 [Command Menu 说明](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/skills/affectui/references/items/command-menu-clean.md) 和 [Dropzone 说明](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/skills/affectui/references/items/dropzone-clean.md)，依据演示站实际渲染的 DOM、样式、SVG 和动画实现。未取得私有 React 源码。

| Mauvi UI | 对照页 | 每种环境 | 三种环境合计 |
| --- | --- | ---: | ---: |
| CommandMenu 的 panel 模式 | [Command Menu](https://www.affectui.com/components/command-menu) | 16 个状态，267 对帧 | 801 对 |
| AttachmentTray 的 dropzone 模式 | [Dropzone](https://www.affectui.com/components/dropzone) | 17 个状态，352 对帧 | 1,056 对 |

[逐帧明细](./COMPOSER-TOOLS-FRAMES.csv) 共 99 组状态、1,857 对截图，逐通道比较 455,773,480 个像素位置。全部采样帧的差异像素数与最大通道差均为 0。采样 DOM 字段、文本、SVG 属性与动效签名一致。

## 复查方法

- 同一 Chromium，DPR 1、Inter、英文。桌面为 1440 × 900 浅色和深色，窄屏为 390 × 844 浅色。两侧使用同尺寸舞台、相同滚动位置、相同数据和操作顺序。命令面板截图为 618 × 470 或 352 × 470。上传区为 538 × 530 或 352 × 450，包含组件阴影，避开演示站的浮动问卷。
- 对齐两侧浏览器时钟，关闭输入光标闪烁，给两边的演示外层设置相同的合成层。通过 Web Animations API 定位每段交互，相隔 1000/60 毫秒，另含结束点。比对节点结构、几何、文字样式、颜色、阴影、变换、伪元素、焦点、滚动、部分 ARIA 与状态属性以及 SVG 路径。动态 SVG 渐变 ID 按声明顺序对应，组件类名和动画名按命名空间对应。记录动画的关键帧、缓动、延迟、周期和迭代次数。
- 命令面板覆盖方向键、Tab 和 Shift+Tab、分组滚动、移入移出、命中高亮、助手回退、执行、快捷键和 Esc。核对高亮位移 90 毫秒、淡出 140 毫秒、列表高度 320 毫秒、执行 600 毫秒与反馈保留 1,800 毫秒。
- 上传区覆盖入场、悬停、拖入、首行增加、上传结果、重试悬停和按下、重新上传、恢复、移除、清空及不支持的文件。拖入从 700 毫秒开始，1,900 毫秒释放。纸张展开 420 毫秒，箭头循环 900 毫秒，移除包含 200 毫秒延迟和 260 毫秒折叠。
- 上游模拟网络进度会在不同运行中波动。比较上传起点及稳定结果时等待途中进度过渡结束，未验证随机传输过程中每一帧的百分比与剩余时间。结果仅针对表列环境和采样状态。未覆盖其他系统、字体、浏览器、真实触屏或所有输入组合。

## Mauvi 业务验收

参考 [ComposerCommandMenu](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ComposerCommandMenu.tsx)、[composer-commands](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/composer-commands.ts) 和 [ComposerDraftAttachments](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ComposerDraftAttachments.tsx)。这些扩展没有一一对应的 Affect UI 示例，单独验收。

1. 在草稿中间键入 `/pl` 后按 Enter。仅移除命令，保留前后文并调用 `onPlan`。试用 `/compact`、`/review` 和 `@src/`，检查插入点、焦点及后续文本。邮箱、普通路径和输入法合成中的 Enter 不应触发误选。
2. `ComposerCommands` 通过 `value` 与 `onChange` 管理草稿。支持传入静态技能、按需加载技能，以及延迟 120 毫秒并可取消的文件查询。检查加载失败后重试、忽略过期响应、禁用项、Esc 和只读状态。
3. 在附件草稿中重试 report.pdf，移除 hero.png，确认草稿保留。检查图片预览、文档摘要、截断标识与只读操作。旧版默认的 compact 和 dialog 模式继续保留。
4. `AttachmentTray` 的 dropzone 模式通过 `accept`、`maxSize`、`maxCount` 限制文件。可传入 `onUpload(file, progress, signal)` 及 `onChange(items)`。不传 `onUpload` 时文件停在 `ready`，官网的模拟进度由 `src/ComposerToolsDemo.tsx` 提供。进度使用 0 到 1 的小数，紧凑模式的 `AttachmentItem.progress` 继续使用 0 到 100。移除会取消上传，类型、大小或数量校验失败时不提供无效重试。

## 验证记录

- 应用及组件库构建、TypeScript 检查通过。60 个安装项与源码同步。独立 React 项目以 shadcn 加载两个本地 JSON，经类型检查、生产构建和浏览器交互验证。
- 12 项 Playwright 定向回归通过，包括 5 项 C3 用例、原弹窗与附件模式、组件库筛选、两种动效偏好下的 60 个组件水合、320 px 布局和旧版文档页双主题自动化 WCAG 检查。
- 7 项 Node 测试通过。离线验收页在 1280 px 和 390 px 宽度下验证了场景与语言切换、命令、重试和对照播放器。全部 1,857 帧从 Canvas 读取的 RGBA 哈希与对应原始截图一致。
- 本轮仅更新 Mauvi UI 本地代码和安装文件，未推送、发布或更改 Mauvi Agent。
