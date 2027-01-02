import { useState, type ReactNode } from "react";
import { AgentQueue, type QueueEntry } from "./components/AgentQueue.js";
import { AgentInbox } from "./components/AgentInbox.js";
import { SessionSidebar } from "./components/SessionSidebar.js";
import { Pagination } from "./components/collection-pages.js";

const examples = [
  [
    "waiting_user",
    "Review production migration",
    "确认生产环境迁移",
    "Approve the new index before rollout.",
    "上线前请确认新增索引。",
  ],
  [
    "running",
    "Run checkout regression tests",
    "运行结账流程回归测试",
    "12 of 18 browser tests passed.",
    "18 个浏览器测试已通过 12 个。",
  ],
  [
    "failed",
    "Sync customer records",
    "同步客户记录",
    "The CRM rate limit was reached.",
    "客户系统请求超过限额。",
  ],
  ["queued", "Build release notes", "生成版本说明", "Waiting for a worker.", "正在等待可用执行器。"],
  [
    "interrupted",
    "Rebuild the search index",
    "重建搜索索引",
    "Stopped after the last checkpoint.",
    "已在最近的检查点暂停。",
  ],
  [
    "completed",
    "Audit keyboard navigation",
    "检查键盘导航",
    "All focus paths verified.",
    "所有焦点路径已验证。",
  ],
  ["cancelled", "Publish weekly digest", "发布每周摘要", "Cancelled before delivery.", "已在发送前取消。"],
] as const;
function entries(zh: boolean): QueueEntry[] {
  return ["storefront", "dashboard", "payments", "mobile", "docs", "console"].flatMap((project, i) =>
    examples.map(([state, en, cn, detail, info], j) => ({
      id: project + j,
      state,
      title: (zh ? cn : en) + (i ? " · " + project : ""),
      workspace: "~/projects/" + project,
      executorId: j % 2 ? "codex" : "builtin",
      provider: "OpenAI",
      model: "GPT-5",
      timeLabel: i * 7 + j + 1 + (zh ? " 分钟前" : "m ago"),
      detail: zh ? info : detail,
      hasPendingApproval: state === "waiting_user",
    })),
  );
}
function Pages() {
  const [page, go] = useState(1),
    [size, resize] = useState(25);
  return (
    <Pagination
      page={page}
      total={1284}
      pageSize={size}
      pageSizes={[25, 50, 100]}
      onPageSizeChange={resize}
      onPageChange={go}
    />
  );
}
export default function CollectionDemo({ zh, children }: { zh: boolean; children?: ReactNode }) {
  const [view, show] = useState(children ? "live" : "tasks");
  const [run, reset] = useState(0);
  const [opened, open] = useState("");
  const [retried, retry] = useState<string[]>([]);
  const rows = entries(zh);
  const locale = zh ? "zh" : "en";
  return (
    <div className="mpde-demo-content">
      <div className="mpic-controls">
        <select
          aria-label={zh ? "演示场景" : "Example"}
          value={view}
          onChange={(e) => {
            show(e.target.value);
            open("");
            retry([]);
          }}
        >
          {children && <option value="live">{zh ? "实时时间轴" : "Live queue"}</option>}
          <option value="tasks">{zh ? "任务列表" : "Task history"}</option>
          <option value="inbox">{zh ? "任务收件箱" : "Agent inbox"}</option>
          <option value="sessions">{zh ? "会话侧栏" : "Sessions"}</option>
          <option value="pages">Pagination</option>
        </select>
        <button
          type="button"
          onClick={() => {
            reset((n) => n + 1);
            open("");
            retry([]);
          }}
        >
          {zh ? "重置" : "Reset"}
        </button>
      </div>
      <div key={view + run} style={{ minWidth: 0 }}>
        {view === "live" ? (
          children
        ) : view === "tasks" ? (
          <AgentQueue mode="history" locale={locale} items={rows} pageSize={5} pageSizes={[5, 10, 20]} />
        ) : view === "inbox" ? (
          <AgentInbox
            allStates
            pageSize={5}
            locale={locale}
            defaultView="board"
            title={zh ? "任务收件箱" : "Agent inbox"}
            tasks={rows.map((t) => ({
              id: t.id,
              title: t.title,
              status: retried.includes(t.id) ? "running" : t.state,
              executor: t.model,
              timeLabel: t.timeLabel!,
              steps: [t.detail!],
            }))}
            onAction={(id, action) => {
              if (action === "open") open(id);
              if (action === "retry") retry((ids) => [...ids, id]);
              return true;
            }}
            labels={
              zh
                ? {
                    board: "看板",
                    list: "列表",
                    tabAll: "全部",
                    tabRunning: "运行中",
                    tabFailed: "失败",
                    statusRunning: "运行中",
                    statusDone: "已完成",
                    statusFailed: "失败",
                    needsYou: "需要处理",
                    retry: "重试",
                    open: "打开",
                    viewAll: "查看全部",
                    emptyFilter: (label) => "没有" + label + "的任务",
                  }
                : undefined
            }
          />
        ) : view === "sessions" ? (
          <div style={{ width: "100%", maxWidth: 360, margin: "auto" }}>
            <SessionSidebar
              locale={locale}
              browse
              pageSize={5}
              sessions={rows
                .slice(0, 14)
                .map((t) => ({
                  id: t.id,
                  title: t.title,
                  updatedAt: t.timeLabel,
                  project: t.workspace?.split("/").at(-1),
                  attention: t.hasPendingApproval || t.state === "failed",
                  searchText: t.detail,
                }))}
              labels={
                zh
                  ? {
                      searchPlaceholder: "搜索会话…",
                      emptyFiltered: "没有匹配的会话",
                      attentionBadge: "需要处理",
                      clearSearch: "清空搜索",
                    }
                  : undefined
              }
            />
          </div>
        ) : (
          <Pages />
        )}
        {view === "inbox" && opened && (
          <div
            role="status"
            style={{ padding: 12, font: "13px/20px var(--mui-font)", color: "var(--mui-text)" }}
          >
            {rows.find((t) => t.id === opened)?.detail}{" "}
            <button type="button" onClick={() => open("")}>
              {zh ? "关闭" : "Close"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
