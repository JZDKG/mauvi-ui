# A3 · Context Compaction 验收记录

[参考演示](https://www.affectui.com/components/context-compaction) · [组件](./src/components/ContextCompaction.tsx) · [演示](./src/CompactionDemo.tsx) · [逐帧明细](./CONTEXT-COMPACTION-FRAMES.csv)

**52 个状态，945 组帧，934 组像素完全一致。** 在 157,664,904 个像素位置中共发现 306 个差异位置。144,739 对节点按采集的几何和样式字段比较均一致，文字、SVG 和逐状态动效参数比较通过。桌面浅色和深色共 674 组均无像素差异。

**仍有 11 组窄屏差异。** `mobilefinal` 及 `mobilesummary` 的 0 至 150 ms 共 11 组，前 9 组各差 30 个像素，后 2 组各差 18 个像素，最大通道差 224。首个差异出现在续写完成的静态采样。差异在截图 x=23–34、y=239–242，用户图标 3×3 点阵的中排在本地向下偏 1 个物理像素。两侧方格的 DOM 顶部相对面板均为 234.5 px，格高 3 px，间距 1.5 px。直接进入摘要和先悬停用户行再移出的结果不同。后一路径在额外 40 组复核中均为零差异，记录在证据包 C1、C2 目录，不替换前一路径。尚未确认导致半像素取整变化的具体绘制条件。后续应跟踪列表滚动结束时的合成层变化，避免固定偏移破坏已对齐的路径。

| 英文参考配色 | 状态数 | 帧对 | 主要交互 |
| --- | ---: | ---: | --- |
| 浅色 1440 × 900 | 20 | 337 | 初始、工具悬停与固定、Esc、行和色条联动、键盘、手动与自动压缩、摘要 |
| 深色 1440 × 900 | 20 | 337 | 同上，包含暗底阴影、徽标脉冲和扫光 |
| 浅色 390 × 844 | 12 | 271 | 初始、工具、固定、Esc、新消息、文件、阈值、处理中、收拢、完成、追加、摘要 |

## 数据与采样

- 2027-01-01（环境 UTC）。直接在 Affect UI 公开预览重置后操作。对照独立挂载的生产组件，使用英文、Inter 可变字体、100% 缩放、DPR 1、Linux Chromium 156.0.8078.79。字体文件 `public/fonts/inter-latin-wght-normal.woff2` 的 SHA-256 为 `3100e775e8616cd2611beecfa23a4263d7037586789b43f035236a2e6fbd4c62`。
- 初始用量 13,000，容量 200,000，预警线 160,000。900 ms 后追加首项，此后间隔 620 ms。达到 160,700 后压缩 11 项，119,200 变为 3,576。保留开头两项和最近两项，确认后总量 45,076，续写后 58,276。手动触发另在 6 项时采集。
- 条目进入 320 ms，色条增长 700 ms，悬停联动 200 ms，详情浮层 160 ms。入场缓动为 `cubic-bezier(.32,.72,.24,1)`。切换到处理中时徽标重新淡入 240 ms，点阵脉冲 1,200 ms，沿对角线每级延迟 120 ms，扫光周期 1,300 ms。演示等待 1,700 ms 后合并，收拢按观察值拟合为 950 ms 三次减速，进度条保留小数，文字显示取整。
- Playwright 固定演示时钟。CSS 动画和过渡通过 Web Animations API 定位到约 60 Hz 的时间点和端点，循环动画统一加 500 ms 相位。收拢按模拟时钟的实际回调采集，首帧后 12 ms 开始，每 16 ms 一次，补取 960 ms 稳定态。静态节点单独截图。手动触发取按钮操作后 32 ms 的动效序列。未测真实刷新率、自由运行时掉帧或滚动途中的每个位置。
- 比较卡片、周围 5 px 和悬浮层延伸区域，工具详情向下扩大 39 px，摘要扩大 56 px。关闭 GPU、线程动画和局部栅格化，两侧演示宿主使用独立绘制层。保留原图，不使用像素阈值、平滑或遮罩。比较透明度、字体、边框、颜色、阴影、伪元素、相对几何、焦点、滚动位置与父节点序号。单独比较文字和 SVG 属性。动效按状态比较 timing 与 keyframes，统一类名前缀后按内容排序。类名、随机 ID 和外部页面不参与比较。
- 证据包中 A 为参考，B 为本地。每对有 PNG 和节点快照 `.data`，各状态有 `.an`。安装 Python 的 Pillow 和 NumPy 后，运行 `python verify.py` 校验哈希，`python metrics.py` 重新生成逐帧统计。CSV 中 ms 是组内采样时间，静态检查点记作 0。未把中文、窄屏深色、其他浏览器、完整站点或业务扩展计入共同帧。

## 在 Mauvi UI 中使用

```tsx
<ContextCompaction
  segments={entries}
  limit={200000}
  threshold={160000}
  compactingIds={targetIds}
  status={phase}
  onCompact={requestCompaction}
  locale="zh"
/>

<ContextCompaction
  event={{ id: "compact-1", trigger: "auto", beforeTokens: 160700,
    afterTokens: 45076, summary: "已将舍入移至购物车总额，48 项测试通过。" }}
  locale="zh"
/>
```

- 实时面板支持已有 `ContextUsage` 的分项数组。可选 `kind`、`icon`、`apps`、`entries` 提供类型、图标、工具详情与摘要来源。每项使用稳定且唯一的 ID。宿主决定何时自动压缩，阈值仅控制预警。省略 `onCompact` 时隐藏操作。成功后由宿主更新分项，摘要使用新 ID 并在 `entries` 中保留被替代的原项。
- `onCompact` 收到当前分项，可返回 Promise。等待期间阻止重复提交。未传 `status` 时返回 false 或抛错会显示重试。传入时由宿主控制 idle、pending、failed、noop。失败与无需压缩均保留原用量。
- `event` 优先展示只读历史。手动和自动各自记录前后用量，支持 `renderSummary` 自定义内容。空摘要无展开入口。分隔线和数字沿用面板边框与字体，箭头和正文同步过渡 320 ms。按 Esc 收起并恢复焦点。历史开合不发起压缩。
- 运行 `npm run dev`，打开 `/?lang=zh#components/context-compaction`。详情页的场景菜单可切换实时、失败重试、压缩历史和无需压缩。所有数据均为本地模拟，没有接入 Mauvi Agent。

## 独立验证

- 生产演示在 1440、834、390、320 px 下覆盖中英文、浅深色和减少动态效果。触摸切换连续两条记录，独立收起，检查无横向溢出。320 px 单独验证处理中禁用、失败保留 160,700、重试成功 45,076、无需压缩仍为 160,700。历史开合另取 0、160、320 ms 正反向各三帧，保存在证据包 extras 目录。
- `npm run registry` 和 `node scripts/build-registry.mjs --check` 验证 55 个条目。使用 shadcn CLI 从本地 JSON 安装，与 ContextUsage 共同通过 TypeScript、Vite 构建和浏览器挂载，实际操作失败重试和历史展开。
- 全量 `npm test` 通过 7 项 Node 测试和 120 项 Playwright 测试。收拢精度修正后重新构建应用和库，复跑 7 项 Node、5 项压缩专项与 2 项全组件 SSR 水合测试，均通过。
