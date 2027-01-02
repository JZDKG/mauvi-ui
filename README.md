# Mauvi UI

**73 open-source React components for AI agent interfaces.**

Tool calls, approvals, activity logs, traces, queues, diffs — the UI your agent actually needs, not another generic chat box.

**[Live demo →](https://jzdkg.github.io/mauvi-ui/?lang=en)** · MIT · React 19 + TypeScript

- **One file per component** — copy what you need, own the code
- **Self-contained styles** — no Tailwind required; richer motion uses the open-source [Motion](https://motion.dev) library (marked with `@dependency motion` in the file header), simple transitions are hand-written CSS
- **Dark mode** — add `data-theme="dark"` or a `dark` class on any ancestor
- **Restrained motion** — mostly 150–250ms ease-out, respects `prefers-reduced-motion`
- **MIT licensed** — free for personal and commercial projects

## Interactive agent demos

[Permission controls and verification](./PERMISSIONS-QA.zh-CN.md) cover the ChatComposer approval menu and AutonomyDial. Use `permissionHost` for existing threads and `newThread` for first-send confirmation. The host enforces all permissions.

[Agent Tree](https://jzdkg.github.io/mauvi-ui/?lang=en#components/agent-tree) · [Agent Queue](https://jzdkg.github.io/mauvi-ui/?lang=en#components/agent-queue) · [Trace Waterfall](https://jzdkg.github.io/mauvi-ui/?lang=en#components/trace-waterfall) · [Agent Metro Map](https://jzdkg.github.io/mauvi-ui/?lang=en#components/agent-metro-map)

Choose Affect UI in the preview style selector to compare the four agent views. For a standalone light preview, load `examples/agent-reference.css` and wrap the view in an element with `data-agent-tones="reference"`. See the [interaction checks and measurements](./AGENT-VIEWS-QA.zh-CN.md) (Chinese).

Open the [prompt editor](https://jzdkg.github.io/mauvi-ui/?lang=en#components/chat-composer) or read the [interaction notes](./CHAT-COMPOSER-QA.zh-CN.md) (Chinese). `onSubmitPrompt(text, model, context)` carries the mode, folder, connected app IDs and plan flag. `onSend(text, modelId)` remains available. Use one submission callback to avoid sending twice. `variant="classic"` keeps the MCP and context toolbar.

The live views accept `jobs` for AgentQueue, a nested `root` for TraceWaterfall, `root.task` for AgentTree and top-level `stations` for AgentMetroMap. The original prop shapes continue to select the original views. Supply stable IDs and update the data after actions. The gallery uses local sample jobs, simulated dictation and file metadata. The host owns permissions, model execution, speech recognition and app authorization.

[Agent Steering comparison](./AGENT-STEERING-QA.zh-CN.md) covers 56 interaction states and 932 frame pairs. Open `/?lang=en#components/agent-steering` locally to try the receipt, rejection and target-change examples.

[Question wizard QA](./QUESTION-WIZARD-QA.zh-CN.md) covers the four-step demo, multiple answers and retry. Open `/?lang=en#components/question-wizard` locally. Set `layout="stepper"` to enable explicit skips.

[Tool call QA](./TOOL-CALL-QA.zh-CN.md) covers retry and waiting states. Open `/?lang=en#components/tool-call-card` locally. Use `variant="compact"` on a group or card and set `status="approval"` or `status="answer"` for calls waiting on the user.

[Context Compaction comparison](./CONTEXT-COMPACTION-QA.zh-CN.md) covers the live panel and read-only history. Try `/?lang=en#components/context-compaction` locally. The host controls the entries and replaces them only after confirmation.

[Reasoning Summary comparison](./REASONING-SUMMARY-QA.zh-CN.md) includes frame measurements and interaction checks. Open `/?lang=en#components/reasoning-summary` locally to try the model breakdown, streaming summary and compact preview.

## Install

Four ways to get a component (React 19 required):

**1. npm** — install the whole library:

```bash
npm install mauvi-ui
```

Published on [npm](https://www.npmjs.com/package/mauvi-ui). Publishing a GitHub release triggers a publish attempt from GitHub Actions via trusted publishing (versions published that way carry provenance); bump `version` in `package.json` first, since npm rejects re-publishing an existing version.

**2. shadcn registry** — writes the component and the local files it imports into `components/mauvi-ui/` and installs [Motion](https://motion.dev) if the component needs it:

```bash
npx shadcn@latest add https://jzdkg.github.io/mauvi-ui/r/approval-card.json
```

Names are kebab-case; full catalog at [`/r/registry.json`](https://jzdkg.github.io/mauvi-ui/r/registry.json).

**3. Copy the file** — take what you need from `src/components/`, and include the local imports listed in its registry entry. These may include `shared.ts`, `icons.tsx` and `popover.ts`. Components with richer motion need `npm install motion`.

**4. For coding agents** — [`llms.txt`](https://jzdkg.github.io/mauvi-ui/llms.txt) indexes every component with its registry URL, and [`skills/mauvi-ui/SKILL.md`](skills/mauvi-ui/SKILL.md) teaches an agent which component fits which agent-UI problem.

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
| `NotificationStack` | Layered cards, inline status and retry notices for stale data |
| `WorkspacePicker` | Explore a file tree, search recent projects or browse and confirm an absolute folder path. |
| `MarkdownMessage` | Read a formatted reply, copy code or open a task. Try the report and streaming examples. |
| `TableBlock` | Sort columns or copy selected rows as Markdown or CSV. Double-click a cell in Design Stack to edit it. |
| `InterruptedPanel` | Interrupted task recovery with tool result verification and companion RunControls for streaming, steering and queueing |
| `SessionGrants` | Session grant list with inline confirmation, retry and a companion PermissionRequest card |
| `ApprovalCard` | Risk and recipient preview, scoped approval, editable fields, deadline rechecks and optional undo |
| `AgentInbox` | Background-task inbox: status tags, filter tabs, inline Approve/Reject/Retry |
| `AgentTree` | Follow live branches, roll up cost and resolve requests or failures on a card. |
| `TraceWaterfall` | Inspect parallel spans, token counts, errors and slow calls on a live timeline. |
| `AgentPlan` | Edit, reorder, run and retry a plan or display a read-only task checklist. |
| `ChatComposer` | Write a prompt, choose permissions and a model, and connect apps or a folder. |
| `AIAnswer` | Streaming answer with word-by-word reveal and citation chips |
| `AutonomyDial` | Three-tier autonomy dial: actions move between "run automatically" and "ask me first" |
| `ContextCompaction` | Inspect context entries, request compaction and review read-only summaries. |
| `ContextUsage` | Segmented context-usage bar with legend highlighting and overflow warning |
| `AgentBoard` | Task board: queued / running / awaiting approval / done, drag cards across columns |
| `AgentCheckpoints` | Run checkpoints: roll back and the abandoned path becomes a branch |
| `AgentHandoff` | Task handoff card: target, context checklist, file chips, confirm receipt |
| `CostCard` | Cost card: rolling big number, budget bar, per-model breakdown |
| `ModelPicker` | Model comparison, thinking and web search, grouped catalog and per-model effort support |
| `DiffView` | Code diff: per-file add/remove counts, red/green lines, copy diff |
| `CommandMenu` | Grouped command panel, shortcuts, assistant fallback, slash commands and file mentions |
| `ReasoningSummary` | Inspect steps, model time and sources or expand a streaming summary. |
| `EvidenceFeedback` | Annotate a file or a changed line. Keep the draft and confirm the target again when evidence changes. |
| `ReworkComparison` | Explore edits on a timeline and compare original evidence from two runs. |
| `ArtifactCard` | Download or open a delivered file. Missing files and size limits stay visible. |
| `DeliveryPdfPreview` | Resize the panel or page through a real PDF. The host supplies a lazy PDF.js loader. |
| `TicketResultPanel` | Review execution facts and accept a specific verified result. |
| `RetryTaskForm` | Retry a failed plan item or independent task with versioned feedback and draft recovery. |
| `ResearchTaskSettings` | Configure a research task, verification, executors, model and auto-fix limit. |
| `PlanChanges` | Compare planned and actual timing, costs and dependencies, then review changes and handoffs. |
| `PlanDockTray` | Dock plan progress above a composer, pause dispatch or open a background task. |
| `PlanDraftEditor` | Edit, reorder and retry steps or review a draft with dependencies, remote updates and proposed changes. |
| `PlanInputContext` | Review the original goal, included turns, attachments, truncation and refinements. |
| `PlanExploration` | Inspect planning steps, sources, evidence, answers and active time. |
| `ThreadTranscript` | Stream replies, inspect parallel tools and track approvals, context compaction and steering receipts. |
| `AgentSteering` | Queue instructions, interrupt a step and track pickup during a run. |
| `AgentQueue` | Watch jobs move into workers, adjust concurrency, inspect failures and track queue depth. |
| `AgentHealthCard` | Health card: success rate, latency, error rate, recent-run strip |
| `FileTree` | File tree: animated expand/collapse, extension colors, git status marks |
| `TerminalView` | Terminal: typewriter output, ANSI colors, stop/replay/copy |
| `StreamingText` | Streaming text: word fade-in, speed control, pause/resume |
| `UsageChart` | Usage chart: 7/30-day bars, line overlay, peak label |
| `SettingsPanel` | Settings: grouped switches/selects/sliders, instant-save feedback, danger zone |
| `EmptyState` | Actionable empty panels, bare placeholders and loading skeletons |
| `BrowserPreview` | Agent browser preview: window chrome, lock URL bar, keyframe cursor clicks with ripple highlights, snapshot strip, replay |
| `ArtifactPreview` | Generated artifact card: Document / line-numbered Code / animated SVG Chart tabs, version switcher, copy/download/expand |
| `AgentMemory` | Persistent memory list: category badges, confidence bars, search & category filters, inline edit, animated forget |
| `ScheduleCard` | Recurring schedule card: cron badge + plain-English cadence, spring switch, live ticking countdown, recent-run status dots |
| `VoiceWaveform` | Voice dictation waveform: pulsing mic control, real-time rAF bars, timer, interim/final streaming transcript, replay & clear |
| `CitationSources` | Cited answer & source cards: numbered `[1][2]` badges, focus-safe hover/click preview card, linked highlights, collapsible list |
| `SandboxCard` | Execution sandbox card: container status, live uptime & CPU/memory meters, file `+/-` badges, streaming stdout, Stop/Restart |
| `PromptEditor` | Prompt template editor: multi-color `{{variable}}` capsules, live variable substitution sidebar, inline version diff, token count |
| `QuestionWizard` | Multi-question agent wizard: progress dots, sliding steps, numbered options with 1–9 keys, own-words row, review summary, collapsed answered state |
| `PlanWorkbench` | Monitor dependencies, executors, evidence, acceptance and merging with host-authorized actions. Includes the classic dependency graph. |
| `VerificationReport` | Acceptance-check report: animated pass/fail ring, staggered expandable rows with output detail, failure-category chips, screenshot evidence, re-run with running state, archive evidence |
| `DiffAnnotation` | Inline diff review: green/red lines, hover + to annotate, Fix / Question / Nit composer, threaded notes under lines, collapsible files, Submit rework footer |
| `BriefingDigest` | Human-attention digest: decision/approval header counts, daily interrupt quota meter, quiet-hours chip, P1-sorted rows with kind icons & reversibility tags, tuning proposals with Motion exit |
| `SessionSidebar` | Agent session sidebar: search filter, project/time grouping with sticky headers, spring active rail, unread dot & attention badge, hover inline rename/archive/delete-confirm, executor status footer |
| `ExecutorCard` | CLI executor lifecycle card: 5-state animated pill & icon, monospace path/version rows, model & sandbox chips, spring enable toggle, Probe & Self-test spinners with inline diagnostic row |
| `McpServerCard` | MCP server card: live connection dot, sliding transport (`stdio`/`http`/`sse`) & trust (`read-only`/`confirm`/`write`) chips, Motion-expandable tools list, write-only secret rows, connection test & result |
| `AgentMetroMap` | Follow trains across shared stations and approve or reject a handoff on the map. |
| `WebSearchTrail` | Search history with independently collapsible source lists and a one-line summary |
| `AttachmentTray` | Dropzone and compact draft attachments with previews, progress, validation and retry |
| `EffortSlider` | Segmented reasoning effort with keyboard control and a draggable dot slider |

## Usage

With the npm package, import from `mauvi-ui` (for copied or registry-installed files, import from the local path instead, e.g. `./components/ToolCallCard`):

```tsx
import { ToolCallCard, DecisionInbox } from "mauvi-ui";
import { api } from "./api"; // your backend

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
        onDecide={(id, action) => api.decide(id, action)}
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

### What a callback should return

A component cannot know whether your backend accepted a request, so it asks:

| The callback | The component shows |
| --- | --- |
| returns a Promise | busy, and ignores further presses until it settles |
| returns `true`, or the Promise resolves | done |
| returns `false` or `"rejected"`, throws, or the Promise rejects | a failure. The input stays and the user can try again |
| returns nothing synchronously, or `"unknown"` | “Awaiting confirmation…” until you update the matching prop |
| is not passed | a disabled control |

- This covers approvals, permissions, deletions, submissions, handoffs, rollbacks and secrets. In most cases returning the Promise of your request is all you need: `onDecide={(id, action) => api.decide(id, action)}`.
- Changes that are easy to undo, such as moving a card, voting, reordering or flipping a switch, show at once and go back if you return `false` or reject. Without a callback they only change locally.
- Error text from your backend is not shown, because it may contain secrets. `RetryTaskForm`, `PlanDockTray`, `PlanDraftEditor`, live `PlanWorkbench` and `SessionSidebar` search are exceptions: they show the message you throw or pass, so write it for users.
- `ResearchTaskSettings` and `RetryTaskForm` have no prop that ends the wait. They keep the draft and allow sending again.
- Opening, selecting and editing a draft only notify you. Their return value is ignored.
- Labels for both messages are `actionFailed` and `awaitingConfirmation` on components that accept `labels`.

**Changed in 0.2.0:** a callback that returns nothing used to count as success in `DecisionInbox`, `AgentActivityLog`, `AgentHandoff`, `AgentCheckpoints`, `AgentMemory`, `AgentQueue`, `QuestionWizard`, `InterruptedPanel`, `VerificationReport`, `DiffAnnotation`, `McpServerCard`, `BriefingDigest`, `SessionSidebar`, `TicketResultPanel`, `RetryTaskForm` and `ResearchTaskSettings`. Return the Promise, `true`, or update the props. `ApprovalCard` and `PermissionRequest` no longer decide without a callback. `ContextUsage` no longer makes up the numbers after compacting: pass the new `segments`. Its `compressedTargetsDone`, `compressedFallbackDone` and `summaryLabel` labels are replaced by `compressed`.

### Notes by component

- Pass a stable `threadId` and the current grants to SessionGrants. The host fetches grants and revokes by `grantKey`. Return false or reject on failure. Use `onChanged` to refresh after success. Omit `onRevoke` for read-only display.
- Pass a stable `requestId` to ApprovalCard and a `runId` to AgentActivityLog. Approval shortcuts apply only inside the focused card. Supply `onUndo` only if the host can reverse an action.
- ApprovalCard, PermissionRequest, SessionGrants and the approval gates in AgentMetroMap stop waiting when the host updates `status`, `decision`, `grants` or `lines`.
- AgentQueue accepts `mode="history"` with local `items` or cancelable `loadPage(query, signal)` for cursor pagination. Filter seven task states and return to a selected task across pages.
- AgentInbox accepts `allStates` and `pageSize`. SessionSidebar supports `browse` for attention filters and full-text search via `searchText` or remote `onSearch` and `onLoadMore`.
- AgentInbox locks approve, reject and retry actions until the task changes status or is removed. Return `true` from `onAction` to confirm or `false` to allow a retry. Promises follow the same rules. Resolving without a value confirms the action. Throwing or rejecting allows a retry. A synchronous callback without a return value waits for the host to update the task. Keep authorization and idempotency checks in the host.
- AgentInbox opens in list view by default. Pass `defaultView="board"` to start with the board or use `view` and `onViewChange` to persist the user's preference.
- AIAnswer continues revealing appended `text`. Use the message ID as its React `key` for a new response. Stop freezes the visible text. Cancel the underlying request in `onStop` and start new requests in `onRegenerate` and `onFollowUp`.
- The host controls ModelPicker's thinking, effort and web search settings and sends them to the model service. ChatComposer displays the supplied attachment tray. The host handles file selection, upload and approval rules.
- ChatComposer shows its microphone only with `onVoiceInput` or `voiceRecording`. Stream the real transcript to `dictation`, clear it when a recording starts, and pass the measured `voiceLevel` from 0 to 1. Nothing is inserted without a transcript. AttachmentTray’s dropzone uploads through `onUpload`. Without it files stay `ready` and are never shown as uploaded.
- AgentPlan and PlanWorkbench share the same card in `mode="plan"`. Pass `steps={progress.steps}` to AgentPlan in `mode="progress"` for a read-only list. PlanWorkbench in `mode="live"` uses host snapshots and `onAction`. Grant item actions via `availableActions`. Omitting the mode keeps the original API.
- EvidenceFeedback combines RetryTaskForm targets with DiffAnnotation lines. Supply only verified receipts in `snapshot.options`. A new content ID or a 409 requires explicit review before sending. The host validates the target, enforces permissions, deduplicates `requestId` and resolves `onSubmit` only after acknowledgement. See [the E6 example](./src/EvidenceDemo.tsx).
- ReworkComparison accepts an edit timeline (`activity` with times in seconds), a pair of evidence snapshots (`comparison` and `timeline`), or both. For archived files provide `threadId`, trusted `getArchiveUrl` links and a `loadArchive` handler that verifies bytes and returns their SHA-256. Line comparison is limited to 64 KiB per UTF-8 file and 200 changes.
- ArtifactCard accepts trusted URLs or a download handler keyed by file ID. Use `onDownload` for expired-link feedback. For DeliveryPdfPreview pass stable bytes and `loadPdf={() => import("unpdf/pdfjs")}` after installing `unpdf` in the host, or provide a compatible renderer.
- TicketResultPanel uses `requiresAcceptance` and `acceptanceTarget` for human approval. Validate the entire target in `onAccept(ticketId, target, signal)` and refresh via `onChanged` after success or a 409.
- RetryTaskForm passes the executor and feedback to `onSubmit(request, signal)`. With `evidence`, feedback is required and a 409 needs an explicit version refresh and confirmation.
- ResearchTaskSettings accepts `workspace`, `executors`, `models` and `onSubmit`. External developers manage model, effort and steps. Omit the auto-fix limit to inherit it or pass zero to prevent retries.
- PlanChanges takes `mode="actual"`, `steps` and `now` in milliseconds for the timeline. Use `plan` and `onAction` for decisions. The host checks change versions and supplies updated snapshots.
- PlanDockTray takes a plan snapshot and optional tickets. Use `onOpenPlanPanel` to select a task. Pause affects future dispatch only. Pass `mode="tasks"` and `tasks` for a background task popover.
- PlanDraftEditor accepts `steps` with `onChange` or `defaultSteps`. For versioned editing pass the latest `draft` snapshot. The host validates versions and persists changes. `onSave` returns the version used by `onConfirm`. Refinements require explicit approval.
- PlanInputContext takes `context={plan.inputContext}` and `contextId={plan.id}`. It starts closed and hides empty records. For token groups pass `parts` instead. When supplying `onRemoveItem`, update the list in the host.
- PlanExploration accepts `steps` for playback or `exploration` and a matching `run` for live progress. While waiting for answers the timer freezes. Update `progress.pausedMs` on resume. Use `PlanRunStatusBar` for status alone.
- ThreadTranscript accepts complete turn snapshots. Turns and parts sort by `seq`, then `id`. Highest `revision` wins per ID, last snapshot wins ties. Use `threadId` to isolate conversations. Provide `request.onDecision` and controlled `status` for approvals.
- AgentSteering binds drafts to an immutable execution and assignment ID. Pass only supported actions. Return `accepted`, `rejected` or `unknown` from `onQueue` and `onInterrupt`. For uncertain delivery, provide `onRecover` to check the original receipt and reuse its key only after confirmed non-delivery. Move a queued note to `steps[].notes` with the same ID when the agent reads it.
- AgentQueue uses `workerId` when supplied. Otherwise it matches the legacy `agent` field against worker IDs first, then unique names. Tasks wait if their requested worker is busy, missing or ambiguous.
- Provide real metrics, usage, schedule history and artifact tabs. Missing data stays empty. Return a boolean or a Promise from SandboxCard’s `onStop` and `onRestart` or ScheduleCard’s `onRunNow`. If a synchronous callback returns nothing, change `status` for the sandbox or `recentRuns` for the schedule to end the wait. SettingsPanel shows success only after confirmation and hides destructive controls without `onDanger`.
- Pass the current server and executor settings back to `McpServerCard` and `ExecutorCard` after a change. Supply `onTest` or `onSelfTest` to enable diagnostics. Return a boolean or `{ ok, detail }` directly or via a Promise. For controlled results, return nothing and update `testResult` or `selfTestResult` in the host.
- For secret writes, wizard submissions, evidence archives and rework requests, return the Promise for the operation. Keep secrets out of props and logs.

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

Browse the gallery by category, search with Ctrl / ⌘ + K and save favorites in the current browser. Open `#components/agent-inbox` to inspect source files, resize the preview or reset the demo. Demos run on local data. The footer shows an anonymous visit count when available. Use `#docs` for the full documentation. Existing links such as `#agent-inbox` still work.

See the [component comparison with Affect UI](./AFFECTUI-COMPARISON.zh-CN.md) (Chinese) for the visual, motion and interaction findings.

The packed library requires React 19, React DOM 19 and Motion 15. The single-file workflow only needs Motion when a copied component imports it. Tests use the installed Chromium or the executable selected by `CHROMIUM_PATH`.

## Design tokens

Color, weight, elevation and motion live in one place, `muiTokens` in `shared.ts`. Every component reads them, so a host can restyle the library by overriding variables on any ancestor:

```css
.my-app {
  --mui-blue: #0f766e;
  --mui-weight-medium: 600; /* Microsoft YaHei has no 500, so Chinese titles look regular on Windows */
}
```

| Group | Variables | Used for |
| --- | --- | --- |
| Text | `strong` `text` `muted` `faint` `placeholder` `icon` | strongest to weakest; text levels keep 4.5:1, icons 3:1 |
| Surface | `bg` `panel` `surface` `surface-2` `bubble` | page, card, inset, track, message |
| Line, fill | `line` `line-strong` `border` `border-strong` `wash-soft` `wash` `fill` | hairlines, 1px borders, hover, chips |
| Tone | `blue` `green-text` `red` `amber` `purple`, each with `-soft` | status text and its background |
| Mark | `accent` `danger` `warning` `focus` | dots, bars and focus rings, not text |
| Elevation | `shadow-card` `shadow-pop` `shadow-modal` `scrim` | card, menu, dialog |
| Weight | `weight-regular` 400, `weight-medium` 500, `weight-strong` 600 | body; titles, labels and buttons; key figures |

All names start with `--mui-`. `data-agent-tones="reference"` on an ancestor switches to lighter secondary text and softer tones. That text falls below 4.5:1, so it is off by default.

A component copied from an earlier version needs the current `shared.ts`; accept the overwrite when `shadcn add` asks.

### Shared behavior

Four small files hold behavior that components used to repeat. Each has no dependency beyond React:

| File | Used for |
| --- | --- |
| `copy.ts` | copy buttons: falls back to the older command where the clipboard API is refused, keeps only the latest result and announces repeats |
| `highlight.ts` | splitting code into colored runs by language, including comments and strings that span lines |
| `popover.ts` | closing on an outside press or Escape (one layer at a time), returning focus, placing a panel and keeping Tab inside a dialog |
| `menu.ts` | arrow keys, Home and End in menus; skips disabled rows and scrolls the list without moving the page |

### Motion

CSS variables (`--mui-dur-*`, `--mui-ease-*`) drive stylesheet transitions and a `muiMotion` object drives Motion:

| Token | Value | Used for |
| --- | --- | --- |
| `duration.instant` | 0.10s | press feedback |
| `duration.fast` | 0.15s | hover / color |
| `duration.base` | 0.20s | enter / exit |
| `duration.slow` | 0.28s | layout / expand |
| `duration.slower` | 0.40s | emphasis |
| `ease.out` | `cubic-bezier(.22,1,.36,1)` | enter / exit, the default |
| `ease.glide` | `cubic-bezier(.32,.72,.24,1)` | expand, collapse, slide |
| `ease.inOut` | `cubic-bezier(.4,0,.2,1)` | moves between two places |
| `ease.spring` | `cubic-bezier(.34,1.56,.64,1)` | overshoot settle |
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

The interactive agent views and prompt editor use [Affect UI](https://www.affectui.com/) as a visual and interaction reference. The examples include sample data and SVG geometry from public demos. Brand marks belong to their respective owners. See the [Inter license](public/fonts/Inter-LICENSE.txt) and [icon credits](src/components/agent-ui.tsx).

## License

[MIT](LICENSE) © 2026 JZDKG

WorkspacePicker adapts [Tree View (Clean)](https://github.com/flohoeller/affectui/blob/5f44064aa6432b45fbe486bc8f8229504fbeec54/components/tree-view-clean.tsx) by Florian Höller under the [MIT license](public/affectui-LICENSE.txt).

Empty panels, notice cards and loading skeletons adapt [Affect UI](https://github.com/flohoeller/affectui/tree/5f44064aa6432b45fbe486bc8f8229504fbeec54) by Florian Höller under the [MIT license](public/affectui-LICENSE.txt). See the [C5 checks](FEEDBACK-QA.zh-CN.md) in Chinese.
