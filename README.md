# Mauvi UI

**52 open-source React components for AI agent interfaces.**

Tool calls, approvals, activity logs, traces, queues, diffs — the UI your agent actually needs, not another generic chat box.

**[Live demo →](https://jzdkg.github.io/mauvi-ui/?lang=en)** · MIT · React 19 + TypeScript

- **One file per component** — copy what you need, own the code
- **Self-contained styles** — no Tailwind required; richer motion uses the open-source [Motion](https://motion.dev) library (marked with `@dependency motion` in the file header), simple transitions are hand-written CSS
- **Dark mode** — add `data-theme="dark"` on any ancestor
- **Restrained motion** — mostly 150–250ms ease-out, respects `prefers-reduced-motion`
- **MIT licensed** — free for personal and commercial projects

## Install

Not on npm yet. Three ways to get a component (React 19 required):

**1. shadcn registry** — writes the component (plus `shared.ts` / `icons.tsx` when needed) into `components/mauvi-ui/` and installs [Motion](https://motion.dev) if the component needs it:

```bash
npx shadcn@latest add https://jzdkg.github.io/mauvi-ui/r/approval-card.json
```

Names are kebab-case; full catalog at [`/r/registry.json`](https://jzdkg.github.io/mauvi-ui/r/registry.json).

**2. Copy the file** — take what you need from `src/components/`, together with the shared `shared.ts` and `icons.tsx`. One file per component, styles included. Components with richer motion need `npm install motion`.

**3. For coding agents** — [`llms.txt`](https://jzdkg.github.io/mauvi-ui/llms.txt) indexes every component with its registry URL, and [`skills/mauvi-ui/SKILL.md`](skills/mauvi-ui/SKILL.md) teaches an agent which component fits which agent-UI problem.

## Components

| Component | What it does |
| --- | --- |
| `ToolCallCard` / `ToolCallGroup` | One-line tool call: icon, monospace name, status and duration; expands to ARGUMENTS / RESULT |
| `DecisionInbox` | Approval inbox: accordion items that collapse into a confirmation pill once answered |
| `ThinkingLoader` | Small thinking pill with rolling phase labels |
| `MessageActions` | Bare icon action bar with tooltips, feedback chips, version switching |
| `CodeBlock` | Code block with header, line numbers, syntax tinting, highlighted lines, shell variant |
| `AgentActivityLog` | Activity log: rail nodes, sub-agent lanes that fork and merge, inline Approve / Not now |
| `SegmentedControl` | Segmented control in pills / track / underline forms, draggable, keyboard-friendly |
| `NotificationStack` | Paper-stack notifications; the next card springs in when one is dismissed |
| `ApprovalCard` | Action preview with risk level, in-card shortcuts, countdown and optional undo |
| `AgentInbox` | Background-task inbox: status tags, filter tabs, inline Approve/Reject/Retry |
| `AgentTree` | Live sub-agent tree: breathing status dots, cost roll-up, foldable branches |
| `TraceWaterfall` | Trace waterfall: LLM/tool/sub-agent bars, tree connectors, cost summary |
| `AgentPlan` | Execution plan: drag to reorder, double-click to rename, progress bar |
| `ChatComposer` | Prompt composer: auto-grow, model picker, voice input, MCP toggles, context ring |
| `AIAnswer` | Streaming answer with word-by-word reveal and citation chips |
| `AutonomyDial` | Three-tier autonomy dial: actions move between "run automatically" and "ask me first" |
| `ContextUsage` | Segmented context-usage bar with legend highlighting and overflow warning |
| `AgentBoard` | Task board: queued / running / awaiting approval / done, drag cards across columns |
| `AgentCheckpoints` | Run checkpoints: roll back and the abandoned path becomes a branch |
| `AgentHandoff` | Task handoff card: target, context checklist, file chips, confirm receipt |
| `CostCard` | Cost card: rolling big number, budget bar, per-model breakdown |
| `ModelPicker` | Model picker: search, recommended group, speed/price tags, keyboard nav |
| `DiffView` | Code diff: per-file add/remove counts, red/green lines, copy diff |
| `CommandMenu` | Command palette: ⌘K, fuzzy search, grouped commands |
| `AgentQueue` | Task queue: priority badges, drag reorder, worker slots, claim animation |
| `AgentHealthCard` | Health card: success rate, latency, error rate, recent-run strip |
| `FileTree` | File tree: animated expand/collapse, extension colors, git status marks |
| `TerminalView` | Terminal: typewriter output, ANSI colors, stop/replay/copy |
| `StreamingText` | Streaming text: word fade-in, speed control, pause/resume |
| `UsageChart` | Usage chart: 7/30-day bars, line overlay, peak label |
| `SettingsPanel` | Settings: grouped switches/selects/sliders, instant-save feedback, danger zone |
| `EmptyState` | Empty states: no tasks / no results / error, line-art illustrations |
| `BrowserPreview` | Agent browser preview: window chrome, lock URL bar, keyframe cursor clicks with ripple highlights, snapshot strip, replay |
| `ArtifactPreview` | Generated artifact card: Document / line-numbered Code / animated SVG Chart tabs, version switcher, copy/download/expand |
| `AgentMemory` | Persistent memory list: category badges, confidence bars, search & category filters, inline edit, animated forget |
| `ScheduleCard` | Recurring schedule card: cron badge + plain-English cadence, spring switch, live ticking countdown, recent-run status dots |
| `VoiceWaveform` | Voice dictation waveform: pulsing mic control, real-time rAF bars, timer, interim/final streaming transcript, replay & clear |
| `CitationSources` | Cited answer & source cards: numbered `[1][2]` badges, focus-safe hover/click preview card, linked highlights, collapsible list |
| `SandboxCard` | Execution sandbox card: container status, live uptime & CPU/memory meters, file `+/-` badges, streaming stdout, Stop/Restart |
| `PromptEditor` | Prompt template editor: multi-color `{{variable}}` capsules, live variable substitution sidebar, inline version diff, token count |
| `QuestionWizard` | Multi-question agent wizard: progress dots, sliding steps, numbered options with 1–9 keys, own-words row, review summary, collapsed answered state |
| `PlanWorkbench` | Plan items with dependencies: integer-pixel connectors, status pills, amber conflict-file chips, per-status actions, pause-dispatch switch, layout animations |
| `VerificationReport` | Acceptance-check report: animated pass/fail ring, staggered expandable rows with output detail, failure-category chips, screenshot evidence, re-run with running state, archive evidence |
| `DiffAnnotation` | Inline diff review: green/red lines, hover + to annotate, Fix / Question / Nit composer, threaded notes under lines, collapsible files, Submit rework footer |
| `BriefingDigest` | Human-attention digest: decision/approval header counts, daily interrupt quota meter, quiet-hours chip, P1-sorted rows with kind icons & reversibility tags, tuning proposals with Motion exit |
| `SessionSidebar` | Agent session sidebar: search filter, project/time grouping with sticky headers, spring active rail, unread dot & attention badge, hover inline rename/archive/delete-confirm, executor status footer |
| `ExecutorCard` | CLI executor lifecycle card: 5-state animated pill & icon, monospace path/version rows, model & sandbox chips, spring enable toggle, Probe & Self-test spinners with inline diagnostic row |
| `McpServerCard` | MCP server card: live connection dot, sliding transport (`stdio`/`http`/`sse`) & trust (`read-only`/`confirm`/`write`) chips, Motion-expandable tools list, write-only secret rows, connection test & result |
| `AgentMetroMap` | Multi-agent metro map: one line per agent, stations for steps, double-ring handoffs, a human approval station, hover dims other lines |
| `WebSearchTrail` | Web-search trail: queries drop in along a rail, source chips fan out on hover, collapses to a one-line summary |
| `AttachmentTray` | Attachment tray: tiles drop in with upload rings, parsing shimmer, truncated badges, retry/remove, n/max counter |
| `EffortSlider` | Model effort slider: dot-matrix track lights up per level, spring thumb, drag/keyboard, per-level tradeoff notes |

## Usage

```tsx
import { ToolCallCard } from "./components/ToolCallCard";
import { DecisionInbox } from "./components/DecisionInbox";

export function Example() {
  return (
    <>
      <ToolCallCard
        name="shell"
        summary="Run pnpm test"
        status="running"
        args={{ cmd: "pnpm test" }}
      />

      <DecisionInbox
        items={[{
          id: "1",
          title: "Allow this shell command?",
          detail: "pnpm build",
          risk: "medium",
          actions: ["Approve", "Reject"],
        }]}
        onDecide={(id, action) => console.log(id, action)}
      />
    </>
  );
}
```

Dark mode:

```html
<html data-theme="dark">
```

## Integrating with a host application

- Pass a stable `requestId` to ApprovalCard and a `runId` to AgentActivityLog. Approval shortcuts apply only inside the focused card. Supply `onUndo` only if the host can reverse an action.
- AgentInbox locks approve, reject and retry actions until the task changes status or is removed. Return `true` from `onAction` to confirm or `false` to allow a retry. Promises follow the same rules. Resolving without a value confirms the action. Throwing or rejecting allows a retry. A synchronous callback without a return value waits for the host to update the task. Keep authorization and idempotency checks in the host.
- AgentQueue uses `workerId` when supplied. Otherwise it matches the legacy `agent` field against worker IDs first, then unique names. Tasks wait if their requested worker is busy, missing or ambiguous.
- Provide real metrics, usage, schedule history and artifact tabs. Missing data stays empty. Return a boolean or a Promise from SandboxCard’s `onStop` and `onRestart` or ScheduleCard’s `onRunNow`. If a synchronous callback returns nothing, change `status` for the sandbox or `recentRuns` for the schedule to end the wait. SettingsPanel shows success only after confirmation and hides destructive controls without `onDanger`.
- Pass the current server and executor settings back to `McpServerCard` and `ExecutorCard` after a change. Supply `onTest` or `onSelfTest` to enable diagnostics. Return a boolean or `{ ok, detail }` directly or via a Promise. For controlled results, return nothing and update `testResult` or `selfTestResult` in the host.
- For secret writes, wizard submissions, evidence archives and rework requests, return the Promise for the operation. Returning `false`, throwing or rejecting allows a retry. A synchronous handler that returns nothing confirms the operation immediately. Keep secrets out of props and logs.

## Local development

```bash
npm install
npm run dev        # showcase page (interactive demos + props + code)
npm run build      # typecheck + production build
npm run typecheck  # typecheck only
npx playwright install chromium
npm run registry   # refresh shadcn registry files and llms.txt
npm test           # builds, package consumers, SSR and Chromium regressions
npm pack           # prepack builds the library from a clean checkout
```

The packed library requires React 19, React DOM 19 and Motion 15. The single-file workflow only needs Motion when a copied component imports it. Tests use the installed Chromium or the executable selected by `CHROMIUM_PATH`.

## Motion tokens

Every component moves on one timing system, defined in `shared.ts` — CSS variables (`--mui-dur-*`, `--mui-ease-*`) for stylesheet transitions and a `muiMotion` object for Motion:

| Token | Value | Used for |
| --- | --- | --- |
| `duration.instant` | 0.10s | press feedback |
| `duration.fast` | 0.15s | hover / color |
| `duration.base` | 0.20s | enter / exit |
| `duration.slow` | 0.28s | layout / expand |
| `duration.slower` | 0.40s | emphasis |
| `ease.out` | `cubic-bezier(.22,1,.36,1)` | default deceleration |
| `ease.inOut` | `cubic-bezier(.65,0,.35,1)` | moves |
| `ease.spring` | `cubic-bezier(.34,1.4,.64,1)` | overshoot settle |
| `spring.snappy` | stiffness 500, damping 36 | pills, toggles, thumbs |
| `spring.gentle` | stiffness 320, damping 30 | cards, layout |
| `spring.settle` | stiffness 260, damping 26 | stacked entrances |

Plus `stagger` (0.04s per item), `rise` (6px), `blur` (4px) and `press` (scale 0.97) for entrances. Retune the whole library by editing these tokens; `prefers-reduced-motion` is respected throughout.

## Design principles

- Clean, minimal decoration: hairline borders, soft shadows, restrained status colors
- Progressive disclosure: one-line summary first, details on click
- Human in the loop: approvals and questions stay in context, no modal interruptions
- Each component is an independent file with zero style dependencies, easy to adapt to your own design language

## Acknowledgements

Inspired by [affectUI](https://www.affectui.com)'s exploration of agent interfaces. This library is an **original implementation**: no source code copied, no paid component designs replicated — only generic interface patterns such as tool-call cards and approval inboxes, with independent visual design and code.

## License

[MIT](LICENSE) © 2026 JZDKG
