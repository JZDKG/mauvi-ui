"use client";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ComponentStyles } from "./shared";

function Check() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 14L8.5 17.5L19 6.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ResultSurface({ children }: { children: ReactNode }) {
  return (
    <div className="mtr mui-anim">
      <ComponentStyles name="ticket-result-panel" css={css} />
      {children}
    </div>
  );
}
export function ReviewHeading({ title, reason, label }: { title: string; reason?: string; label?: string }) {
  return (
    <>
      <div className="mtr__ask">
        <h3 className="mtr__title" dir="auto">
          {title}
        </h3>
      </div>
      {reason && (
        <p className="mtr__why" dir="auto">
          {label && <b>{label} </b>}
          {reason}
        </p>
      )}
    </>
  );
}

export function ApproveAction({
  label,
  busy,
  disabled,
  onApprove,
}: {
  label: string;
  busy?: boolean;
  disabled?: boolean;
  onApprove: () => void;
}) {
  const [pressed, setPressed] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  function activate() {
    if (disabled || busy || pressed) return;
    setPressed(true);
    timer.current = window.setTimeout(() => setPressed(false), 560);
    onApprove();
  }
  return (
    <div className="mtr__btns">
      <button
        type="button"
        className="mtr__btn"
        data-primary=""
        data-tone="approved"
        aria-keyshortcuts="A"
        data-pressed={pressed ? "" : undefined}
        disabled={disabled}
        aria-busy={busy || undefined}
        aria-disabled={busy || undefined}
        onKeyDown={(e) => {
          if (
            e.key.toLowerCase() === "a" &&
            !e.repeat &&
            !e.ctrlKey &&
            !e.metaKey &&
            !e.altKey &&
            !e.nativeEvent.isComposing &&
            e.keyCode !== 229
          ) {
            e.preventDefault();
            e.stopPropagation();
            activate();
          }
        }}
        onClick={activate}
      >
        <Check />
        <span>{label}</span>
        <kbd className="mtr__kbd">A</kbd>
      </button>
    </div>
  );
}
export function AcceptanceReceipt({ label, transient = false }: { label: string; transient?: boolean }) {
  return (
    <div className="mtr__undo" data-decision="approved" data-transient={transient || undefined}>
      <span className="mtr__undo-text">
        <Check />
        {label}
      </span>
    </div>
  );
}

const css = `
.mtr{
 --mtr-bg:#fff;--mtr-subtle:var(--mui-muted);--mtr-ink:var(--mui-text);--mtr-on:#fcfcfc;
 --mtr-ok:#007d2ee0;--mtr-wash:#00a43319;--mtr-edge:color-mix(in srgb,#5fc88a 30%,transparent);
 --mtr-raised:0 0 0 .5px rgba(0,0,0,.08),0 1px 1px -1px rgba(0,0,0,.12),0 2px 4px rgba(0,0,0,.05);
 --mtr-key:rgba(255,255,255,.16);--mtr-key-text:rgba(255,255,255,.72);
 width:100%;position:relative;container:mtr / inline-size;
 background:var(--mtr-bg);border-radius:12px;box-shadow:var(--mui-shadow-card);
 font:var(--mui-weight-regular) 13px/20px var(--mui-reference-font);color:var(--mui-muted);text-align:left;-webkit-font-smoothing:antialiased;
}
[data-agent-tones="reference"] .mtr{--mtr-subtle:var(--mui-faint)}
:where(.dark,[data-theme="dark"]) .mtr{
 --mtr-bg:#1c1c1f;--mtr-ink:rgba(255,255,255,.92);--mtr-on:#111113;
 --mtr-ok:#5fc88a;--mtr-wash:#00f04a1f;--mtr-edge:color-mix(in srgb,#7dcf9f 36%,transparent);
 --mtr-raised:0 0 0 .5px rgba(255,255,255,.16),0 1px 3px rgba(0,0,0,.5);
 --mtr-key:rgba(0,0,0,.1);--mtr-key-text:rgba(0,0,0,.55)
}
:where(.dark,[data-theme="dark"]) [data-agent-tones="reference"] .mtr{--mtr-subtle:rgba(255,255,255,.45)}
.mtr :is(h3,p,dd,dl){padding:0;margin:0}
.mtr svg{display:block;flex:none}
.mtr__ask{display:grid;gap:4px}
.mtr .mtr__title{font:inherit;font-size:15px;font-weight:var(--mui-weight-medium);line-height:24px;color:var(--mui-strong);text-wrap:balance;overflow-wrap:anywhere}
.mtr .mtr__why{margin-top:-6px;color:var(--mtr-subtle);font-size:13px;line-height:20px;text-wrap:pretty;overflow-wrap:anywhere}
.mtr__why b{font-weight:var(--mui-weight-medium);color:var(--mui-muted)}
.mtr__btns{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0;animation:mtr-swap 220ms var(--mui-ease-glide) both}
.mtr__btn{
 display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 6px;border:0;margin:0;border-radius:6px;cursor:pointer;
 color:var(--mtr-on);background:var(--mtr-ink);box-shadow:0 1px 2px rgba(0,0,0,.16);
 font:inherit;font-weight:var(--mui-weight-medium);letter-spacing:inherit;text-align:inherit;white-space:nowrap;-webkit-tap-highlight-color:transparent;
 transition:transform 140ms,box-shadow 200ms,background-color 200ms,color 200ms,opacity 200ms
}
.mtr__btn:focus-visible{outline:2px solid var(--mui-focus);outline-offset:2px}
.mtr__btn>span{margin-right:2px}
.mtr__btn:hover:not(:disabled){box-shadow:var(--mtr-raised);background:var(--mui-strong)}
.mtr__btn:disabled{cursor:default;opacity:.45}
.mtr__btn[aria-busy=true]{cursor:wait}
.mtr__btn[data-pressed]{transform:scale(.97);background:var(--mtr-wash);box-shadow:inset 0 0 0 .5px var(--mtr-edge);color:var(--mtr-ok)}
.mtr__kbd{display:inline-grid;place-items:center;min-width:16px;height:16px;padding:0 4px;border-radius:4px;background:var(--mtr-key);color:var(--mtr-key-text);font-family:inherit;font-size:10px;font-weight:var(--mui-weight-medium);line-height:1;letter-spacing:0}
.mtr__undo{display:flex;flex:0 1 auto;align-items:center;gap:2px;min-width:0;height:28px;margin-left:auto;padding-left:4px;border-radius:6px;background:var(--mtr-bg);animation:mtr-receipt 360ms var(--mui-ease-glide) both}
.mtr__undo[data-transient]{animation:mtr-receipt 360ms var(--mui-ease-glide) both,mtr-fade 300ms ease 5700ms forwards}
.mtr__undo-text{display:inline-flex;align-items:center;gap:5px;min-width:0;overflow:hidden;font-size:12px;color:var(--mtr-subtle);white-space:nowrap;text-overflow:ellipsis}
.mtr__undo-text>svg{width:14px;height:14px;color:var(--mtr-ok)}
@keyframes mtr-swap{from{opacity:0;transform:translateY(6px)}}
@keyframes mtr-receipt{from{opacity:0;transform:translateX(8px)}}
@keyframes mtr-fade{to{opacity:0;transform:translateX(6px)}}
@container mtr (max-width:740px){.mtr__kbd{display:none}.mtr__btn{padding-right:10px}}
@container mtr (max-width:639px){
 .mtr__btns{flex:1 1 0%;flex-wrap:nowrap}
 .mtr__btns>.mtr__btn{flex:1 1 0%;justify-content:center;padding:0 8px}
 .mtr__undo[data-transient]{position:absolute;right:10px;bottom:8px;z-index:2;max-width:calc(100% - 20px)}
}
@container mtr (max-width:420px){.mtr__btn>svg{display:none}}
@media(pointer:coarse){.mtr__btn{min-height:36px;padding-right:10px}.mtr__kbd{display:none}}
`;
