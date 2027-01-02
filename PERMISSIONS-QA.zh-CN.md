# B6 权限菜单与自主程度拨盘

本轮只改 Mauvi UI。没有接入 Mauvi Agent，没有调用真实桌面授权、修改用户权限或发布站点。

## 验收入口

在本地组件库选择 English 和 Affect UI 样式，使用 Default demo。ChatComposer 默认采用较高对比度配色。拨盘默认使用参考配色。两项演示均可切到中文。

- [ChatComposer](http://127.0.0.1:5173/?lang=en#components/chat-composer) 输入一段草稿，打开 Request approval。移动指针，观察选项背景的滑动和移出淡出。按 Esc 关闭，再用 Enter 打开，方向键选 Approve for me，Enter 确认。再选 Full access，观察文字渐变和警示图标。
- [AutonomyDial](http://127.0.0.1:5173/?lang=en#components/autonomy-dial) 从 If risky 切到 Full auto。五项进入自动执行组，Spend money 保持锁定。按左键两次到 Always ask，检查空组、卡片高度和计数。再次选 Full auto，锁定读取，再用空格解锁。最后解锁支付，检查另一侧空组。
- 场景菜单可以切换普通浏览器、模拟桌面确认、收回中、清理未完成。输入框另有新会话首次发送。模拟桌面使用浏览器对话框演示宿主的决定，没有调用原生权限服务。

## 比对结果

取自 [Affect UI 公开仓库](https://github.com/flohoeller/affectui/tree/5f44064aa6432b45fbe486bc8f8229504fbeec54/skills/affectui/references/items) 的公开 API 说明和 [Chat Composer](https://www.affectui.com/components/chat-composer)、[Autonomy Dial](https://www.affectui.com/components/autonomy-dial) 演示站的默认展示。两项在公开仓库中标为 Pro。实现使用公开可观察的 DOM、CSSOM、SVG 与浏览器动画，未读取私有组件源码。

| 范围 | 状态与环境组合 | 帧对 | 不同像素 | 文本、SVG、动画参数匹配 |
| --- | ---: | ---: | ---: | ---: |
| ChatComposer 权限菜单 | 42 | 585 | 0 | 585 |
| AutonomyDial | 30 | 765 | 0 | 765 |
| 合计 | 72 | 1,350 | 0 | 1,350 |

[逐帧数据](./PERMISSIONS-FRAMES.csv) 保留每个时间点的差异。Chromium 156.0.8078.79，DPR 1，Inter，英文。1440 × 900 浅色与深色，390 × 844 浅色。每次交互后按浏览器动画时间轴每秒 60 帧采样，另取终点。JS 时钟和动画时间轴分开控制。每对图片比较所有像素的 RGBA，任一通道相差 1 也算差异。合计 275,835,120 个像素位置。窄屏输入框两侧统一裁去演示站顶部导航占用的 41 像素，不移动、不重采样组件画面。

- 输入框比较整块可见截图、文本和权限触发器及展开中菜单的对应节点。无关的隐藏菜单和其他功能的 DOM 未逐个对齐。根 SVG 的宽高按实际布局检查，其余几何属性按名称排序后比较。动态渐变 ID 与组件类名前缀做等价映射。
- 拨盘比较全树。档位过渡 180 ms，计数滚动 360 ms，卡片高度和列表位移 420 ms，移动行之间间隔 20 ms。权限菜单裁剪展开 380 ms，收起 260 ms，关闭后 300 ms 结束可见性。勾选透明度 160 ms，缩放 260 ms，选项高亮滑动 190 ms，文字面板与图标入场分别为 460 和 520 ms。
- **仍有一处焦点结构差异**。255 帧各有两个 activeElement 布尔值不同。Affect UI 聚焦包含 Learn more 按钮的外层列表框。Mauvi UI 聚焦只含选项的内层列表框，让帮助按钮位于 listbox 之外，避免违反 ARIA 子元素要求。其余所测节点字段一致。关闭时焦点回到触发按钮。Mauvi UI 收起后会卸载菜单。
- 本次没有逐帧覆盖语音、模型、附件等非权限功能、其他浏览器、其他缩放比例、中文文案或 Mauvi 扩展状态。视觉结论限定于上述采样组合。

## 宿主接入约定

| 含义 | ChatComposer | AutonomyDial 的 level | 旧 value | 宿主 |
| --- | --- | ---: | ---: | --- |
| 请求批准 | ask | 0 | 2 | request_approval |
| 帮我批准 | auto | 1 | 1 | approve_for_me |
| 完全访问 | full | 2 | 0 | full_access |

1. 已有会话传 `permissionHost`。宿主提供 `threadId`、`state` 和 `apply`。加载时不显示生效勾选。提交带上 `expectedVersion` 和 `AbortSignal`，同一组件等待期间不会重复请求。会话、版本或资格变化时废弃旧请求。普通档位由 `state.mode` 决定，完全访问以 `state.fullAccessActive` 为准。
2. 仅桌面宿主提供 `confirmFullAccess`。宿主负责获取挑战、校验会话和版本、调用原生确认、读回权限并更新快照。响应取消信号时应撤销未完成的挑战。函数返回成功本身不会移动勾选。普通浏览器、无本地工作区、归档、外部来源、收回中或清理失败都可显示不可用原因。
3. 新会话传 `newThread`，每份草稿使用稳定且唯一的 `draftId`。首次发送选择完全访问时调用 `confirmFullAccess(signal)`，由宿主返回已核实的权限快照。没有接收器则禁用完全访问。取消、读回失败或仍在收回时不提交草稿。已有会话优先使用 `permissionHost`。
4. 未提供这两个接口时，独立示例保留原有本地偏好选择。传入 `approval`、`level`、`value` 或 `pinned` 即由调用方控制相应值。没有任何 UI 选择可以替代宿主的授权校验。对于策略强制询问的动作使用 `locked`，用户锁定项使用 `pinned` 和 `onPinnedChange`。保留旧 `autoFrom` 阈值语义。
5. 独立使用参考配色时在组件祖先上设置 `data-composer-tones="reference"` 和 `data-agent-tones="reference"`。参考站的次要文字对比度较低，正常产品使用可保留默认高对比度样式。

本地注册项为 [chat-composer.json](./public/r/chat-composer.json) 和 [autonomy-dial.json](./public/r/autonomy-dial.json)。均携带共享权限逻辑。使用 shadcn 在独立 React 工程安装两项，检查 TypeScript、Vite 构建和实际挂载。宿主回归见 [permissions.spec.ts](./tests/permissions.spec.ts)。
