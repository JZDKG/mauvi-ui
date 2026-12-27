import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { muiTokens } from "./shared";
import { IconCheck, IconChevronDown } from "./icons";

export interface ComposerModel { id: string; name: string; tag?: string }
export interface ChatComposerProps {
  models?: ComposerModel[];
  /** 初始输入内容（内部 state 管理，发送后清空） */
  value?: string;
  onSend?: (text: string, modelId: string) => void;
  generating?: boolean;
  onStop?: () => void;
  onAttach?: () => void;
  /** 上下文用量 0–1 */
  contextUsed?: number;
  placeholder?: string;
}

const DEFAULT_MODELS: ComposerModel[] = [
  { id: "mauvi-pro", name: "Mauvi Pro", tag: "快速" },
  { id: "mauvi-max", name: "Mauvi Max", tag: "深度" },
  { id: "mauvi-lite", name: "Mauvi Lite", tag: "轻量" },
];

const Paperclip = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="m21.4 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48" />
  </svg>
);
const ArrowUp = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 19V5M5 12l7-7 7 7" />
  </svg>
);

export function ChatComposer({
  models = DEFAULT_MODELS, value, onSend, generating, onStop, onAttach,
  contextUsed = 0, placeholder = "给 Mauvi 发消息…（⌘/Ctrl + Enter 发送）",
}: ChatComposerProps) {
  const [text, setText] = useState(value ?? "");
  const [modelId, setModelId] = useState(models[0]?.id ?? "");
  const [menuOpen, setMenuOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const model = models.find((m) => m.id === modelId) ?? models[0];
  const used = Math.min(1, Math.max(0, contextUsed));
  const pct = Math.round(used * 100);
  const ringColor = used > 0.95 ? "var(--mui-red)" : used > 0.8 ? "var(--mui-amber)" : "var(--mui-blue)";
  const circ = 2 * Math.PI * 8;

  // textarea 自适应高度（1–6 行）
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 126)}px`;
  }, [text]);

  // 点击外部 / Esc 关闭模型菜单
  useEffect(() => {
    if (!menuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
    };
    const onKey = (e: globalThis.KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  const send = () => {
    const t = text.trim();
    if (!t || generating) return;
    onSend?.(t, model?.id ?? "");
    setText("");
  };
  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) { e.preventDefault(); send(); }
    // Enter 默认换行
  };

  return (
    <div className={`mui-anim mui-cc ${focused ? "focused" : ""}`}>
      <style>{muiTokens + css}</style>
      <textarea
        ref={areaRef}
        className="mui-cc-area"
        value={text}
        rows={1}
        placeholder={placeholder}
        aria-label="输入消息"
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      <div className="mui-cc-row">
        <button type="button" className="mui-cc-icon" aria-label="添加附件" title="添加附件" onClick={onAttach}>
          <Paperclip />
        </button>
        <div className="mui-cc-model-wrap" ref={menuRef}>
          <button
            type="button"
            className="mui-cc-model"
            aria-haspopup="listbox"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((o) => !o)}
          >
            <span>{model?.name ?? "模型"}</span>
            {model?.tag && <span className="mui-cc-tag">{model.tag}</span>}
            <IconChevronDown size={13} className={`mui-cc-chev ${menuOpen ? "open" : ""}`} />
          </button>
          {menuOpen && (
            <div className="mui-cc-menu" role="listbox" aria-label="选择模型">
              {models.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="option"
                  aria-selected={m.id === model?.id}
                  className={`mui-cc-opt ${m.id === model?.id ? "on" : ""}`}
                  onClick={() => { setModelId(m.id); setMenuOpen(false); }}
                >
                  <span className="mui-cc-opt-name">{m.name}</span>
                  {m.tag && <span className="mui-cc-tag">{m.tag}</span>}
                  <span className="mui-cc-opt-check">{m.id === model?.id && <IconCheck size={14} />}</span>
                </button>
              ))}
            </div>
          )}
        </div>
        <span className="mui-cc-spacer" />
        {text.length > 0 && <span className="mui-cc-count">{text.length}</span>}
        <span className="mui-cc-ring" title={`上下文已用 ${pct}%`} role="img" aria-label={`上下文已用 ${pct}%`}>
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden>
            <circle cx="10" cy="10" r="8" fill="none" stroke="var(--mui-border)" strokeWidth="2.4" />
            <circle
              cx="10" cy="10" r="8" fill="none" stroke={ringColor} strokeWidth="2.4" strokeLinecap="round"
              strokeDasharray={circ} strokeDashoffset={circ * (1 - used)}
              transform="rotate(-90 10 10)" className="mui-cc-ring-arc"
            />
          </svg>
          <span className="mui-cc-pct">{pct}%</span>
        </span>
        {generating ? (
          <button type="button" className="mui-cc-send stop" aria-label="停止生成" title="停止生成" onClick={onStop}>
            <span className="mui-cc-square" />
          </button>
        ) : (
          <button
            type="button"
            className="mui-cc-send"
            aria-label="发送"
            title="发送（⌘/Ctrl + Enter）"
            disabled={!text.trim()}
            onClick={send}
          ><ArrowUp /></button>
        )}
      </div>
    </div>
  );
}

const css = `
.mui-cc{border:1px solid var(--mui-border);border-radius:16px;background:var(--mui-bg);box-shadow:var(--mui-shadow);padding:12px;font:13.5px/1.5 var(--mui-font);color:var(--mui-text);transition:border-color .2s ease-out,box-shadow .2s ease-out;animation:mui-cc-in .25s ease-out both}
.mui-cc.focused{border-color:var(--mui-border-strong);box-shadow:0 2px 4px rgba(0,0,0,.05),0 8px 24px rgba(0,0,0,.07)}
@keyframes mui-cc-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-cc-area{display:block;width:100%;box-sizing:border-box;max-height:126px;padding:2px 4px;border:0;outline:none;resize:none;background:none;color:var(--mui-text);font:inherit;line-height:1.55;overflow-y:auto}
.mui-cc-area::placeholder{color:var(--mui-faint)}
.mui-cc-row{display:flex;align-items:center;gap:6px;margin-top:8px}
.mui-cc-spacer{flex:1}
.mui-cc-icon{display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:none;color:var(--mui-icon);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,transform .15s ease-out}
.mui-cc-icon:hover{background:var(--mui-surface-2);color:var(--mui-text)}
.mui-cc-icon:active{transform:scale(.97)}
.mui-cc-model-wrap{position:relative}
.mui-cc-model{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;font-weight:500;transition:background .15s ease-out,transform .15s ease-out}
.mui-cc-model:hover{background:var(--mui-surface-2)}
.mui-cc-model:active{transform:scale(.97)}
.mui-cc-tag{padding:1px 6px;border-radius:99px;background:var(--mui-blue-soft);color:var(--mui-blue);font-size:11px;font-weight:600;line-height:1.5}
.mui-cc-chev{color:var(--mui-faint);transition:transform .2s ease-out}
.mui-cc-chev.open{transform:rotate(180deg)}
.mui-cc-menu{position:absolute;bottom:calc(100% + 8px);left:0;z-index:20;min-width:196px;padding:5px;border:1px solid var(--mui-border);border-radius:12px;background:var(--mui-bg);box-shadow:var(--mui-shadow);animation:mui-cc-menu-in .18s ease-out both}
@keyframes mui-cc-menu-in{from{opacity:0;transform:translateY(4px);filter:blur(2px)}to{opacity:1;transform:none;filter:none}}
.mui-cc-opt{display:flex;align-items:center;gap:7px;width:100%;box-sizing:border-box;padding:7px 9px;border:0;border-radius:8px;background:none;color:var(--mui-text);cursor:pointer;font:inherit;font-size:13px;text-align:left;transition:background .15s ease-out}
.mui-cc-opt:hover{background:var(--mui-surface-2)}
.mui-cc-opt-name{flex:1;font-weight:500}
.mui-cc-opt-check{display:grid;place-items:center;width:16px;color:var(--mui-blue)}
.mui-cc-count{font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-faint);font-variant-numeric:tabular-nums}
.mui-cc-ring{display:inline-flex;align-items:center;gap:5px;margin:0 2px}
.mui-cc-ring-arc{transition:stroke-dashoffset .3s ease-out,stroke .2s ease-out}
.mui-cc-pct{font-family:var(--mui-mono);font-size:11.5px;color:var(--mui-muted);font-variant-numeric:tabular-nums}
.mui-cc-send{display:grid;place-items:center;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:var(--mui-primary);color:var(--mui-primary-text);cursor:pointer;transition:background .15s ease-out,color .15s ease-out,opacity .15s ease-out,transform .15s ease-out}
.mui-cc-send:hover:not(:disabled){opacity:.88}
.mui-cc-send:active:not(:disabled){transform:scale(.97)}
.mui-cc-send:disabled{background:var(--mui-surface-2);color:var(--mui-faint);cursor:default}
.mui-cc-send.stop{background:var(--mui-primary)}
.mui-cc-send.stop:hover{background:var(--mui-red);color:#fff;opacity:1}
.mui-cc-square{width:10px;height:10px;border-radius:2.5px;background:currentColor}
`;
