import { useEffect, useRef, useState, type ReactNode } from "react";
import { ComponentStyles } from "./shared";

export interface InlineNoticeProps {
  tone?: "info" | "success" | "error";
  title?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  busy?: boolean;
}

export function InlineNotice({ tone = "info", title, children, action, busy }: InlineNoticeProps) {
  return (
    <>
      <ComponentStyles name="InlineNotice" css={css} />
      <div className="mui-inline" data-tone={tone} aria-busy={busy}>
        <div className="mui-inline-copy" role={tone === "error" ? "alert" : "status"} aria-atomic="true">
          {title != null && <strong>{title}</strong>}
          {children}
        </div>
        {action}
      </div>
    </>
  );
}

export interface ErrorNoticeProps {
  message: ReactNode;
  stale?: boolean;
  /** The host replaces this notice once its data is ready. Reject to signal a failed attempt. */
  /** Return false or reject to report a failed retry. */
  onRetry?: () => unknown;
  busy?: boolean;
  locale?: "en" | "zh";
  retryError?: ReactNode;
}

export function ErrorNotice(props: ErrorNoticeProps) {
  return <RetryNotice key={typeof props.message === "string" ? props.message : undefined} {...props} />;
}

function RetryNotice({
  message,
  stale = false,
  onRetry,
  busy = false,
  locale = "en",
  retryError,
}: ErrorNoticeProps) {
  const [phase, setPhase] = useState<"idle" | "busy" | "failed">("idle");
  const lock = useRef(false);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  const pending = busy || phase === "busy";
  const zh = locale === "zh";
  async function retry() {
    if (!onRetry || pending || lock.current) return;
    lock.current = true;
    setPhase("busy");
    try {
      const result = await onRetry();
      if (mounted.current) setPhase(result === false ? "failed" : "idle");
    } catch {
      if (mounted.current) setPhase("failed");
    } finally {
      lock.current = false;
    }
  }
  const title = stale ? (zh ? "刷新失败" : "Refresh failed") : zh ? "加载失败" : "Loading failed";
  return (
    <InlineNotice
      tone="error"
      busy={pending}
      title={title}
      action={
        onRetry && (
          <button type="button" onClick={retry} aria-disabled={pending}>
            {pending ? (zh ? "重试中…" : "Retrying…") : zh ? "重试" : "Retry"}
          </button>
        )
      }
    >
      <div>{message}</div>
      {stale && <div>{zh ? "仍显示上次成功获取的数据。" : "Showing the last available data."}</div>}
      {phase === "failed" && !busy && (
        <div>{retryError ?? (zh ? "重试失败，请稍后再试。" : "Retry failed. Please try again.")}</div>
      )}
    </InlineNotice>
  );
}

const css = `
.mui-inline{
 --notice-color:#0060e2;
 display:flex;align-items:center;justify-content:space-between;gap:10px;
 box-sizing:border-box;min-width:0;width:100%;border-radius:10px;
 padding:12px 14px;font:var(--mui-weight-regular) 13px/20px var(--mui-font);
 background:color-mix(in srgb,var(--notice-color) 4%,var(--mui-panel));
 box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--notice-color) 14%,transparent);
 color:var(--mui-muted);container-type:inline-size;
}
.mui-inline[data-tone=error]{--notice-color:#e04840}
.mui-inline[data-tone=success]{--notice-color:#168861}
.mui-inline-copy{min-width:0;overflow-wrap:anywhere}
.mui-inline-copy strong{color:var(--mui-text);display:block;font-weight:var(--mui-weight-medium)}
.mui-inline-copy strong:before{content:"";display:inline-block;vertical-align:2px;width:6px;height:6px;border-radius:50%;margin-inline-end:7px;background:var(--notice-color)}
.mui-inline>button{
 color:var(--mui-text);background:var(--mui-panel);font:var(--mui-weight-medium) 12px/18px var(--mui-font);
 border:0;box-shadow:0 0 0 .5px var(--mui-border),0 1px 2px rgba(0,0,0,.06);
 padding:4px 9px;border-radius:6px;flex:none;cursor:pointer;
 transition:box-shadow 140ms ease, transform 160ms var(--mui-ease-out)
}
.mui-inline>button:hover{box-shadow:0 0 0 .5px var(--mui-border-strong),0 1px 3px rgba(0,0,0,.1)}
.mui-inline>button:active{transform:scale(.97)}
.mui-inline>button:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mui-inline>button[aria-disabled=true]{color:var(--mui-muted);cursor:progress}
@media(prefers-reduced-motion:reduce){.mui-inline>button{transition:none}}
`;
