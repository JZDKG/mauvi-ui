import { useState, useEffect, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import {
  QuestionStepper,
  WizardField,
  WizardOptions,
  WizardReview,
  QuestionWizard,
  type WizardOption,
  type WizardAnswer,
} from "./components/QuestionWizard";
import { useHydratedReducedMotion } from "./components/shared";

const sample = "Northwind Studio";
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 32);
const plans = (zh: boolean): WizardOption[] => [
  {
    id: "free",
    label: zh ? "免费版" : "Free",
    aside: "$0",
    description: zh ? "最多 3 名成员和 5 个项目" : "Up to 3 members and 5 projects",
  },
  {
    id: "pro",
    label: zh ? "专业版" : "Pro",
    badge: zh ? "热门" : "Popular",
    aside: zh ? "$12 / 席位" : "$12 / seat",
    description: zh ? "不限项目、访客和历史记录" : "Unlimited projects, guests and history",
  },
  {
    id: "business",
    label: zh ? "商业版" : "Business",
    aside: zh ? "$24 / 席位" : "$24 / seat",
    description: zh ? "单点登录、审计日志和优先支持" : "SSO, audit log and priority support",
  },
];

function Workspace({ zh }: { zh: boolean }) {
  const [step, setStep] = useState(0);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const custom = useRef(false);
  const [email, setEmail] = useState("");
  const [people, setPeople] = useState<string[]>([]);
  const [emailError, setEmailError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [notice, setNotice] = useState("");
  const [plan, setPlan] = useState("pro");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [manual, setManual] = useState(false);
  const [leaving, setLeaving] = useState<string>();
  const reduced = useHydratedReducedMotion();
  const nameRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (manual || reduced) return;
    let count = 0;
    const type = () => {
      const value = sample.slice(0, ++count);
      setName(value);
      setSlug(slugify(value));
      if (count < sample.length) timer = setTimeout(type, 55 + Math.random() * 45);
    };
    let timer = setTimeout(type, 650);
    return () => clearTimeout(timer);
  }, [manual, reduced]);
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => {
      setBusy(false);
      setDone(true);
    }, 1100);
    return () => clearTimeout(timer);
  }, [busy]);
  const go = (target: number) => {
    if (busy) return;
    setEditing(false);
    setStep(target);
    setNotice("");
    setAttempt(0);
    setManual(true);
  };
  const problem = !name.trim() ? (zh ? "请填写工作区名称" : "Give your workspace a name") : "";
  const badSlug = slug.length < 3 ? (zh ? "至少输入 3 个字符" : "Use at least 3 characters") : "";
  const add = (text = email) => {
    const items = text
      .trim()
      .split(/[\s,;]+/)
      .filter(Boolean);
    const next = [...people];
    for (const item of items) {
      const message = !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(item)
        ? zh
          ? "请输入有效的邮箱地址"
          : "That doesn't look like an email address"
        : next.some((v) => v.toLowerCase() === item.toLowerCase())
          ? zh
            ? "此邮箱已添加"
            : "Already on the list"
          : "";
      if (message) {
        setEmailError(message);
        setAttempt((x) => x + 1);
        emailRef.current?.focus();
        return false;
      }
      next.push(item);
    }
    setPeople(next);
    setEmailError("");
    setEmail("");
    return true;
  };
  const remove = (v: string, el: HTMLElement) => {
    if (leaving) return;
    emailRef.current?.focus();
    const clear = () => {
      setPeople((old) => old.filter((x) => x !== v));
      setLeaving(undefined);
    };
    if (reduced || !el.animate) {
      clear();
      return;
    }
    setLeaving(v);
    const anim = el.animate(
      [
        { width: el.offsetWidth + "px", transform: "none", marginRight: "0px", opacity: 1 },
        { width: "0px", transform: "scale(.85)", marginRight: "-6px", opacity: 0 },
      ],
      { duration: 240, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" },
    );
    anim.finished.then(clear, clear);
  };
  const key = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    }
    if (e.key === "Backspace" && !email && people.length) {
      const li = e.currentTarget.parentElement?.querySelector<HTMLElement>("li:last-child");
      if (li) remove(people[people.length - 1], li);
    }
  };
  useLayoutEffect(() => {
    if (!step && attempt) (problem ? nameRef : slugRef).current?.focus();
  }, [attempt]);
  const advance = () => {
    setManual(true);
    if (!step && (problem || badSlug)) {
      setAttempt((n) => n + 1);
      setNotice(problem || badSlug);

      return;
    }
    if (step === 1 && !add()) return;
    if (step === 3) {
      setBusy(true);
      return;
    }
    go(editing ? 3 : step + 1);
  };
  const restart = () => {
    setDone(false);
    setStep(0);
    setEditing(false);
    setName("");
    setSlug("");
    custom.current = false;
    setPeople([]);
    setPlan("pro");
    setEmail("");
    setEmailError("");
    setAttempt(0);
    setNotice(zh ? "全部完成" : "All done");
  };
  const options = plans(zh);
  const picked = options.find((o) => o.id === plan)!;
  const labels = zh ? ["工作区", "团队", "方案", "复核"] : ["Workspace", "Team", "Plan", "Review"];
  const titles = zh
    ? ["为工作区命名", "邀请团队成员", "选择方案", "复核并创建"]
    : ["Name your workspace", "Invite your teammates", "Pick a plan", "Review and create"];
  const hints = zh
    ? [
        "团队项目将保存在这里。",
        "他们会收到含加入链接的邮件。",
        "所有方案均可试用 14 天。",
        "之后可以在设置里修改所有信息。",
      ]
    : [
        "This is where your team's projects live.",
        "They'll get an email with a link to join.",
        "Every plan starts with a 14‑day trial.",
        "Everything can be changed later in settings.",
      ];
  const invites = zh ? `${people.length} 份邀请` : `${people.length} invite${people.length === 1 ? "" : "s"}`;
  const primary = busy
    ? zh
      ? "创建中…"
      : "Creating…"
    : step === 3
      ? zh
        ? "创建工作区"
        : "Create workspace"
      : editing
        ? zh
          ? "返回复核"
          : "Back to review"
        : zh
          ? "继续"
          : "Continue";
  const successText = zh
    ? (people.length ? invites + "已发出。" : "") + "试用期为 14 天。"
    : (people.length ? invites + (people.length === 1 ? " is" : " are") + " on the way. " : "") +
      "Your trial runs for 14 days.";
  const nameError = attempt ? problem : "",
    urlError = attempt ? badSlug : "";
  return (
    <QuestionStepper
      steps={labels}
      index={step}
      heading={done ? (zh ? name + " 已就绪" : name + " is ready") : titles[step]}
      description={done ? successText : hints[step]}
      primary={primary}
      back={zh ? "返回" : "Back"}
      busy={busy}
      invalid={!step && !!(badSlug || problem)}
      onAdvance={advance}
      onMove={go}
      complete={done}
      resetSummary={{
        heading: zh ? " 已就绪" : " is ready",
        description: zh ? "试用期为 14 天。" : "Your trial runs for 14 days.",
      }}
      notice={notice}
      zh={zh}
    >
      {done ? (
        <button type="button" className="mq-btn mq-btn-secondary" onClick={restart}>
          {zh ? "重新开始" : "Start over"}
        </button>
      ) : step === 0 ? (
        <>
          <WizardField label={zh ? "工作区名称" : "Workspace name"} error={nameError} attempt={attempt}>
            {(a) => (
              <div className="mq-input" data-invalid={!!nameError || undefined}>
                <input
                  {...a}
                  ref={nameRef}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="Acme Inc."
                  maxLength={48}
                  value={name}
                  onFocus={() => setManual(true)}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (!custom.current) setSlug(slugify(e.target.value));
                  }}
                />
              </div>
            )}
          </WizardField>
          <WizardField
            label={zh ? "工作区网址" : "Workspace URL"}
            hint={zh ? "小写字母、数字和连字符" : "Lowercase letters, numbers and dashes"}
            error={urlError}
            attempt={attempt}
          >
            {(a) => (
              <div className="mq-input" data-invalid={!!urlError || undefined}>
                <span className="mq-prefix" aria-hidden="true" title="affect.app/">
                  affect.app/
                </span>
                <input
                  {...a}
                  ref={slugRef}
                  autoComplete="off"
                  spellCheck={false}
                  placeholder="acme"
                  maxLength={32}
                  value={slug}
                  onFocus={() => setManual(true)}
                  onChange={(e) => {
                    custom.current = true;
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""));
                  }}
                />
              </div>
            )}
          </WizardField>
        </>
      ) : step === 1 ? (
        <WizardField
          label={zh ? "邮箱地址" : "Email addresses"}
          hint={zh ? "按回车或逗号添加" : "Press Enter or comma to add"}
          optional={zh ? "选填" : "Optional"}
          error={emailError}
          attempt={attempt}
        >
          {(a) => (
            <div
              className="mq-tags"
              data-invalid={!!emailError || undefined}
              onClick={() => emailRef.current?.focus()}
            >
              {!!people.length && (
                <ul className="mq-chips" aria-label={zh ? "已添加" : "Added"}>
                  {people.map((v) => (
                    <li key={v} className="mq-chip" data-leaving={v === leaving || undefined}>
                      <span className="mq-chip-text" title={v}>
                        {v}
                      </span>
                      <button
                        type="button"
                        className="mq-chip-x"
                        aria-label={(zh ? "移除 " : "Remove ") + v}
                        onClick={(e) => remove(v, e.currentTarget.parentElement!)}
                      >
                        <svg viewBox="0 0 24 24" className="mq-glyph" aria-hidden="true">
                          <path d="M7 7l10 10M17 7 7 17" />
                        </svg>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <input
                {...a}
                type="email"
                inputMode="email"
                autoComplete="off"
                spellCheck={false}
                ref={emailRef}
                className="mq-tags-input"
                placeholder={people.length ? (zh ? "继续添加" : "Add another") : "name@company.com"}
                value={email}
                onKeyDown={key}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setEmailError("");
                }}
                onPaste={(e) => {
                  const text = e.clipboardData.getData("text");
                  if (/[,;\s]/.test(text)) {
                    e.preventDefault();
                    setEmail(text);
                    add(text);
                  }
                }}
              />
            </div>
          )}
        </WizardField>
      ) : step === 2 ? (
        <WizardOptions label={labels[2]} options={options} selected={[plan]} onSelect={setPlan} />
      ) : (
        <WizardReview
          edit={zh ? "编辑" : "Edit"}
          busy={busy}
          onEdit={(i) => {
            go(i);
            setEditing(true);
          }}
          rows={[
            {
              label: labels[0],
              answer: (
                <>
                  {name}
                  <span className="mq-sub">affect.app/{slug}</span>
                </>
              ),
            },
            {
              label: zh ? "团队成员" : "Teammates",
              answer: people.length ? (
                <>
                  {zh ? (
                    invites
                  ) : (
                    <>
                      {people.length} {people.length === 1 ? "invite" : "invites"}
                    </>
                  )}
                  <span className="mq-sub">{people.join(", ")}</span>
                </>
              ) : zh ? (
                "暂时只有你"
              ) : (
                "Just you for now"
              ),
            },
            {
              label: labels[2],
              answer: (
                <>
                  {picked.label}
                  <span className="mq-muted"> · {picked.aside}</span>
                </>
              ),
            },
          ]}
        />
      )}
    </QuestionStepper>
  );
}

function RequiredQuestion({ zh, decision }: { zh: boolean; decision: boolean }) {
  const title = decision ? (zh ? "分支决策" : "Branch decision") : zh ? "规划问答" : "Plan review";
  const question = decision
    ? zh
      ? "如何处理未通过检查的分支？"
      : "How should we handle a branch that failed checks?"
    : zh
      ? "下一阶段优先完成什么？"
      : "What should we prioritize in the next phase?";
  const receipt = decision
    ? zh
      ? "已提交决策，正在恢复对应分支…"
      : "Decision received. Resuming the affected branch…"
    : zh
      ? "已回答，正在继续规划…"
      : "Answer received. Resuming the plan…";
  return (
    <>
      <QuestionWizard
        layout="stepper"
        locale={zh ? "zh" : "en"}
        title={title}
        variant={decision ? "decision" : "plan"}
        receipt={receipt}
        labels={
          decision
            ? {
                submit: zh ? "确认决策" : "Confirm decision",
                doneTitle: () => (zh ? "决策已提交" : "Decision submitted"),
              }
            : undefined
        }
        questions={[
          {
            id: decision ? "branch" : "priority",
            stepLabel: title,
            title: question,
            required: true,
            allowFreeText: true,
            options: decision
              ? [
                  { id: "fix", label: zh ? "修复后重试" : "Fix and retry" },
                  { id: "hold", label: zh ? "暂停此分支" : "Pause this branch" },
                ]
              : undefined,
          },
        ]}
        onSubmit={() => new Promise((resolve) => setTimeout(() => resolve(true), 650))}
      />
      <p className="b2-hint">
        {zh ? "必答问题。此处仅模拟提交和回执。" : "Required answer. Submission and receipt are simulated."}
      </p>
    </>
  );
}

function AgentQuestions({ zh, offline }: { zh: boolean; offline: boolean }) {
  const [retry, setRetry] = useState(false);
  const [receipt, setReceipt] = useState<WizardAnswer[]>();
  const [cancelled, setCancelled] = useState(false);
  if (cancelled)
    return (
      <button
        className="b2-restart"
        onClick={() => {
          setRetry(false);
          setReceipt(undefined);
          setCancelled(false);
        }}
      >
        {zh ? "已取消，重新提问" : "Cancelled · Ask again"}
      </button>
    );
  return (
    <>
      <QuestionWizard
        layout="stepper"
        locale={zh ? "zh" : "en"}
        title={zh ? "确认发布范围" : "Confirm release scope"}
        onCancel={() => setCancelled(true)}
        receipt={
          offline
            ? zh
              ? "已回答，任务已重新排队，请确认本机执行器正在运行。"
              : "Task requeued. Check that the local runner is online."
            : zh
              ? "已回答，正在继续执行…"
              : "Answer received. Resuming the task…"
        }
        questions={[
          {
            id: "destination",
            stepLabel: zh ? "环境" : "Target",
            title: zh ? "发布到哪个环境？" : "Where should we deploy?",
            required: true,
            options: [
              { id: "test", label: zh ? "测试环境" : "Staging", badge: zh ? "推荐" : "Recommended" },
              { id: "live", label: zh ? "生产环境" : "Production" },
            ],
          },
          {
            id: "checks",
            kind: "multi",
            stepLabel: zh ? "检查" : "Checks",
            title: zh ? "需要执行哪些检查？" : "Which checks should run?",
            description: zh ? "可多选，也可自填。" : "Select any number or write your own.",
            allowFreeText: true,
            options: [
              { id: "tests", label: zh ? "单元测试" : "Unit tests" },
              { id: "a11y", label: zh ? "无障碍检查" : "Accessibility" },
              { id: "visual", label: zh ? "视觉回归" : "Visual regression" },
            ],
          },
          {
            id: "notes",
            kind: "text",
            stepLabel: zh ? "备注" : "Notes",
            title: zh ? "还有什么需要注意？" : "Anything else to keep in mind?",
          },
        ]}
        onSubmit={async (answers) => {
          await new Promise((resolve) => setTimeout(resolve, 650));
          if (!retry && !offline) {
            setRetry(true);
            return false;
          }
          setReceipt(answers);
          return true;
        }}
      />
      <p className="b2-hint">
        {receipt
          ? zh
            ? "已收到模拟回答，未执行发布。"
            : "Answers received. No deployment was run."
          : offline
            ? zh
              ? "模拟执行器离线，提交后将显示重新排队提示。"
              : "The simulated runner is offline. Submit to see the queue receipt."
            : zh
              ? "首次提交会模拟失败，重试时保留全部回答。"
              : "The first submission fails on purpose. Retry with the same answers."}
      </p>
    </>
  );
}

export default function QuestionDemo({ zh, detail }: { zh: boolean; detail?: boolean }) {
  const [mode, setMode] = useState("workspace");
  return (
    <div className="b2-demo" data-agent-tones={!detail ? "reference" : undefined}>
      {mode === "workspace" ? (
        <Workspace zh={zh} />
      ) : mode === "plan" || mode === "decision" ? (
        <RequiredQuestion key={mode} zh={zh} decision={mode === "decision"} />
      ) : (
        <AgentQuestions key={mode} zh={zh} offline={mode === "offline"} />
      )}
      {detail && (
        <label className="b2-controls">
          {zh ? "演示场景" : "Demo scenario"}
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="workspace">{zh ? "创建工作区" : "Create workspace"}</option>
            <option value="agent">{zh ? "Mauvi · 用户提问" : "Mauvi · Questions"}</option>
            <option value="offline">{zh ? "Mauvi · 执行器离线" : "Mauvi · Offline runner"}</option>
            <option value="plan">{zh ? "Mauvi · 规划问答" : "Mauvi · Plan review"}</option>
            <option value="decision">{zh ? "Mauvi · 分支决策" : "Mauvi · Branch decision"}</option>
          </select>
        </label>
      )}
    </div>
  );
}
