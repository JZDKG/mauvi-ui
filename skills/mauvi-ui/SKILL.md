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

The whole library is on npm (`npm install mauvi-ui`). To add a single component,
prefer the shadcn registry — it writes the component plus
its shared files into `components/mauvi-ui/` and installs `motion` when needed:

```bash
npx shadcn@latest add https://jzdkg.github.io/mauvi-ui/r/<name>.json
# e.g. approval-card, agent-activity-log, trace-waterfall, question-wizard
```

Component names in the registry are kebab-case. Full catalog:
https://jzdkg.github.io/mauvi-ui/r/registry.json

Fallback: copy `src/components/<Name>.tsx` from
https://github.com/JZDKG/mauvi-ui along with the files listed in its registry entry.
Keep local imports alongside the component, such as `shared.ts`, `icons.tsx`
and `popover.ts`.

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
- Chat surface: `ChatComposer` (model, permissions, plan mode, apps, folders, voice), `AIAnswer`,
  `MessageActions`, `CitationSources`, `WebSearchTrail`, `AttachmentTray`
- State & config: `ContextUsage` (tokens + quota/reset), `CostCard`, `UsageChart`,
  `ModelPicker`, `EffortSlider`, `SettingsPanel`, `McpServerCard`, `ExecutorCard`
- Long-lived agent: `AgentMemory`, `ScheduleCard`, `BriefingDigest` (attention inbox),
  `SessionSidebar`, `NotificationStack`, `AgentInbox`, `AgentHealthCard`
- Generated output: `ArtifactPreview`, `BrowserPreview`, `SandboxCard`, `PromptEditor`,
  `VoiceWaveform`, `FileTree`, `CommandMenu`, `SegmentedControl`, `EmptyState`

## Interactive agent views

- Use `ContextCompaction` for entry-level context usage and manual compaction. Supply confirmed segments from the host. For read-only history pass one event per stable ID. Keep `ContextUsage` for the compact quota bar.
- Use `ReasoningSummary` for displayable summaries. Keep a stable message key while streaming. Pass steps with model IDs for a time breakdown, or text with optional evidence for a single disclosure.
- Use `AgentSteering` for instructions during a run. Bind `targetId` to the execution and assignment, check uncertain delivery via `onRecover`, and pass `onInterrupt` only when supported.
- Pass `jobs` and `workers` to AgentQueue for the live queue. Use `tasks` for drag reordering.
- Pass a nested `root` to TraceWaterfall for the timeline and a `root` with a `task` to AgentTree for the card view.
- AgentMetroMap accepts top-level `stations` and `lines` for the network view. Omit `stations` for the linear view.
- Use ChatComposer’s `onSubmitPrompt` for the full prompt context or `onSend` for text and model ID. Supplying both fires both callbacks. Set `variant="classic"` for the MCP toolbar.
- Use `locale="zh"` or `locale="en"` in these views. Supply real data and handle permissions, uploads, transcription and approval decisions in the host.

## Conventions to respect

- **Labels / i18n**: For components that accept `labels`, pass a translated
  `<Name>Labels` object to override their English defaults. Never edit default strings inside the component file.
- **Motion dependency**: components with richer animation import `motion/react`
  and say so in a `// @dependency motion` header comment. The registry installs
  it automatically; manual copies need `npm install motion`. Pure-CSS components
  need nothing beyond React.
- **Dark mode**: add `data-theme="dark"` or a `dark` class on any ancestor.
- **Styling**: components read the `--mui-*` variables in `shared.ts` (text
  levels, surfaces, tones, weights, easings). Override those on an ancestor and
  reuse them around the components instead of hard-coding colors or weights.
- **Shared behavior**: when you extend a copied component, use `useCopy` from
  `copy.ts`, `useDismiss` from `popover.ts`, `nextRow` / `moveFocus` from
  `menu.ts` and `tokenize` from `highlight.ts` instead of writing new ones.
- **Reduced motion** is handled inside components; don't wrap them in extra
  entrance animations.
- **Receipts**: return the Promise of the real request from callbacks that ask for
  something (`onDecision`, `onAnswer`, `onSubmit`, `onDelete`…). `false` or a rejection
  shows a failure and allows a retry. Returning nothing leaves “Awaiting confirmation…”
  until the props change, and a missing callback disables the control. Never return
  `true` before the backend has confirmed.
- **Controlled state**: components are controlled/presentational — wire
  `onApprove`/`onDecide`/`onSubmit` etc. to your agent runtime; demo data in
  the showcase is not part of the component.
