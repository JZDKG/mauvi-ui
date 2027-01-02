import {
  useState,
  useRef,
  useId,
  useEffect,
  useLayoutEffect,
  type ReactNode,
  type CSSProperties,
  type KeyboardEvent,
} from "react";
import { EffortControl } from "./effort-control.js";
import { useHydratedReducedMotion } from "./shared";
import type { ModelOption, ModelPickerProps } from "./ModelPicker.js";

const bulb = (
  <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="M5.3 10.6h3.4M5.8 12.3h2.4M7 1.7a3.9 3.9 0 0 0-2.3 7c.4.3.6.7.6 1.1v.1h3.4v-.1c0-.4.2-.8.6-1.1A3.9 3.9 0 0 0 7 1.7Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    ></path>
  </svg>
);
const chevron = (
  <svg className="mmp__chevron" width="14" height="14" viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="m3 4.5 3 3 3-3"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    ></path>
  </svg>
);
const check = (
  <svg className="mmp__check" width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <path
      d="m3.4 7.3 2.4 2.4 4.8-5.2"
      stroke="currentColor"
      strokeWidth="1.3"
      strokeLinecap="round"
      strokeLinejoin="round"
    ></path>
  </svg>
);
const spark = (
  <svg viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path d="M6 1.5 7.1 4.9 10.5 6 7.1 7.1 6 10.5 4.9 7.1 1.5 6 4.9 4.9Z" fill="currentColor"></path>
  </svg>
);
const world = (
  <svg width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
    <circle
      cx="7"
      cy="7"
      r="5.3"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    ></circle>
    <path
      d="M1.9 7h10.2M7 1.7c1.4 1.5 2 3.3 2 5.3s-.6 3.8-2 5.3c-1.4-1.5-2-3.3-2-5.3s.6-3.8 2-5.3Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    ></path>
  </svg>
);
const defaults: ModelOption[] = [
  {
    id: "opus",
    name: "Opus 5.5",
    desc: "Hardest problems",
    ratings: { speed: 2, quality: 5, cost: 5 },
    latencyMs: 2100,
    pricePerM: 25,
  },
  {
    id: "sonnet",
    name: "Sonnet 5.5",
    desc: "Everyday work",
    ratings: { speed: 4, quality: 4, cost: 3 },
    latencyMs: 900,
    pricePerM: 15,
  },
  {
    id: "haiku",
    name: "Haiku 5.5",
    desc: "Quick and light",
    ratings: { speed: 5, quality: 3, cost: 1 },
    latencyMs: 400,
    pricePerM: 4,
  },
  { id: "auto", name: "Auto", desc: "Picks per message", icon: spark },
];
function useSetting<T>(
  value: T | undefined,
  initial: T,
  onChange?: (next: T) => void,
): [T, (next: T) => void] {
  const [local, set] = useState(initial);
  return [
    value ?? local,
    (next) => {
      if (value === undefined) set(next);
      onChange?.(next);
    },
  ];
}

function Swap({ token, children }: { token: string; children: ReactNode }) {
  const reduce = useHydratedReducedMotion();
  const previous = useRef({ token, children });
  const [out, fade] = useState<ReactNode>(null);
  useLayoutEffect(() => {
    if (previous.current.token !== token && !reduce) fade(previous.current.children);
    previous.current = { token, children };
  });
  useEffect(() => {
    if (!out) return;
    const timer = window.setTimeout(() => fade(null), 260);
    return () => clearTimeout(timer);
  }, [out, token]);
  return (
    <span className="mmp__swap">
      {out && (
        <span className="mmp__swap-item" data-out="" aria-hidden>
          {out}
        </span>
      )}
      <span key={token} className="mmp__swap-item" dir="auto">
        {children}
      </span>
    </span>
  );
}

function useRoll(target: number) {
  const reduce = useHydratedReducedMotion();
  const [value, update] = useState(target);
  const last = useRef(target);
  useLayoutEffect(() => {
    const start = last.current;
    if (reduce || start === target) {
      last.current = target;
      update(target);
      return;
    }
    const t0 = performance.now();
    let frame: number;
    function step(t: number) {
      const progress = Math.min(1, Math.max(0, (t - t0) / 560));
      last.current = start + (target - start) * (1 - (1 - progress) ** 4);
      update(last.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target, reduce]);
  return reduce ? target : value;
}

function Caption({
  model,
  webHint,
  multiplier,
  open,
}: {
  model?: ModelOption;
  webHint: string;
  multiplier: number;
  open: boolean;
}) {
  const seconds = ((model?.latencyMs ?? 0) * multiplier) / 1000;
  const price = model?.pricePerM ?? 0;
  const time = useRoll(seconds),
    cost = useRoll(price);
  const metrics = model?.latencyMs !== undefined && model?.pricePerM !== undefined;
  const hint = webHint || (metrics ? "" : model?.desc || model?.name || "");
  const message =
    webHint ||
    (!model
      ? ""
      : model.name +
        ": " +
        (hint ||
          "about " +
            (Math.round(seconds * 10) / 10).toFixed(1) +
            "s to the first token, $" +
            price +
            " per million tokens"));
  return (
    <div className="mmp__foot">
      <span className="mmp__caption" aria-hidden>
        <Swap token={hint || "metrics"}>
          {hint || (
            <>
              <span>
                ~<b>{time.toFixed(1)}s</b> first token
              </span>
              <span className="mmp__dot"> · </span>
              <span>
                <b>{"$" + Math.round(cost)}</b> / M tokens
              </span>
            </>
          )}
        </Swap>
      </span>
      <span className="mmp__keys" aria-hidden>
        <kbd>↑↓</kbd>
        <kbd>↵</kbd>
      </span>
      <span className="mmp__sr" aria-live="polite">
        {open ? message : ""}
      </span>
    </div>
  );
}

function Strength({ ratings }: Pick<ModelOption, "ratings">) {
  if (!ratings)
    return (
      <span aria-hidden className="mmp__varies">
        Varies
      </span>
    );
  return (
    <span className="mmp__bars" aria-hidden>
      {[ratings.speed, ratings.quality, ratings.cost].map((score, c) => (
        <span className="mmp__meter" style={{ "--c": c } as CSSProperties} key={c}>
          {[0, 1, 2, 3, 4].map((s) => (
            <span
              key={s}
              className="mmp__seg"
              data-on={s < score ? "" : undefined}
              style={{ "--s": s } as CSSProperties}
            />
          ))}
        </span>
      ))}
    </span>
  );
}
function Glyph({ model }: { model?: ModelOption }) {
  return (
    <span className="mmp__glyph" aria-hidden>
      {model?.icon ?? model?.name.charAt(0).toUpperCase()}
    </span>
  );
}

export function ModelMenu(props: ModelPickerProps) {
  const { models = defaults, labels, disabled, align = "start", side = "bottom" } = props;
  const [open, show] = useSetting(props.open, props.defaultOpen ?? false, props.onOpenChange);
  const [value, choose] = useSetting(
    props.value,
    props.defaultValue ?? models.find((x) => !x.disabled)?.id ?? "",
    props.onChange,
  );
  const [thinking, think] = useSetting(
    props.thinking,
    props.defaultThinking ?? false,
    props.onThinkingChange,
  );
  const [web, setWeb] = useSetting(props.webSearch, props.defaultWebSearch ?? false, props.onWebSearchChange);
  const [effort, setEffort] = useSetting(props.effort, props.defaultEffort ?? "medium", props.onEffortChange);
  const id = useId(),
    root = useRef<HTMLDivElement>(null),
    trigger = useRef<HTMLButtonElement>(null),
    list = useRef<HTMLDivElement>(null);
  const current = models.find((x) => x.id === value) ?? models.find((x) => !x.disabled);
  const [active, move] = useState(current?.id);
  const [pointing, point] = useState(false),
    [hoverWeb, webTip] = useState(false);
  const focused = models.find((m) => m.id === active && !m.disabled) ?? current;
  const lit = pointing ? focused : current;
  const isOpen = open && !disabled;
  const optId = (n: number) => id + "-opt-" + n;
  const focusList = useRef(false);
  function close(restore = true) {
    show(false);
    webTip(false);
    if (restore) trigger.current?.focus({ preventScroll: true });
  }
  function expand() {
    move(current?.id);
    point(false);
    focusList.current = true;
    show(true);
  }
  useLayoutEffect(() => {
    if (isOpen && focusList.current) {
      focusList.current = false;
      requestAnimationFrame(() => list.current?.focus({ preventScroll: true }));
    }
    if (isOpen && focused) {
      const box = list.current!,
        node = box.children[models.indexOf(focused)] as HTMLElement;
      if (node && node.offsetTop < box.scrollTop) box.scrollTop = node.offsetTop;
      else if (node && node.offsetTop + node.offsetHeight > box.scrollTop + box.clientHeight)
        box.scrollTop = node.offsetTop + node.offsetHeight - box.clientHeight;
    }
  }, [isOpen, focused, models]);
  useEffect(() => {
    if (!isOpen) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) close(false);
    };
    const escape = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented) {
        e.preventDefault();
        close();
      }
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", escape);
    };
  });
  function pick(model?: ModelOption) {
    if (!model || model.disabled) return;
    choose(model.id);
    move(model.id);
    point(false);
    close();
  }
  function navigate(e: KeyboardEvent) {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      pick(focused);
      return;
    }
    const enabled = models.filter((m) => !m.disabled);
    if (!enabled.length || !["Home", "End", "ArrowDown", "ArrowUp"].includes(e.key)) return;
    e.preventDefault();
    const i = focused ? enabled.indexOf(focused) : 0;
    const next =
      e.key === "Home"
        ? 0
        : e.key === "End"
          ? enabled.length - 1
          : (i + (e.key === "ArrowDown" ? 1 : -1) + enabled.length) % enabled.length;
    move(enabled[next].id);
    point(true);
  }
  const name = current?.name ?? labels?.placeholder ?? "Select model";
  return (
    <div className="mmp" data-align={align} data-side={side} data-open={isOpen ? "" : undefined} ref={root}>
      <button
        ref={trigger}
        type="button"
        disabled={disabled}
        className="mmp__trigger"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls={id}
        aria-label={"Model: " + name + (thinking ? ", extended thinking" : "")}
        onClick={() => (isOpen ? close() : expand())}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            if (isOpen) list.current?.focus();
            else expand();
          }
        }}
      >
        <Glyph model={current} />
        <span className="mmp__name" title={name}>
          <Swap token={name}>{name}</Swap>
        </span>
        <span className="mmp__flag" aria-hidden data-on={thinking ? "" : undefined}>
          <span>{bulb}</span>
        </span>
        {chevron}
      </button>
      <div id={id} className="mmp__pop" role="dialog" aria-label="Model settings" inert={!isOpen}>
        <div className="mmp__card">
          <div className="mmp__head" aria-hidden>
            <span>Model</span>
            <span className="mmp__cols">
              <span>Speed</span>
              <span>Quality</span>
              <span>Cost</span>
            </span>
          </div>
          <div
            ref={list}
            className="mmp__list"
            role="listbox"
            aria-label={labels?.listboxAria ?? "Model"}
            tabIndex={0}
            aria-activedescendant={isOpen && focused ? optId(models.indexOf(focused)) : undefined}
            data-pointing={pointing ? "" : undefined}
            onKeyDown={navigate}
            onPointerLeave={() => point(false)}
          >
            {models.map((model, i) => {
              const stats = model.ratings;
              const label =
                model.name +
                (model.desc ? ", " + model.desc : "") +
                (stats
                  ? ". Speed " + stats.speed + ", quality " + stats.quality + ", cost " + stats.cost + " of 5"
                  : "");
              return (
                <div
                  key={model.id}
                  role="option"
                  aria-selected={current === model}
                  aria-disabled={model.disabled || undefined}
                  id={optId(i)}
                  aria-label={label}
                  className="mmp__option"
                  data-active={focused === model ? "" : undefined}
                  data-lit={lit === model ? "" : undefined}
                  onPointerMove={() => {
                    if (!model.disabled) {
                      move(model.id);
                      point(true);
                    }
                  }}
                  onClick={() => pick(model)}
                >
                  <Glyph model={model} />
                  <span className="mmp__text">
                    <span className="mmp__title">
                      <span className="mmp__title-name" dir="auto" title={model.name}>
                        {model.name}
                      </span>
                      {model === current && check}
                    </span>
                    {model.desc && (
                      <span className="mmp__desc" dir="auto" title={model.desc}>
                        {model.desc}
                      </span>
                    )}
                  </span>
                  <Strength ratings={stats} />
                </div>
              );
            })}
            {!models.length && (
              <div className="mmp__empty">{labels?.emptyModels ?? "No models available"}</div>
            )}
          </div>
          <div className="mmp__settings">
            <button
              type="button"
              role="switch"
              aria-checked={thinking}
              className="mmp__toggle"
              onClick={() => think(!thinking)}
            >
              <span className="mmp__toggle-icon">{bulb}</span>
              <span className="mmp__toggle-label">{labels?.thinking ?? "Extended thinking"}</span>
              <span className="mmp__switch" aria-hidden />
            </button>
            <div className="mmp__fold" data-open={thinking ? "" : undefined} inert={!thinking}>
              <div className="mmp__clip">
                <EffortControl
                  value={effort}
                  labels={{ title: labels?.effort }}
                  levels={["low", "medium", "high"].map((k) => ({
                    id: k,
                    label: labels?.[k as typeof effort] ?? k[0].toUpperCase() + k.slice(1),
                  }))}
                  onChange={(k) => setEffort(k as typeof effort)}
                />
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={web}
              className="mmp__toggle"
              onClick={() => setWeb(!web)}
              onPointerEnter={() => webTip(true)}
              onPointerLeave={() => webTip(false)}
            >
              <span className="mmp__toggle-icon">{world}</span>
              <span className="mmp__toggle-label">{labels?.webSearch ?? "Web search"}</span>
              <span className="mmp__switch" aria-hidden />
            </button>
          </div>
        </div>
        <Caption
          open={!!isOpen}
          model={lit}
          multiplier={thinking ? { low: 1.6, medium: 2.5, high: 4 }[effort] : 1}
          webHint={
            hoverWeb
              ? web
                ? "Looks things up on the web when it helps"
                : "Answers from what it already knows"
              : ""
          }
        />
      </div>
    </div>
  );
}
