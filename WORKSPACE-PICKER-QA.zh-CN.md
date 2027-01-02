# C2 · WorkspacePicker 验收

在 Mauvi UI 组件库打开 `#components/workspace-picker`，可体验目录树、Mauvi 工作目录、弹窗以及目录读取失败与重试。演示只使用本地样本。未连接 Mauvi Agent，也不读取当前机器的实际目录。

## 参考与范围

- 目录树基于 [Affect UI 的 Tree View (Clean)](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/components/tree-view-clean.tsx) 改编。[MIT 许可](./public/affectui-LICENSE.txt) 随源码和安装项保留。外层卡片、research-agent 文件树、SVG 图标和自动演示时间来自 [Tree View 公开演示](https://www.affectui.com/components/tree-view)。
- 宿主能力参考 [WorkspaceSelector](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/WorkspaceSelector.tsx) 和 [ComposerWorkspacePicker](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/composer/ComposerWorkspacePicker.tsx)。这些场景没有与 Tree View 一一对应的画面，独立做功能回归。
- [逐帧明细](./WORKSPACE-PICKER-FRAMES.csv) 中的 66 组状态包含三个环境下各 22 组操作。共 690 对实测图像，101,426,320 个像素位置，差异像素数和最大通道差均为 0。采集的 DOM 字段、焦点、ARIA 属性、文本、SVG 和动效签名全部一致。结论限于下列基准。

| 环境 | 每组裁切 | 状态数 | 采样帧对 |
|---|---|---:|---:|
| 1440 × 900 浅色 | 378 × 398 | 22 | 230 |
| 1440 × 900 深色 | 378 × 398 | 22 | 230 |
| 390 × 844 浅色 | 352 × 398 | 22 | 230 |

## 复查方法

浏览器为 Linux Chromium 156.0.8078.79，环境日期 2027-01-02，en-US，100% 缩放，DPR 1。等待字体就绪，使用 Inter 可变字体，拉丁字体本地文件 SHA-256 为 `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62`。窄屏沿用精细指针。卡片高 380 px，内容区 300 px，行高 28 px，字号 13 px，文字行高 20 px，每层缩进 16 px。折叠过渡 220 ms，箭头旋转 200 ms，缓动均为 `cubic-bezier(.25,.9,.3,1)`。悬停 90 ms，选中引导线 160 ms。

1. 重置演示，用浏览器时钟分别检查 899/900、1,999/2,000、3,099/3,100 ms。两侧依次展开 runs、展开 run-418、选中 report.md，7,100 ms 仍保持选中。
2. 从初始到自动选中共 4 组。接着悬停和点击 sources.csv，移动焦点，展开 charts，选中图片，收起 charts，跳过归档行，展开和收起空目录，键盘展开 prompts，按字母跳转，选中 tools.md，End、Home，悬停和点击箭头，星号展开同级，选中长文件名。
3. 统一两侧合成层、背景、位置和字体，关闭 Chromium 的局部栅格和多线程动画。逐次触发后，用浏览器动画时钟和 Web Animations API 以 1000/60 ms 为步长定位，另采集零时刻和窗口末帧。无过渡的状态取静态帧。每帧独立截图，裁切包含卡片外 9 px 的背景和阴影。逐通道比较 RGBA，无阈值、无掩码。确定性定位无法推断真实设备的掉帧率。
4. 逐帧采集树的节点层级、顺序、几何、颜色、字体、字距、阴影、边框、裁切、伪元素、变换、焦点、滚动量、角色、层级、选中和展开状态、SVG 属性等。另取浏览器返回的过渡属性、时长、延迟、缓动和关键帧。动效仅映射组件类名前缀。未采集框架随机 ID。标准样本未覆盖全部浏览器、真实触摸、任意文件树和主机文件系统。

## 使用与扩展

```tsx
<WorkspacePicker
  value={workspace}
  recent={recent}
  loadProjects={loadHistory}
  browse={readDirectory}
  onChange={confirmWorkspace}
  onCancel={dismiss}
  locale="zh"
/>
```

默认是按钮和弹窗，`inline` 可直接展示面板。`mode="tree"` 使用文件树，传入 `items`，支持受控与非受控的展开、选中、多级键盘导航、按名称跳转、禁用行、空目录和 RTL。自动展开仅用于演示，操作后停止，减少动效偏好下关闭。

- 最近项目按本地最近和宿主历史合并去重，缺失的当前目录置顶，同名项目显示可区分的父级路径。多词检索优先目录名前缀。历史服务离线时保留本地选项。
- `browse(path, signal)` 返回当前目录、父目录和子目录。初始路径失效时尝试主目录，失败后可重试。可直接选中子目录或切换层级再选当前目录。切换场景或取消时中止请求。
- `pickDirectory(signal)` 由宿主提供。返回 null 表示取消，undefined 回退到内置浏览或路径输入。手动输入支持 Unix、盘符和 UNC 绝对路径。路径存在性、目录权限和真实读写由宿主验证。
- `onChange(path, signal)` 可异步接受或拒绝。返回 false 或抛错时保留原选择。空字符串表示不使用工作区，可设置 `allowNone={false}` 禁止。持久化由宿主在确认后完成。
- `public/r/workspace-picker.json` 包含组件、目录树及共享样式。独立 React 19 工程通过本地 shadcn 安装、TypeScript、Vite 构建及浏览器挂载验证。演示、安装项均未发布到远程站点。

## 本地验证记录

- Playwright 定向回归 11 项通过，包括工作目录相关 7 项、组件库导航、60 个组件在两种动效偏好下的水合、浅色与深色自动无障碍检查。
- Node 测试 7 项通过，覆盖安装目录校验、ESM、CommonJS 和 NodeNext。测试代码与组件类型检查通过。
- 离线验收页在 1280 和 390 px 宽度下通过场景切换及交互检查。播放器解码出的全部 690 帧经 RGBA 哈希核对，与本地原始采样截图逐帧一致。
