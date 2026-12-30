---
name: mauvi-ui
description: Use Mauvi UI React components for AI agent interfaces — tool calls, approvals, questions, activity logs, traces, plans, queues, diffs, memory, schedules. Use when building or improving an agent/chat/copilot UI in React and you need a ready component instead of hand-rolling agent-specific states (running/awaiting approval/failed/merged).
---

# Mauvi UI

Open-source (MIT) React 19 + TypeScript components for AI agent interfaces.
One file per component, self-contained styles, no Tailwind required.
Live demo: https://jzdkg.github.io/mauvi-ui/?lang=en
Machine-readable index: https://jzdkg.github.io/mauvi-ui/llms.txt

## Install a component

Not on npm yet. Prefer the shadcn registry — it writes the component plus
its shared files into `components/mauvi-ui/` and installs `motion` when needed:

```bash
npx shadcn@latest add https://jzdkg.github.io/mauvi-ui/r/<name>.json
# e.g. approval-card, agent-activity-log, trace-waterfall, question-wizard
```

Component names in the registry are kebab-case. Full catalog:
https://jzdkg.github.io/mauvi-ui/r/registry.json

Fallback: copy `src/components/<Name>.tsx` from
https://github.com/JZDKG/mauvi-ui together with `shared.ts` and `icons.tsx`
(the component imports them as `./shared` / `./icons`, keep them side by side).

## Which component for which problem

- Agent is working, show progress: `AgentActivityLog` (rail + sub-agent lanes),
  `ThinkingLoader` (compact pill), `StreamingText`, `AgentPlan`, `AgentTree`
- A tool ran: `ToolCallCard` (args/result expandable), `TerminalView`, `CodeBlock`
- Human must decide: `ApprovalCard` (approve/deny/undo), `DecisionInbox` (queue),
  `QuestionWizard` (agent asks multi-question), `AutonomyDial` (permission tiers)
- Multi-agent orchestration: `AgentBoard` (kanban), `AgentQueue`, `AgentHandoff`,
  `PlanWorkbench` (dependencies/conflicts/verify/merge), `AgentMetroMap` (lines/stations)
- Debugging a run: `TraceWaterfall` (where time/cost went), `VerificationReport`
  (acceptance checks), `AgentCheckpoints` (rollback), `DiffView`, `DiffAnnotation`
- Chat surface: `ChatComposer` (model/voice/MCP/context ring), `AIAnswer`,
  `MessageActions`, `CitationSources`, `WebSearchTrail`, `AttachmentTray`
- State & config: `ContextUsage` (tokens + quota/reset), `CostCard`, `UsageChart`,
  `ModelPicker`, `EffortSlider`, `SettingsPanel`, `McpServerCard`, `ExecutorCard`
- Long-lived agent: `AgentMemory`, `ScheduleCard`, `BriefingDigest` (attention inbox),
  `SessionSidebar`, `NotificationStack`, `AgentInbox`, `AgentHealthCard`
- Generated output: `ArtifactPreview`, `BrowserPreview`, `SandboxCard`, `PromptEditor`,
  `VoiceWaveform`, `FileTree`, `CommandMenu`, `SegmentedControl`, `EmptyState`

## Conventions to respect

- **Labels / i18n**: every component takes an optional `labels` prop; defaults are
  English. Pass a full labels object for another language — types are exported
  as `<Name>Labels`. Never edit default strings inside the component file.
- **Motion dependency**: components with richer animation import `motion/react`
  and say so in a `// @dependency motion` header comment. The registry installs
  it automatically; manual copies need `npm install motion`. Pure-CSS components
  need nothing beyond React.
- **Dark mode**: add `data-theme="dark"` on any ancestor; components read CSS
  variables, do not hard-code colors around them.
- **Reduced motion** is handled inside components; don't wrap them in extra
  entrance animations.
- **Controlled state**: components are controlled/presentational — wire
  `onApprove`/`onDecide`/`onSubmit` etc. to your agent runtime; demo data in
  the showcase is not part of the component.
- Keep `shared.ts`/`icons.tsx` next to copied components; imports are relative.
