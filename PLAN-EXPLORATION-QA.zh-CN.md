# D1 · PlanExploration 规划探索与计时

在本地组件库打开 [规划探索](./src/ExplorationDemo.tsx) 对应的 `?lang=en#components/plan-exploration`。选择 English 和参考配色可查看原例，切换到中文后可逐个选择 Mauvi 场景。该组件独立运行，未改动 Mauvi Agent，也不连接真实模型或文件系统。

## 参照范围

[公开仓库中的 Thinking State Clean 文档](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/thinking-state-clean.md) 给出了 API、键盘行为和响应式设计。它是 Pro 项，仓库未公开组件实现。本次根据文档与[公开演示](https://www.affectui.com/components/thinking-state)的可见 DOM、SVG、计算样式和动效重写。候选 [Deep Research Progress](https://www.affectui.com/components/deep-research-progress) 采用双栏研究报告布局。Mauvi 的规划记录在消息列内折叠，且有独立计时，因而采用单列 Thinking State 作为主参照。

## 怎样复查

- 英文示例中，展开其余三个来源，再收起。鼠标悬停来源或按 Tab 移入链接可看网址。标题可用 Enter 和空格折叠、展开。
- 中文示例中，选择「等待回答」，计时停在 31 秒。点击「回答 JSON 并继续」，计时从 31 秒恢复。展开文件与依据，完成规划后再次展开，检查两项任务、回答和跳过记录。
- 选择「失败」，错误和重试始终可见。重试使用本地模拟，切换场景后不会被上一次重试结果覆盖。
- 真实接入时可传 `exploration` 与同 ID 的 `run`，也可单用 `PlanRunStatusBar`。宿主维护状态、`updatedAt`、累计暂停时间 `progress.pausedMs` 以及重试回调。等待期间以进入等待时的时间戳计算用时。排队和运行按秒更新，非检查阶段连续 15 秒没有活动时提示等待模型。完成记录优先用 `elapsedMs`。
- 上翻或打开证据时保留阅读位置，回到距底部 8px 内恢复跟随。运行切换会重置局部状态。问答回执按运行和可用的会话 ID 过滤。
- 业务字段参考 [PlanExplorationDisclosure](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/PlanExploration.tsx) 与 [PlanRunStatusBar](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/PlanRunStatusBar.tsx)。

## 关键时间点

| 过程 | 实测时序 |
| --- | --- |
| 搜索、阅读、比较、日程、起草、完成 | 0、2100、3400、4700、6000、7300 ms |
| 完成后未操作 | 11300 ms 自动重新开始。点击交互后保留当前记录 |
| 九点标记、扫光、步骤脉冲 | 周期分别为 1200、1600、1000 ms，九点标记沿对角线错开 120 ms |
| 来源 | 420 ms 入场，首组从 120 ms 起逐个间隔 160 ms，其余间隔 70 ms |
| 提示 | 延迟 250 ms，透明度 140 ms，位移 200 ms |
| 记录折叠 | 高度 360 ms，透明度与箭头旋转 260 ms |
| 完成 | 勾选圆形弹出 460 ms，勾线延迟 180 ms 后绘制 360 ms |

## 逐帧核验

[帧表](./PLAN-EXPLORATION-FRAMES.csv) 记录三种条件各 20 段状态。桌面浅色、深色使用 1440px 视口与 440px 组件，窄屏浅色使用 390px 视口与 326px 组件。均为 Chromium、DPR 1、Inter、英文数据和参考配色。组件独立安装时默认使用 Mauvi 的高对比度文字，在父元素加 `data-agent-tones="reference"` 并加载 Inter 可切换至对照设置。

测试保留两边各自的组件与事件处理，统一容器位置、背景、字体和图层合成条件。在挂载前暂停 CSS 动画，通过虚拟时钟到达各个交互状态。每段都从当前新动画的起点按 60 Hz 推进，保留末帧。之前已完成的有限动效停在末尾，循环动效按本段时间同步。帧表中的 ms 是段内时间，Hold 为交互后保持，Replay 为链接失焦。另用连续时间线核对无人操作时的重播。

对比包含文字、节点层级与位置、焦点、部分 ARIA 和数据属性、字体、颜色、阴影、伪元素、SVG 属性以及动画时序与关键帧。对比截图不设色差容限。类名、自动生成的内部标识、组件外页面布局不参与比较。中文、Mauvi 业务场景、其他浏览器和实际设备的连续刷新效果均不在英文逐帧结论内。

本轮共比较 1,620 对截图、288,213,528 个像素位置，差异像素数和最大通道差均为 0。采集的节点字段、文字、SVG 和动效参数全部匹配。最初的计时标签由两个文本节点拼成，宽度比参考多 1/64px，改为单个字符串后消除。对照环境统一在挂载前暂停，消除了扫光初始进度偏移，双方对 SVG 使用相同的 will-change 合成设置以复查边缘颜色。

折叠时 Mauvi UI 额外使用 `aria-hidden`，避免读屏继续访问折叠列表。这个属性不在上述字段比较中。参考色仅用于复核，特别是计时文字比默认配色浅。业务演示使用较高的列表上限，便于在 320px 屏幕上同时读到回答和写入任务。

## 安装与回归

从仓库根目录运行以下命令可以在本地检查安装清单。独立项目使用 shadcn CLI 安装本地 JSON 时会一并写入 `shared.ts` 和 `ReasoningSummary.tsx`。

```sh
node scripts/build-registry.mjs --check
npm run build
npm run build:lib
node --test tests/*.test.mjs
npx playwright test tests/exploration.spec.ts tests/hydration.spec.ts
```

离线验收页的 1,620 帧在浏览器端解码后逐一按 RGBA 校验，均与原始截图一致。补充复测将两边都切换为每段仅取起点、中点和终点，去掉重合的时间点后共 174 对，像素和记录字段均相同。两轮采样分别比较。混用不同采样步长会在部分文字和图标边缘观察到不同的光栅化结果。
