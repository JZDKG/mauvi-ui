# E6 · EvidenceFeedback 证据反馈

[在线演示](https://jzdkg.github.io/mauvi-ui/?lang=zh#components/evidence-feedback) · [安装文件](https://jzdkg.github.io/mauvi-ui/r/evidence-feedback.json) · [组件](src/components/EvidenceFeedback.tsx) · [示例](src/EvidenceDemo.tsx) · [测试](tests/evidence-feedback.spec.ts) · [采样数据](EVIDENCE-FRAMES.csv)

## 范围

[Affect UI 仓库的 Review Center Clean 说明](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/skills/affectui/references/items/review-center-clean.md) 将它标为 Pro。根据公开说明和[演示站](https://www.affectui.com/components/review-center)的 DOM、样式、SVG 和交互独立实现单项代码审阅。审阅队列、进度、撤销和其他提案类型不在 E6 内。代码提案的 Edit 保持禁用。

返工依据 [Mauvi 的 EvidenceFeedback](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/EvidenceFeedback.tsx) 和[人工批注契约](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/src/shared/contracts/review-findings.ts)。只在组件库以模拟数据演示，不连接 Mauvi Agent。宿主负责授权、提供已核实的证据、去重和最终确认。

## 图像对照

在 Chromium 156.0.8078.79 中，以 DPR 1、英文、同一 Inter 字体和背景重放两侧 DOM。参考端使用公开演示的样式和相应节点，Mauvi 端使用 Review Center 场景与参考色阶。桌面端参考容器宽 756 px，审阅栏宽 488 px，窄屏宽 334 px。分别在浅色和深色下，把对应区域放到相同屏幕坐标，按 60 Hz 暂停动画并补采终点。独立对齐浮层锚点和内容区，保留阴影。逐帧逐通道比较 RGB，阈值为零。CSV 同时记录原始 RGB 的 SHA-256、SVG 路径及动画参数是否一致。

| 采样区域 | 动画 | 帧对数 |
| --- | --- | ---: |
| 默认操作栏 | 220 ms，向上 6 px | 60 |
| 退回原因 | 220 ms，向上 6 px | 60 |
| 第一处风险提示 | 200 ms，向上 4 px，缩放从 0.96 到 1 | 52 |
| 三个文件的代码差异区 | 延迟 120 ms，420 ms，向上 8 px | 136 |

四组均从透明渐显，缓动为 `cubic-bezier(.32,.72,.24,1)`。共 308 对采样帧，均无像素差异。对照范围不含整页布局、宿主滚动、自动定位、默认无障碍配色及下列业务扩展。

## 交互验收

1. 在 Review Center 场景聚焦标记，按 F 切换风险提示，Esc 收起。聚焦操作栏后按 R，Esc 返回退回按钮，数字 1–4 选择原因。A 和 S 分别批准和跳过。
2. 选择文件旁的加号或变更后的行号，填写批注。也可从「提修改」写整体意见。支持切换文件、命令或浏览器用例证据。改选执行器后不沿用原模型。最多 50 条，格式化后的总意见最多 2000 字符。
3. 选中已输入的文字，模拟证据更新。原意见保持可见，重新核对后才能提交。原位置已不存在时须先重新选文件或行。已删除的行不作为新位置。
4. 模拟 409、失败重试、无可用证据。409 后通过 onRefresh 请求快照，宿主应发布新对象。重试同一内容沿用 requestId。回执未确认时不宣称已提交。提交期间切换版本会取消旧请求并保留当前工单草稿。切换工单会隔离草稿。确认后查看返工对照。
