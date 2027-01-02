# E2 · RetryTaskForm 验收

组件 [RetryTaskForm](src/components/RetryTaskForm.tsx) 在任务行下展开，详情页 [演示](src/RetryDemo.tsx) 提供六个业务场景和三个独立控件。构建后打开 `?lang=zh#components/retry-task-form`。演示只在浏览器中预览请求。本地安装清单见 [retry-task-form.json](public/r/retry-task-form.json)。

## 对照范围

[Affect UI 的 Run Controls](https://www.affectui.com/components/run-controls) 展示运行中的停止和排队。公开演示未找到完整的行内重试表单。因此逐帧指标只覆盖以下三个独立控件。失败行、表单开合、版本确认和回执按 Mauvi 的业务场景验收。

| 线上演示 | MIT 源码 | 取样内容 |
| --- | --- | --- |
| [Select](https://www.affectui.com/components/select) | [select-clean](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/components/select-clean.tsx) | Default model，悬停、打开、高亮滑移、End 跳过禁用项、选中、再次打开、Esc 与点按外部 |
| [Text Area](https://www.affectui.com/components/text-area) | [text-area-clean](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/components/text-area-clean.tsx) | Company context，悬停、聚焦、展开按钮、展开、收起、输入、失焦 |
| [Button](https://www.affectui.com/components/button) | [button-clean](https://github.com/flohoeller/affectui/blob/35a2183a04776dbfc35b94c15ebf098a3dbdad8d/components/button-clean.tsx) | Cancel、Upload、Send 三种按钮入场、逐个悬停、按下和移出释放 |

复用 D7 的 Select。Text Area 按演示展开到 12 行，高度过渡 300 ms，图标切换 280 ms。按钮标签入场 480 ms，图标 520 ms，曲线为 `cubic-bezier(.25,1,.5,1)`。选择器弹层入场 200 ms，箭头 240 ms，高亮滑移 180 ms。表单开合单独沿用文本框高度过渡的 300 ms 和 `cubic-bezier(.22,1,.36,1)`，开启减少动态效果时取消开合过渡。

## 取样与结果

- Chromium 156.0.8078.79，Inter，DPR 1，英文样例。浅色与深色桌面 1440 × 900，浅色窄屏 390 × 844。窄屏模拟视口宽度，使用鼠标和键盘输入。
- 使用原站运行中的控件和本地生产模式组件，统一预览容器、定位、背景和样例数据，选择参考色阶。隐藏插入光标并关闭测试容器内的拼写检查，避免浏览器把示例中的英文缩写标红。对照不含站点导航、页面外壳及默认增强对比度色阶。
- 触发各状态后暂停动画，按 60 Hz 设置浏览器动画时间，并包含起点及终点。比较节点层级、文字、位置、计算样式、伪元素、SVG 路径和笔画、动画时间及关键帧。像素按原始截图 RGBA 逐通道比较，任一通道相差 1 即计入。[逐帧记录](RETRY-TASK-FORM-FRAMES.csv)。
- Select 390 对、Text Area 309 对、Button 279 对。共 69 组场景、978 对帧，164,490,750 个像素位置。记录的字段、SVG、关键帧与像素差异为 0。
- 按钮缩放后，Chromium 在多次运行中会保留不同的图标边缘。在一次未强制重绘的采集中，整套样本有 121 对帧出现色差，最大单通道差 15。复测在每帧固定时间后对两侧按钮 SVG 同步重建布局，再读取样式、截图。未修改路径、笔画或截图。证据包保留原轮统计。零差异仅适用于上述取样和重绘条件。

## 业务状态

依据 Mauvi 的 [RetryTaskForm](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/RetryTaskForm.tsx)、[EvidenceFeedback](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/components/EvidenceFeedback.tsx) 与 [提交快照](https://github.com/JZDKG/Mauvi/blob/922c22eb0df35747c3d6016e608464b765320bdc/web/src/evidence-feedback.ts)。未更改 Mauvi Agent。

1. 计划项和独立任务分别携带计划项 ID 或分派 ID。执行器与反馈一起传给 `onSubmit(request, signal)`。空白选填意见省略。执行器不可用时显示原因，缺失时保留名称并阻止提交，等待宿主刷新或用户选择有效项。
2. 打开后聚焦反馈栏，Ctrl / ⌘ + Enter 提交。中文输入法组合期间忽略快捷键。Esc 先关闭选择器，再关闭表单并还焦。收起保留当前任务草稿，`onDraftChange` 可供宿主保存原文。
3. 证据反馈去除首尾空白后校验 1 至 2,000 个 UTF-16 代码单元。粘贴超限不截断。只有继续使用原执行器才沿用原模型。服务端返回 409 时禁止重发，刷新后必须手动核对并切换到最新证据。
4. 未收到回执时保留原请求与 requestId，允许原样重发。修改执行器或实质反馈后失效。提交中锁定，切换路由或卸载时中止旧请求并忽略迟到结果。宿主负责判断任务可否重试、处理 AbortSignal、核对响应和服务端幂等。相同路由的新一轮任务可使用新的 React key 重新挂载。
5. [交互测试](tests/retry-task-form.spec.ts) 覆盖草稿恢复、键盘、不可用选项、冲突、重发和并发保护。生产演示另测 1440、390、320 px 和独立 shadcn 安装后的实际提交。
