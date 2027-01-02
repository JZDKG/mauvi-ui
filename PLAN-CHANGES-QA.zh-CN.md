# D6 · PlanChanges 计划变更与交接

[在线演示](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/plan-changes) · [安装清单](https://jzdkg.github.io/mauvi-ui/r/plan-changes.json) · [组件](src/components/PlanChanges.tsx) · [时间轴](src/components/plan-actual.tsx) · [示例](src/ChangesDemo.tsx) · [行为测试](tests/plan-changes.spec.ts) · [逐帧结果](PLAN-CHANGES-FRAMES.csv)

## 验收路径

1. 打开「计划与实际」。悬停或用 Tab 在步骤间移动，检查直接依赖、费用和焦点轮廓。暂停会冻结演示进度，运行中标记仍保留动效。
2. 观察工期从提前变为延迟。点击「查看结果」，计划工期 2 分 55 秒，实际用时 3 分 32 秒。实际费用为 1.30 美元，预算为 1.03 美元。开启系统减少动态效果后，示例固定在用时 2 分钟的状态。
3. 切换到「变更与交接」。比较新旧验证命令。确认改派，交接动作更新为已完成，变更仍待确认。确认变更，再排入下版，查看历史并取消变更。重置后单独取消交接。
4. 页面使用本地演示数据，不会触发派发。Mauvi Agent 仓库只用于核对业务规则。

## 对照范围

[Affect UI 文档](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/plan-vs-actual.md) 将 Plan vs Actual 标为 Pro。实现依据公开接口和[演示页](https://www.affectui.com/components/plan-vs-actual)实际渲染的 DOM、SVG、计算样式和动画参数。没有获取 Pro 源文件。

用 Chromium、Inter、DPR 1 和英文演示数据，在相同背景、字体、容器与栅格化条件下对比。桌面图宽 756px，浅色与深色各 374 对，390px 浅色视口图宽 358px，374 对。三组共 1,122 对、305,146,600 个像素位置。每通道容差为 0。所有采样截图和所记录的字段相同，动画时序及关键帧比较通过。参考色需在祖先元素设置 `data-agent-tones="reference"`，库默认配色提高了次要文字对比度。

- 每组分 14 段，涵盖入场、并行运行、悬停与移出、聚焦、Tab、失焦、超时、预计延迟、扩展与收缩、费用超支、完成与查看费用。按 60 Hz 采样各段并补齐终点。
- 用受控时钟对齐业务时刻，依次观察 0、30、64、90、120、142、160 秒及完成态。各段内冻结业务推进，逐帧设置动画时间，比较文字、节点层级与位置、状态属性、伪元素、阴影、颜色、SVG 几何和动画参数。比较时统一自定义时间轴变量的名称。图表外壳与刻度采用相同合成条件。
- 数字扫光和旋转为 900 ms，运行条扫光 1500 ms，边缘辉光单向 1100 ms。依赖线 260 ms，坐标轴范围过渡 700 ms，缓动为 `cubic-bezier(.32,.72,.24,1)`。预计位置按时间间隔平滑追赶，运行边缘跟随传入的时间。
- 结果限于上述样本。中文、其他视口、浏览器、实时帧调度和业务扩展不在像素一致性统计中。小于等于 350px 的容器会减少刻度标签并裁掉不可见的结束标签，避免整页横向溢出。

## 宿主边界

[PlanChangesSection](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/plan/PlanChangesSection.tsx#L218) 是变更与交接模式的业务依据。

- `mode="actual"` 按依赖顺序接收步骤，传入的计划时长、起止时刻和当前时间均以毫秒计。费用为单步已发生金额。缺少结束时间表示进行中，未开始的步骤不传起止时刻。
- 审阅模式接收 `plan` 快照。变更可对照任务要求、执行器、模型、审阅者、前置、范围、交付物、验收标准、命令和浏览器验收项。补充保留原依赖，独立任务可替换依赖。已处理项优先采用历史快照。长内容可展开。所有命令均为文本。
- 变更请求包含 `expectedUpdatedAt`。已确认且尚无工单的项可以延期或取消，已延期的项只能取消。交接请求单独传递计划、任务与交接标识。展示审阅线索、发现和各项执行回执。
- 未提供 `onAction` 时只读。提交期间锁定其他决策，失败后可重试。版本变化或卸载会中止旧请求信号并忽略过期结果。宿主负责权限与版本校验、实际执行、持久化及刷新快照。
