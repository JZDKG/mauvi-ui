import { useRef, useState, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";
import { IconArcSpinner, IconCheck } from "./icons";

export interface AgentCheckpoint {
  id: string;
  label: string;
  timeLabel: string;
  detail?: string;
}

export interface AgentCheckpointsProps {
  checkpoints?: AgentCheckpoint[];
  title?: string;
  /** 点击「回退到此处」后回调，参数为目标节点 id */
  onRewind?: (checkpointId: string) => void;
}

type NodeStatus = "done" | "current" | "abandoned" | "running";

interface Node extends AgentCheckpoint {
  status: NodeStatus;
}

const DEFAULT_CHECKPOINTS: AgentCheckpoint[] = [
  { id: "start", label: "开始", timeLabel: "09:41", detail: "接收任务：为 Mauvi 新增四个 Agent 组件" },
  { id: "read", label: "读取需求", timeLabel: "09:42", detail: "已读 shared.ts、icons.tsx 与现有组件风格" },
  { id: "code", label: "生成代码", timeLabel: "09:47", detail: "四个组件文件已写入 src/components/" },
  { id: "test", label: "测试通过", timeLabel: "09:49", detail: "tsc --noEmit 无类型错误" },
  { id: "deploy", label: "部署", timeLabel: "09:52", detail: "已发布到展示页，等待确认" },
];

const toNodes = (list: AgentCheckpoint[]): Node[] =>
  list.map((c, i) => ({ ...c, status: i === list.length - 1 ? "current" : "done" }));

export function AgentCheckpoints({
  checkpoints = DEFAULT_CHECKPOINTS,
  title = "检查点",
  onRewind,
}: AgentCheckpointsProps) {
  const [nodes, setNodes] = useState<Node[]>(() => toNodes(checkpoints));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const branchCount = useRef(0);

  const selectable = (n: Node) => n.status === "done" || n.status === "current";

  const rewind = (id: string) => {
    const idx = nodes.findIndex((n) => n.id === id);
    if (idx < 0) return;
    branchCount.current += 1;
    const branch: Node = {
      id: `branch-${branchCount.current}`,
      label: "新分支 · 从此处重试",
      timeLabel: "刚刚",
      detail: `从「${nodes[idx].label}」重新执行，后续步骤将重新生成`,
      status: "running",
    };
    setNodes([
      ...nodes.slice(0, idx).map((n) =>
        n.status === "abandoned" ? n : { ...n, status: "done" as NodeStatus },
      ),
      { ...nodes[idx], status: "done" },
      ...nodes.slice(idx + 1).map((n) => ({ ...n, status: "abandoned" as NodeStatus })),
      branch,
    ]);
    setSelectedId(null);
    onRewind?.(id);
  };

  const onKey = (e: KeyboardEvent, n: Node) => {
    if (!selectable(n)) return;
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setSelectedId(selectedId === n.id ? null : n.id);
    }
  };

  return (
    <div className="mui-anim mui-ack">
      <style>{muiTokens + css}</style>
      <div className="mui-ack-head">
        <span className="mui-ack-title">{title}</span>
        <span className="mui-ack-hint">点击节点可回退，像 git 一样分支重试</span>
      </div>
      <ol className="mui-ack-list">
        {nodes.map((n, i) => {
          const selected = selectedId === n.id;
          const last = i === nodes.length - 1;
          return (
            <li
              key={n.id}
              className={`mui-ack-node ${n.status} ${selected ? "selected" : ""} ${last ? "last" : ""}`}
              style={{ animationDelay: `${Math.min(i, 8) * 35}ms` }}
            >
              <span className="mui-ack-rail" aria-hidden>
                <span className="mui-ack-dot">
                  {n.status === "done" && <IconCheck size={10} />}
                  {n.status === "running" && <IconArcSpinner size={16} className="mui-ack-spinner" />}
                </span>
              </span>
              <div
                className="mui-ack-body"
                role={selectable(n) ? "button" : undefined}
                tabIndex={selectable(n) ? 0 : undefined}
                aria-pressed={selectable(n) ? selected : undefined}
                onClick={() => selectable(n) && setSelectedId(selected ? null : n.id)}
                onKeyDown={(e) => onKey(e, n)}
              >
                <div className="mui-ack-row">
                  <span className="mui-ack-label">{n.label}</span>
                  {n.status === "abandoned" && <span className="mui-ack-tag">已放弃分支</span>}
                  {n.status === "current" && <span className="mui-ack-tag current">当前</span>}
                  {n.status === "running" && <span className="mui-ack-tag running">运行中</span>}
                  <span className="mui-ack-time">{n.timeLabel}</span>
                </div>
                {n.detail && <p className="mui-ack-detail">{n.detail}</p>}
                {selected && selectable(n) && (
                  <button
                    type="button"
                    className="mui-ack-rewind"
                    onClick={(e) => {
                      e.stopPropagation();
                      rewind(n.id);
                    }}
                  >
                    回退到此处
                  </button>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const css = `
.mui-ack,.mui-ack *{box-sizing:border-box}
.mui-ack{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:16px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);animation:mui-ack-in .25s ease-out both}
@keyframes mui-ack-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-ack-head{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}
.mui-ack-title{font-weight:600}
.mui-ack-hint{font-size:12px;color:var(--mui-faint)}
.mui-ack-list{list-style:none;margin:0;padding:0}
.mui-ack-node{position:relative;display:flex;gap:12px;animation:mui-ack-in .25s ease-out both;transition:opacity .3s ease-out}
.mui-ack-node.abandoned{opacity:.45}
.mui-ack-rail{position:relative;display:flex;justify-content:center;width:20px;flex:none}
.mui-ack-rail::before{content:"";position:absolute;top:22px;bottom:-2px;width:2px;border-radius:2px;background:var(--mui-rail)}
.mui-ack-node.last .mui-ack-rail::before{display:none}
.mui-ack-node.abandoned .mui-ack-rail::before{background:repeating-linear-gradient(180deg,var(--mui-border-strong) 0 4px,transparent 4px 8px)}
.mui-ack-node.running .mui-ack-rail::before{background:var(--mui-blue)}
.mui-ack-dot{position:relative;z-index:1;display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;margin-top:9px;border-radius:50%;background:var(--mui-blue);color:#fff;flex:none;transition:background .2s ease-out}
.mui-ack-node.current .mui-ack-dot{width:20px;height:20px;margin-top:8px;background:var(--mui-bg);border:3px solid var(--mui-blue);animation:mui-ack-pulse 1.8s ease-out infinite}
@keyframes mui-ack-pulse{0%{box-shadow:0 0 0 0 rgba(47,124,246,.4)}70%{box-shadow:0 0 0 8px rgba(47,124,246,0)}100%{box-shadow:0 0 0 0 rgba(47,124,246,0)}}
.mui-ack-node.abandoned .mui-ack-dot{background:var(--mui-bg);border:2px dashed var(--mui-border-strong);color:transparent}
.mui-ack-node.running .mui-ack-dot{background:var(--mui-bg)}
.mui-ack-spinner{animation:mui-ack-spin .8s linear infinite}
@keyframes mui-ack-spin{to{transform:rotate(360deg)}}
.mui-ack-body{flex:1;min-width:0;margin:2px 0;padding:8px 10px;border-radius:10px;transition:background .15s ease-out}
.mui-ack-node.done .mui-ack-body,.mui-ack-node.current .mui-ack-body{cursor:pointer}
.mui-ack-node.done .mui-ack-body:hover,.mui-ack-node.current .mui-ack-body:hover{background:var(--mui-surface-2)}
.mui-ack-body:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-ack-node.selected .mui-ack-body{background:var(--mui-blue-soft)}
.mui-ack-row{display:flex;align-items:center;gap:8px}
.mui-ack-label{font-size:14px;font-weight:600}
.mui-ack-node.abandoned .mui-ack-label{text-decoration:line-through;text-decoration-color:var(--mui-faint)}
.mui-ack-tag{padding:0 7px;border-radius:99px;background:var(--mui-surface-2);color:var(--mui-muted);font-size:11px;font-weight:600;white-space:nowrap}
.mui-ack-tag.current{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ack-tag.running{background:var(--mui-blue-soft);color:var(--mui-blue)}
.mui-ack-time{margin-left:auto;font-family:var(--mui-mono);font-size:12px;color:var(--mui-faint);font-variant-numeric:tabular-nums;white-space:nowrap}
.mui-ack-detail{margin:2px 0 0;font-size:13px;color:var(--mui-muted);line-height:1.55}
.mui-ack-rewind{margin-top:9px;height:30px;padding:0 14px;border:0;border-radius:8px;background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;animation:mui-ack-in .2s ease-out both;transition:opacity .15s ease-out,transform .15s ease-out}
.mui-ack-rewind:hover{opacity:.85}
.mui-ack-rewind:active{transform:scale(.97)}
.mui-ack-rewind:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
`;
