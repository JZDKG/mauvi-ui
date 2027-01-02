# B3 · ApprovalCard 审批卡验收

[实现](./src/components/ApprovalCard.tsx) · [演示](./src/ApprovalDemo.tsx) · [逐帧明细](./APPROVAL-CARD-FRAMES.csv) · [测试](./tests/approval-card.spec.ts)

**最终 1,437 对采样帧零像素差异**。共比较 227,645,708 个像素位置，最大通道差为 0。63,201 对节点记录的采集字段、可见文字、SVG 与动效对照均一致。初测的 3 对差异与复测说明见下文。

## 参考与边界

- [Affect UI 的公开仓库](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/skills/affectui/references/items/approval-card.md)将 Approval Card 列为 Pro，仓库中有使用说明，没有该组件的 TSX。本次依据公开说明和 [Classic 在线演示](https://www.affectui.com/components/approval-card) 的 DOM、SVG、计算样式、CSSOM、动画关键帧和定时器表现实现，未安装 Pro 组件。
- [Mauvi Agent 业务参照](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/ApprovalCard.tsx#L100) 只作只读核对。示例没有接入任务、邮件或授权服务，不执行命令，也不保存授权。
- 运行 `npm run dev` 后访问 `/?lang=zh#components/approval-card`。选择英文、参考配色和「发送邮件」查验基准。原文档页 `#approval-card` 保留旧版回调和撤销示例。离线 HTML 可在本机浏览器打开，不需要启动服务器。

## 基准场景

每个环境覆盖下表所列 21 个状态，共 63 组。使用英文数据、Inter 可变字体和 100% 缩放，在 Linux Chromium 156.0.8078.79、DPR 1 中分别加载参考站和本地生产组件。设备窄屏仅改变视口，触控另行验证。

| 环境 | 视口 | 对照区域 | 帧对 |
| --- | --- | --- | ---: |
| 桌面浅色 | 1440 × 900 | 440 × 382 | 479 |
| 桌面深色 | 1440 × 900 | 440 × 382 | 479 |
| 窄屏浅色 | 390 × 844 | 346 × 402 | 479 |

| 交互 | 采样内容 |
| --- | --- |
| 自动演示 | 初始、模拟按下、等待批准、批准收起、自动重播 |
| 授权范围 | 复选框悬停、点击勾选、空格取消、Tab 焦点 |
| 手动拒绝 | 悬停、按下、拒绝收起、拒绝结果、重播 |
| 手动批准 | 悬停、按下、批准等待、批准收起、批准结果 |
| 快捷键 | Esc 拒绝、Ctrl + Enter 批准 |

### 时间点

- 邮件示例在 2,800 ms 模拟按下，3,000 ms 进入等待，700 ms 后批准。自动结果停留 3,200 ms。接手后改为手动重播。自动点击只存在于邮件示例，真实 ApprovalCard 不会自行批准。
- 按钮颜色和按压缩放过渡为 160 ms，按下缩到 0.97。复选框背景、阴影与勾选透明度为 160 ms，缩放为 260 ms。等待图标的旋转周期为 800 ms。
- 待决内容退场 280 ms，上移 6 px、缩放至 0.985、模糊至 2 px。收起高度过渡 520 ms，560 ms 后解除显式高度。结果行延迟 120 ms 后入场 420 ms，圆标延迟 140 ms 后放大 460 ms，勾或叉延迟 300 ms 后描绘 420 ms。重播进场延迟 80 ms。主要缓动为 `cubic-bezier(.22,1,.36,1)`。
- 400 px 及以下按钮换行、隐藏快捷键。340 px 及以下精简风险和结果时间。减少动效模式取消长距离动画，等待图标周期变为 1,600 ms。

### 复测方式

同一脚本控制两侧时钟。通过 Web Animations API 暂停并定位每一步的相对时间，按约 60 Hz 采样并补取动画终点。关闭 GPU、线程动画和局部栅格化。对比 PNG 原通道，差 1 计入，不遮罩、不模糊差异区域。对比节点顺序、相对坐标、宽高、标签、父子关系、输入值、焦点、可见文字、29 项样式和对应伪元素。另核对 SVG 标签与属性（不含 class、style、aria-hidden），动效名称与目标类名前缀统一后比较时长、延迟、缓动和关键帧。此结论不涉及每个属性的字符串相等、无时钟控制的实际帧率或其他浏览器。

首轮 1,437 对中 1,434 对像素完全相同。桌面浅色手动批准的 416.67、566.67 ms 和深色自动批准的 383.33 ms 共差 7 个像素位置，最大通道差为 2，集中在勾线边缘。对应 DOM 字段、SVG 路径和动画记录相同。为消除脚本中循环小数和 CSV 中两位小数的不一致，批准收起两类场景在三个环境中都改用精确到 0.01 ms 的时间点独立重采，两侧同步重采完整 270 对。重采也改变了操作前序，无法把首轮差异单独归因于时钟精度。

证据包保留初测统计 `initial.csv`、差异坐标 `initial-deltas.log` 和被替换的整组原图 `before/`。最终两侧原图分别在 `Ref/` 和 `Loc/`。安装 Python 的 Pillow、NumPy 后可执行 `python proof.py` 校验图像与节点数据，`python measure.py` 重算逐帧结果。`qa.py` 与 `marks.py` 分别记录综合与独立操作脚本。

## Mauvi 专属场景

1. **命令审批**。检查影响、联网范围、来源与技术细节，可复制查询命令。勾选「本会话允许同类」后编辑命令，授权勾选应清除。提交仅带本次范围和所有编辑字段。还原不自动恢复旧授权。
2. **外部消息**。同时修改接收方和正文，检查不可撤回提示。示例不提供会话授权。字段内容由宿主传入，应先脱敏。
3. **过期重检与重检拒绝**。过期后阻止批准和拒绝，包括快捷键。重检通过后使用新的请求 ID，清除草稿，需再次确认。策略拒绝时显示原因。
4. **倒计时**。悬停和焦点暂停相对倒计时，最后十秒变色。到期后重检。绝对期限不随焦点暂停。
5. **提交失败与执行器离线**。首次失败保留修改，再试成功。执行器离线时回执提示重新排队。等待时拦截重复、冲突操作，新请求隔离旧回执。

## 安装与调用

```sh
npx shadcn@latest add ./public/r/approval-card.json
```

```tsx
<ApprovalCard
  requestId={request.id}
  title="运行构建命令"
  risk="medium"
  locale="zh"
  editableFields={[{ key: "command", label: "命令", value: request.command, multiline: true }]}
  allowSessionGrant={request.canGrantSession}
  expiresAt={request.expiresAt}
  onDecision={decision => submit(request.id, decision)}
  onRecheck={() => refreshRequest(request.id)}
/>
```

- 默认采用卡内动作区，`actions="tray"` 可放到底托。祖先设置 `data-agent-tones="reference"` 使用参考配色，深色设为 `data-theme="dark"`。默认配色采用 Mauvi 语义色。
- `onDecision` 优先于旧的 `onDecide(boolean)`。批准返回 `decision: "approve"` 和 `scope`，默认 once。会话或长期范围需要显式开启。修改字段始终返回 once 和 editedArgs，拒绝只带 deny 和 user / timeout 原因。宿主仍应验证有效期、权限、编辑后参数和幂等性。
- 回调抛错或返回 false 保持待决。服务端返回 `{status:"expired"}` 或报告 `approval_expired` 时切换到重检。重检后宿主提供新的 requestId 和参数，或返回 `{status:"denied",reason}`。没有重检能力时过期卡不会放行。
- `timeoutSec` 兼容旧布尔回调的超时提醒，新版审批开启该倒计时到期后需重检。可选 `expiresIn` 用于自动拒绝，提供重检回调时优先重检。`expiresAt` 接受 ISO 日期或毫秒时间戳，作为不可暂停的绝对期限。仅宿主支持撤销时传 `onUndo`。

## 回归范围

- 组件库构建、演示站生产构建、类型检查、55 个安装项一致性检查和 7 项 Node 测试通过。Vite 对演示站主包仍有超过 500 kB 的体积提示，审批卡与场景均按需加载。
- Playwright 首轮 14 项中有 2 项测试脚本失败。特殊字段名 `__proto__` 在测试框架的对象传输过程中丢失，改用页面内的 JSON 序列化验证完整载荷。多行命令字段按可访问名称定位，避免将已有内容算入标签。修正后 13 项定向复测通过，包含 8 项新增审批用例、2 项旧审批工作流、2 项全目录服务端渲染接管和 1 项目录操作。首轮已通过的演示文档双主题自动无障碍检查未重复运行。本轮未跑全仓所有 Playwright 用例。
- 演示站以中英文、浅深色、1440 / 834 / 390 / 320 像素视口检查触控、减少动效及横向溢出，共保存 80 张扩展场景截图。窄屏另检查过期、重检、技术信息、离线回执及外部消息编辑。以上场景不计入与 Affect UI 的逐帧结论。
- 在独立 React 19 项目使用 shadcn CLI 安装本地 JSON，校验组件源码并执行 TypeScript、Vite 和浏览器测试。旧版单参数批准及编辑后仅本次批准均通过。HTML 对照页通过本地 HTTP 验证中英文、深色、390 像素、逐帧跳转、手动审批及过期重检。当前环境禁止通过 file 协议直接导航，未在该协议下实测。
