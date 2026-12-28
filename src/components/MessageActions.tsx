import { useEffect, useId, useRef, useState, type ReactNode, type Ref } from "react";
import { muiTokens } from "./shared";
import {
  IconCheck, IconChevronLeft, IconChevronRight, IconCopy, IconRefresh,
  IconShare, IconThumbDown, IconThumbUp,
} from "./icons";

export interface MessageActionsProps {
  text?: string;
  /** 版本总数；重生成后内部递增 */
  versions?: number;
  feedbackOptions?: string[];
  onRegenerate?: () => void;
  onFeedback?: (kind: "up" | "down") => void;
  onFeedbackSubmit?: (reasons: string[]) => void;
  onVersionChange?: (index: number) => void;
  onShare?: () => void;
  /** 重生成时父级可据此淡出正文 */
  onRegeneratingChange?: (busy: boolean) => void;
}

function ActionBtn({
  tip, onClick, active, ok, fail, pressed, busy, expanded, controls, children, label, btnRef, tipHidden, onTipReset, onTipDismiss,
}: {
  tip: string;
  onClick?: () => void;
  active?: boolean;
  ok?: boolean;
  fail?: boolean;
  pressed?: boolean;
  busy?: boolean;
  expanded?: boolean;
  controls?: string;
  children: ReactNode;
  label: string;
  btnRef?: Ref<HTMLButtonElement>;
  tipHidden?: boolean;
  onTipReset?: () => void;
  onTipDismiss?: () => void;
}) {
  return (
    <button
      ref={btnRef}
      type="button"
      className={`mui-ma-btn ${active ? "active" : ""} ${ok ? "ok" : ""} ${fail ? "fail" : ""} ${tipHidden ? "tip-hidden" : ""}`}
      onClick={onClick}
      onMouseEnter={onTipReset}
      onMouseLeave={onTipReset}
      onFocus={onTipReset}
      onBlur={onTipReset}
      onKeyDown={(e) => {
        if (e.key === "Escape") onTipDismiss?.();
      }}
      aria-label={label}
      aria-pressed={pressed}
      aria-expanded={expanded}
      aria-controls={controls}
      aria-busy={busy || undefined}
      aria-disabled={busy || undefined}
    >
      {children}
      <span className="mui-ma-tip" aria-hidden="true">{tip}</span>
    </button>
  );
}

export function MessageActions({
  text = "", versions = 1,
  feedbackOptions = ["不准确", "太啰嗦", "没答到点上", "格式不好"],
  onRegenerate, onFeedback, onFeedbackSubmit, onVersionChange, onShare, onRegeneratingChange,
}: MessageActionsProps) {
  const safeVersions = Math.max(1, Number.isFinite(versions) ? Math.floor(versions) : 1);
  const [copyState, setCopyState] = useState<"idle" | "ok" | "fail">("idle");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<"up" | "down" | null>(null);
  const [showChips, setShowChips] = useState(false);
  const [reasons, setReasons] = useState<string[]>([]);
  const [sent, setSent] = useState(false);
  const [total, setTotal] = useState(safeVersions);
  const [ver, setVer] = useState(safeVersions - 1);
  const [statusMsg, setStatusMsg] = useState("");
  const [tipHidden, setTipHidden] = useState(false);
  const totalRef = useRef(safeVersions);
  const mountedRef = useRef(true);
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const regenTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sentTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const downBtnRef = useRef<HTMLButtonElement>(null);
  const chipsRef = useRef<HTMLDivElement>(null);
  const chipsId = useId();

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
      if (regenTimerRef.current) clearTimeout(regenTimerRef.current);
      if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    };
  }, []);

  useEffect(() => {
    totalRef.current = safeVersions;
    setTotal(safeVersions);
    setVer((v) => Math.min(safeVersions - 1, Math.max(0, v)));
  }, [safeVersions]);

  const copy = async () => {
    let ok = false;
    try {
      await navigator.clipboard.writeText(text);
      ok = true;
    } catch {
      ok = false;
    }
    if (!mountedRef.current) return;
    setCopyState(ok ? "ok" : "fail");
    setStatusMsg(ok ? "已复制" : "复制失败");
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      copyTimerRef.current = null;
      if (mountedRef.current) {
        setCopyState("idle");
        setStatusMsg("");
      }
    }, 1500);
  };
  const regen = () => {
    if (busy) return;
    setBusy(true);
    setStatusMsg("正在重新生成");
    onRegeneratingChange?.(true);
    onRegenerate?.();
    if (regenTimerRef.current) clearTimeout(regenTimerRef.current);
    regenTimerRef.current = setTimeout(() => {
      regenTimerRef.current = null;
      if (!mountedRef.current) return;
      const nextVer = totalRef.current;
      totalRef.current = nextVer + 1;
      setBusy(false);
      setTotal(nextVer + 1);
      setVer(nextVer);
      setStatusMsg(`已生成第 ${nextVer + 1} 版，共 ${nextVer + 1} 版`);
      onRegeneratingChange?.(false);
      onVersionChange?.(nextVer);
    }, 1100);
  };
  const vote = (kind: "up" | "down") => {
    const next = feedback === kind ? null : kind;
    setFeedback(next);
    setShowChips(next === "down");
    if (next !== "down") {
      if (sentTimerRef.current) { clearTimeout(sentTimerRef.current); sentTimerRef.current = null; }
      setReasons([]);
      setSent(false);
    }
    onFeedback?.(kind);
  };
  const move = (d: number) => {
    const next = Math.min(total - 1, Math.max(0, ver + d));
    if (next === ver) return;
    setVer(next);
    setStatusMsg(`第 ${next + 1} 版，共 ${total} 版`);
    onVersionChange?.(next);
  };
  const toggleReason = (r: string) =>
    setReasons((list) => (list.includes(r) ? list.filter((x) => x !== r) : [...list, r]));
  const submit = () => {
    const hadFocus = !!chipsRef.current?.contains(document.activeElement);
    onFeedbackSubmit?.(reasons);
    setSent(true);
    setStatusMsg("谢谢反馈");
    if (hadFocus) downBtnRef.current?.focus();
    if (sentTimerRef.current) clearTimeout(sentTimerRef.current);
    sentTimerRef.current = setTimeout(() => {
      sentTimerRef.current = null;
      if (!mountedRef.current) return;
      setShowChips(false);
      setSent(false);
      setReasons([]);
    }, 1200);
  };

  const copyTip = copyState === "ok" ? "已复制" : copyState === "fail" ? "复制失败" : "复制";
  const tipProps = {
    tipHidden,
    onTipReset: () => setTipHidden(false),
    onTipDismiss: () => setTipHidden(true),
  };

  return (
    <div className="mui-anim mui-ma-wrap">
      <style>{muiTokens + css}</style>
      <div className="mui-ma" role="toolbar" aria-label="消息操作">
        <ActionBtn tip={copyTip} label="复制" ok={copyState === "ok"} fail={copyState === "fail"} onClick={copy} {...tipProps}>
          {copyState === "ok" ? <IconCheck size={14} /> : <IconCopy size={14} />}
        </ActionBtn>
        <span className="mui-ma-sr" role="status" aria-live="polite">
          {statusMsg}
        </span>
        <ActionBtn tip="重新生成" label="重新生成" busy={busy} onClick={regen} {...tipProps}>
          <IconRefresh size={14} className={busy ? "mui-ma-spin" : ""} />
        </ActionBtn>
        <ActionBtn tip="有帮助" label="有帮助" active={feedback === "up"} pressed={feedback === "up"} onClick={() => vote("up")} {...tipProps}>
          <IconThumbUp size={14} />
        </ActionBtn>
        <ActionBtn
          btnRef={downBtnRef}
          tip="没帮助"
          label="没帮助"
          active={feedback === "down"}
          pressed={feedback === "down"}
          expanded={showChips}
          controls={chipsId}
          onClick={() => vote("down")}
          {...tipProps}
        >
          <IconThumbDown size={14} />
        </ActionBtn>
        <ActionBtn tip="分享" label="分享" onClick={onShare} {...tipProps}>
          <IconShare size={14} />
        </ActionBtn>
        {total > 1 && (
          <span className="mui-ma-ver">
            <button type="button" onClick={() => move(-1)} disabled={ver === 0} aria-label="上一版">
              <IconChevronLeft size={13} />
            </button>
            <span className="mui-ma-ver-num">{ver + 1}/{total}</span>
            <button type="button" onClick={() => move(1)} disabled={ver === total - 1} aria-label="下一版">
              <IconChevronRight size={13} />
            </button>
          </span>
        )}
      </div>
      <div id={chipsId} ref={chipsRef} className={`mui-ma-chips ${showChips ? "open" : ""}`} inert={!showChips}>
        <div className="mui-ma-chips-inner">
          {sent ? (
            <span className="mui-ma-sent" role="status"><IconCheck size={13} /> 谢谢反馈</span>
          ) : (
            <>
              {feedbackOptions.map((r, i) => (
                <button
                  key={`${r}-${i}`}
                  type="button"
                  aria-pressed={reasons.includes(r)}
                  className={`mui-ma-chip ${reasons.includes(r) ? "on" : ""}`}
                  onClick={() => toggleReason(r)}
                >
                  {r}
                </button>
              ))}
              <button type="button" className="mui-ma-send" onClick={submit}>Send</button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const css = `
.mui-ma-wrap,.mui-ma-wrap *{box-sizing:border-box}
.mui-ma-wrap{font:13px/1.5 var(--mui-font);color:var(--mui-muted)}
.mui-ma{display:flex;align-items:center;gap:6px;height:36px}
.mui-ma-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
.mui-ma-btn{position:relative;display:grid;place-items:center;min-width:26px;min-height:26px;padding:3px;border:0;border-radius:7px;background:none;color:var(--mui-icon);cursor:pointer;font:inherit;transition:color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-ma-btn:hover{color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ma-btn:active{transform:scale(.97)}
.mui-ma-btn:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ma-btn[aria-disabled="true"]{cursor:default;opacity:.6}
.mui-ma-btn[aria-disabled="true"]:hover{color:var(--mui-icon);background:none}
.mui-ma-btn[aria-disabled="true"]:active{transform:none}
.mui-ma-btn.active{color:var(--mui-text)}
.mui-ma-btn.active svg{fill:currentColor}
.mui-ma-btn.ok{color:var(--mui-green)}
.mui-ma-btn.fail{color:var(--mui-red)}
.mui-ma-tip{position:absolute;bottom:calc(100% + 7px);left:50%;transform:translate(-50%,2px);padding:3px 8px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);box-shadow:var(--mui-shadow);color:var(--mui-text);font-size:11px;line-height:1.4;white-space:nowrap;opacity:0;pointer-events:none;transition:opacity .15s ease-out,transform .15s ease-out;z-index:5}
.mui-ma-tip::after{content:"";position:absolute;left:0;right:0;top:100%;height:9px}
.mui-ma-btn:not(.tip-hidden):hover .mui-ma-tip,.mui-ma-btn:not(.tip-hidden):focus-visible .mui-ma-tip,.mui-ma-tip:hover{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.mui-ma-btn.tip-hidden .mui-ma-tip{opacity:0;pointer-events:none}
.mui-ma-spin{animation:mui-rot .8s linear infinite}
@keyframes mui-rot{to{transform:rotate(360deg)}}
.mui-ma-ver{display:inline-flex;align-items:center;gap:2px;margin-left:4px;font-size:12px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-ma-ver-num{min-width:26px;text-align:center}
.mui-ma-ver button{display:grid;place-items:center;min-width:24px;min-height:24px;padding:2px;border:0;background:none;color:var(--mui-icon);cursor:pointer;border-radius:6px;transition:color .15s ease-out,background .15s ease-out,transform .15s ease-out}
.mui-ma-ver button:hover:not(:disabled){color:var(--mui-text);background:var(--mui-surface-2)}
.mui-ma-ver button:active:not(:disabled){transform:scale(.97)}
.mui-ma-ver button:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-ma-ver button:disabled{opacity:.3;cursor:default}
.mui-ma-chips{display:grid;grid-template-rows:0fr;opacity:0;transition:grid-template-rows .22s ease-out,opacity .18s ease-out}
.mui-ma-chips.open{grid-template-rows:1fr;opacity:1}
.mui-ma-chips-inner{overflow:hidden;min-height:0;display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.mui-ma-chips.open .mui-ma-chips-inner{padding:4px 0 10px}
.mui-ma-chip{height:28px;padding:0 11px;border-radius:7px;border:1px solid var(--mui-border);background:var(--mui-bg);color:var(--mui-muted);cursor:pointer;font:inherit;font-size:12.5px;transition:background .15s ease-out,color .15s ease-out,border-color .15s ease-out,transform .15s ease-out}
.mui-ma-chip:hover{color:var(--mui-text);border-color:var(--mui-border-strong);background:var(--mui-surface)}
.mui-ma-chip:focus-visible{outline:2px solid var(--mui-blue);outline-offset:1px}
.mui-ma-chip:active{transform:scale(.97)}
.mui-ma-chip.on{background:var(--mui-surface-2);color:var(--mui-text);border-color:var(--mui-border-strong);font-weight:600}
.mui-ma-send{height:28px;padding:0 14px;border-radius:7px;border:1px solid var(--mui-primary);background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;font:inherit;font-size:12.5px;font-weight:600;transition:opacity .15s ease-out,transform .15s ease-out}
.mui-ma-send:hover{opacity:.88}
.mui-ma-send:active{transform:scale(.97)}
.mui-ma-send:focus-visible{outline:2px solid var(--mui-blue);outline-offset:2px}
.mui-ma-sent{display:inline-flex;align-items:center;gap:5px;color:var(--mui-green-text);font-size:12.5px;font-weight:600;animation:mui-ma-in .2s ease-out both}
@keyframes mui-ma-in{from{opacity:0;transform:translateY(3px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion: reduce){
  .mui-ma-spin,.mui-ma-sent{animation:none}
  .mui-ma-chips,.mui-ma-tip,.mui-ma-btn,.mui-ma-chip,.mui-ma-send,.mui-ma-ver button{transition:none}
  .mui-ma-tip{transform:translate(-50%,0)}
}
`;
