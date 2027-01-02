import { useLayoutEffect, useRef, useState, useId, type ReactNode } from "react";
import { ComponentStyles, useHydratedReducedMotion } from "./shared";
import { permissionModes, usePermissionHost, type PermissionHost } from "./permission-host.js";
/** 0 全自动 / 1 帮我批准 / 2 每步确认 */
export type AutonomyLevel = 0 | 1 | 2;
export interface AutonomyAction {
  id: string;
  label: string;
  /** 锁定：永远先问，不受档位影响 */
  locked?: boolean;
  /**
   * 最高允许自动档：当前档位 <= autoFrom 时自动运行。
   * 例：只读动作 autoFrom=2（每步确认下也可自动），
   * 有副作用的 autoFrom=0（仅全自动时自动）。
   */
  autoFrom?: AutonomyLevel;
  risk?: "safe" | "risky" | "destructive";
  detail?: string;
  icon?: ReactNode;
}

export interface AutonomyDialLabels {
  title?: string;
  levelFullLabel?: string;
  levelFullDesc?: string;
  levelApproveLabel?: string;
  levelApproveDesc?: string;
  levelStepLabel?: string;
  levelStepDesc?: string;
  autoColumnHeading?: string;
  askColumnHeading?: string;
  emptyColumn?: string;
  alwaysAskTag?: string;
  lockedActionAria?: (actionLabel: string) => string;
  levelChangedAnnouncement?: (dialTitle: string, levelLabel: string) => string;
  lockedNudgeAnnouncement?: (actionLabel: string) => string;
}

export interface AutonomyDialProps {
  value?: AutonomyLevel;
  onChange?: (level: AutonomyLevel) => void;
  actions?: AutonomyAction[];
  title?: string;
  labels?: AutonomyDialLabels;
  /** 0 Always ask, 1 If risky, 2 Full auto. Legacy value/onChange use the opposite order. */
  level?: AutonomyLevel;
  defaultLevel?: AutonomyLevel;
  onLevelChange?: (level: AutonomyLevel) => void;
  pinned?: readonly string[];
  defaultPinned?: readonly string[];
  onPinnedChange?: (ids: string[]) => void;
  subtitle?: string;
  className?: string;
  locale?: "zh" | "en";
  permissionHost?: PermissionHost;
}

// Outline icons: Hugeicons Free (MIT, © Hugeicons, hugeicons.com). Geometry checked against the public Autonomy Dial demo.
const icons = {
  spark: (
    <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <path
        d="M7 1.2c.4 2.9 1.9 4.4 4.8 4.8-2.9.4-4.4 1.9-4.8 4.8C6.6 7.9 5.1 6.4 2.2 6 5.1 5.6 6.6 4.1 7 1.2Z"
        fill="currentColor"
      ></path>
      <circle cx="11.6" cy="11.4" r="1.1" fill="currentColor" opacity="0.55"></circle>
    </svg>
  ),
  read: (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ color: "var(--mad-strong)" }}>
      <path d="M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.981-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.887l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952L12.21 19s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.139c-.093-.514.28-.887.747-.933zM1.936 1.035l13.31-.98c1.634-.14 2.055-.047 3.082.7l4.249 2.986c.7.513.934.653.934 1.213v16.378c0 1.026-.373 1.634-1.68 1.726l-15.458.934c-.98.047-1.448-.093-1.962-.747l-3.129-4.06c-.56-.747-.793-1.306-.793-1.96V2.667c0-.839.374-1.54 1.447-1.632z"></path>
    </svg>
  ),
  open: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 14.5V17.5M13 14.5C13 15.0523 12.5523 15.5 12 15.5C11.4477 15.5 11 15.0523 11 14.5C11 13.9477 11.4477 13.5 12 13.5C12.5523 13.5 13 13.9477 13 14.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M7.5 9V6.5C7.5 4.01472 9.51472 2 12 2C13.9593 2 15.8664 3.25221 16.5 5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M4.26781 18.8447C4.49269 20.515 5.87613 21.8235 7.55966 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.879 17.7547 20 16.6376 20 15.5C20 14.3624 19.879 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55966 9.09909C5.87613 9.17649 4.49269 10.485 4.26781 12.1553C4.12104 13.2453 4 14.3624 4 15.5C4 16.6376 4.12104 17.7547 4.26781 18.8447Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  ),
  crm: (
    <svg viewBox="0 0 24 24" fill="#FF7A59" aria-hidden="true">
      <path d="M18.164 7.93V5.084a2.198 2.198 0 001.267-1.978v-.067A2.2 2.2 0 0017.238.845h-.067a2.2 2.2 0 00-2.193 2.193v.067a2.196 2.196 0 001.252 1.973l.013.006v2.852a6.22 6.22 0 00-2.969 1.31l.012-.01-7.828-6.095A2.497 2.497 0 104.3 4.656l-.012.006 7.697 5.991a6.176 6.176 0 00-1.038 3.446c0 1.343.425 2.588 1.147 3.607l-.013-.02-2.342 2.343a1.968 1.968 0 00-.58-.095h-.002a2.033 2.033 0 102.033 2.033 1.978 1.978 0 00-.1-.595l.005.014 2.317-2.317a6.247 6.247 0 104.782-11.134l-.036-.005zm-.964 9.378a3.206 3.206 0 113.215-3.207v.002a3.206 3.206 0 01-3.207 3.207z"></path>
    </svg>
  ),
  risky: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M13.9248 21H10.0752C5.44476 21 3.12955 21 2.27636 19.4939C1.42317 17.9879 2.60736 15.9914 4.97574 11.9985L6.90057 8.75333C9.17559 4.91778 10.3131 3 12 3C13.6869 3 14.8244 4.91777 17.0994 8.75332L19.0243 11.9985C21.3926 15.9914 22.5768 17.9879 21.7236 19.4939C20.8704 21 18.5552 21 13.9248 21Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12 9V13"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12.125 16.75H12M12.25 16.75C12.25 16.8881 12.1381 17 12 17C11.8619 17 11.75 16.8881 11.75 16.75C11.75 16.6119 11.8619 16.5 12 16.5C12.1381 16.5 12.25 16.6119 12.25 16.75Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  ),
  delete: (
    <svg viewBox="0 0 24 24" fill="#1FA463" aria-hidden="true">
      <path d="M12.01 1.485c-2.082 0-3.754.02-3.743.047.01.02 1.708 3.001 3.774 6.62l3.76 6.574h3.76c2.081 0 3.753-.02 3.742-.047-.005-.02-1.708-3.001-3.775-6.62l-3.76-6.574zm-4.76 1.73a789.828 789.861 0 0 0-3.63 6.319L0 15.868l1.89 3.298 1.885 3.297 3.62-6.335 3.618-6.33-1.88-3.287C8.1 4.704 7.255 3.22 7.25 3.214zm2.259 12.653-.203.348c-.114.198-.96 1.672-1.88 3.287a423.93 423.948 0 0 1-1.698 2.97c-.01.026 3.24.042 7.222.042h7.244l1.796-3.157c.992-1.734 1.85-3.23 1.906-3.323l.104-.167h-7.249z"></path>
    </svg>
  ),
  destructive: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5.92089 5.92089C8.15836 3.68342 9.2771 2.56468 10.5857 2.19562C11.5105 1.93479 12.4895 1.93479 13.4143 2.19562C14.7229 2.56468 15.8416 3.68342 18.0791 5.92089C20.3166 8.15836 21.4353 9.2771 21.8044 10.5857C22.0652 11.5105 22.0652 12.4895 21.8044 13.4143C21.4353 14.7229 20.3166 15.8416 18.0791 18.0791C15.8416 20.3166 14.7229 21.4353 13.4143 21.8044C12.4895 22.0652 11.5105 22.0652 10.5857 21.8044C9.2771 21.4353 8.15836 20.3166 5.92089 18.0791C3.68342 15.8416 2.56468 14.7229 2.19562 13.4143C1.93479 12.4895 1.93479 11.5105 2.19562 10.5857C2.56468 9.2771 3.68342 8.15836 5.92089 5.92089Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12 8V12"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M12.125 15.75H12M12.25 15.75C12.25 15.8881 12.1381 16 12 16C11.8619 16 11.75 15.8881 11.75 15.75C11.75 15.6119 11.8619 15.5 12 15.5C12.1381 15.5 12.25 15.6119 12.25 15.75Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  ),
  spend: (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#635BFF"></rect>
      <path
        fill="#fff"
        transform="translate(5 5) scale(0.5833)"
        d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"
      ></path>
    </svg>
  ),
  closed: (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 14.5V17.5M13 14.5C13 15.0523 12.5523 15.5 12 15.5C11.4477 15.5 11 15.0523 11 14.5C11 13.9477 11.4477 13.5 12 13.5C12.5523 13.5 13 13.9477 13 14.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M16.5 9V6.5C16.5 4.01472 14.4853 2 12 2C9.51471 2 7.49999 4.01472 7.49999 6.5V9"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M4.2678 18.8447C4.49268 20.515 5.87612 21.8235 7.55965 21.9009C8.97627 21.966 10.4153 22 12 22C13.5847 22 15.0237 21.966 16.4403 21.9009C18.1239 21.8235 19.5073 20.515 19.7322 18.8447C19.8789 17.7547 20 16.6376 20 15.5C20 14.3624 19.8789 13.2453 19.7322 12.1553C19.5073 10.485 18.1239 9.17649 16.4403 9.09909C15.0237 9.03397 13.5847 9 12 9C10.4153 9 8.97627 9.03397 7.55965 9.09909C5.87612 9.17649 4.49268 10.485 4.2678 12.1553C4.12104 13.2453 3.99999 14.3624 3.99999 15.5C3.99999 16.6376 4.12104 17.7547 4.2678 18.8447Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  ),
};
function MailLogo() {
  const id = useId();
  return (
    <svg viewBox="0 0 56.4108 44.8722" fill="none" aria-hidden="true">
      <path
        d="M44.2255 5.76727H56.4051V41.0239C56.4051 43.148 54.683 44.8701 52.5589 44.8701H46.1486C45.8961 44.8701 45.646 44.8204 45.4127 44.7237C45.1794 44.6271 44.9674 44.4854 44.7888 44.3069C44.6102 44.1283 44.4686 43.9163 44.3719 43.683C44.2753 43.4497 44.2255 43.1996 44.2255 42.947V5.76727Z"
        fill={`url(#${id}-0)`}
      ></path>
      <path
        d="M12.1796 5.76727H0V41.0239C0 43.148 1.72213 44.8701 3.84618 44.8701H10.2565C10.509 44.8701 10.7591 44.8204 10.9924 44.7237C11.2257 44.6271 11.4377 44.4854 11.6163 44.3069C11.7949 44.1283 11.9365 43.9163 12.0332 43.683C12.1298 43.4497 12.1796 43.1996 12.1796 42.947V5.76727Z"
        fill="#FC413D"
      ></path>
      <path
        d="M10.0085 1.42778C7.43377 -0.736342 3.5924 -0.403647 1.42828 2.17105C-0.735843 4.74543 -0.403148 8.58681 2.17155 10.7512L26.5557 31.2479C27.0178 31.6362 27.602 31.8492 28.2056 31.8492C28.8091 31.8492 29.3934 31.6362 29.8554 31.2479L54.2396 10.7509C56.814 8.58681 57.1467 4.74543 54.9825 2.17073C52.8184 -0.403648 48.977 -0.736342 46.4027 1.42778L28.2054 16.724L10.0085 1.42778Z"
        fill={`url(#${id}-1)`}
      ></path>
      <defs>
        <linearGradient
          id={id + "-0"}
          x1="50.3153"
          y1="5.76727"
          x2="50.3153"
          y2="44.8701"
          gradientUnits="userSpaceOnUse"
        >
          <stop stopColor="#60D673"></stop>
          <stop offset="0.17" stopColor="#42C868"></stop>
          <stop offset="0.39" stopColor="#0EBC5F"></stop>
          <stop offset="0.62" stopColor="#00A9BB"></stop>
          <stop offset="0.86" stopColor="#3C90FF"></stop>
          <stop offset="1" stopColor="#3186FF"></stop>
        </linearGradient>
        <linearGradient
          id={id + "-1"}
          x1="6.04194e-05"
          y1="6.45153"
          x2="56.4107"
          y2="6.45153"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.08" stopColor="#FF63A0"></stop>
          <stop offset="0.3" stopColor="#FC413D"></stop>
          <stop offset="0.5" stopColor="#FC413D"></stop>
          <stop offset="0.65" stopColor="#FC413D"></stop>
          <stop offset="0.72" stopColor="#FC5C30"></stop>
          <stop offset="0.86" stopColor="#FEB10C"></stop>
          <stop offset="0.91" stopColor="#FEC700"></stop>
          <stop offset="0.96" stopColor="#FFDB0F"></stop>
        </linearGradient>
      </defs>
    </svg>
  );
}
function sampleActions(zh: boolean): AutonomyAction[] {
  return [
    { id: "read", label: zh ? "读取文件和文档" : "Read files and docs", risk: "safe", icon: icons.read },
    { id: "draft", label: zh ? "起草邮件" : "Draft emails", risk: "safe", icon: <MailLogo /> },
    { id: "crm", label: zh ? "更新客户记录" : "Update CRM records", risk: "risky", icon: icons.crm },
    { id: "send", label: zh ? "发送邮件" : "Send emails", risk: "risky", icon: <MailLogo /> },
    { id: "delete", label: zh ? "删除文件" : "Delete files", risk: "destructive", icon: icons.delete },
    { id: "spend", label: zh ? "支付款项" : "Spend money", risk: "destructive", icon: icons.spend },
  ];
}

function reverse(level: AutonomyLevel): AutonomyLevel {
  return level === 1 ? 1 : level === 0 ? 2 : 0;
}
export function asksFirst(action: AutonomyAction, level: AutonomyLevel, pinned: readonly string[] = []) {
  if (action.locked || pinned.includes(action.id)) return true;
  if (action.autoFrom !== undefined) return reverse(level) > action.autoFrom;
  return level === 0 || (level === 1 && action.risk !== "safe");
}

function Count({ value }: { value: number }) {
  const [last, remember] = useState<{ value: number; dir?: string }>({ value });
  if (last.value !== value) remember({ value, dir: value > last.value ? "up" : "down" });
  return (
    <span className="mad-count">
      <span key={value} className="mad-roll" data-dir={last.dir}>
        {value}
      </span>
    </span>
  );
}

function useRowMotion(order: string) {
  const card = useRef<HTMLDivElement>(null);
  const previous = useRef<{ height: number; tops: Map<string, number> } | null>(null);
  const reduced = useHydratedReducedMotion();
  useLayoutEffect(() => {
    const el = card.current!;
    const rows = Array.from(el.querySelectorAll<HTMLElement>("[data-action-id]"));
    const height = el.offsetHeight;
    const origin = el.getBoundingClientRect().top;
    const tops = new Map(
      rows.map((row) => [row.dataset.actionId!, row.getBoundingClientRect().top - origin]),
    );
    const before = previous.current;
    previous.current = { height, tops };
    if (!before || reduced || !el.animate) return;
    const options = { duration: 420, easing: "cubic-bezier(.4,0,.2,1)" };
    const running: Animation[] = [];
    if (before.height !== height)
      running.push(el.animate([{ height: before.height + "px" }, { height: height + "px" }], options));
    let delay = 0;
    for (const row of rows) {
      const key = row.dataset.actionId!;
      const delta = (before.tops.get(key) ?? tops.get(key)!) - tops.get(key)!;
      if (Math.abs(delta) < 0.5) continue;
      running.push(
        row.animate(
          [
            { transform: "translateY(" + delta + "px)", zIndex: 2 },
            { transform: "none", zIndex: 2 },
          ],
          { ...options, fill: "backwards", delay },
        ),
      );
      delay += 20;
    }
    return () => running.forEach((a) => a.cancel());
  }, [order, reduced]);
  return card;
}

export function AutonomyDial(p: AutonomyDialProps) {
  const id = useId(),
    zh = p.locale === "zh",
    l = p.labels ?? {};
  const host = usePermissionHost(p.permissionHost, zh);
  const [choice, setChoice] = useState<AutonomyLevel>(p.defaultLevel ?? 1);
  const [locks, setLocks] = useState<readonly string[]>(p.defaultPinned ?? (p.actions ? [] : ["spend"]));
  const [notice, notify] = useState("");
  const level = p.permissionHost
    ? (host.effective ?? 0)
    : (p.level ?? (p.value === undefined ? choice : reverse(p.value)));
  const pinned = p.pinned ?? locks;
  const actions = p.actions ?? sampleActions(zh);
  const title = p.title ?? l.title ?? (zh ? "销售助手" : "Sales agent");
  const sub = p.subtitle ?? (zh ? "无需询问即可执行的操作" : "What it may do without asking you");
  const levels = [
    l.levelStepLabel ?? (zh ? "始终询问" : "Always ask"),
    l.levelApproveLabel ?? (zh ? "有风险时" : "If risky"),
    l.levelFullLabel ?? (zh ? "全自动" : "Full auto"),
  ];
  const hints = [
    l.levelStepDesc ?? (zh ? "每项操作都需确认" : "Nothing happens without your OK"),
    l.levelApproveDesc ??
      (zh ? "安全操作自动执行，有风险时询问" : "Safe actions run, risky ones wait for you"),
    l.levelFullDesc ?? (zh ? "除锁定项外均可自动执行" : "Everything runs, except what you locked"),
  ];
  const groups: [AutonomyAction[], AutonomyAction[]] = [[], []];
  for (const action of actions) groups[host.loading || asksFirst(action, level, pinned) ? 1 : 0].push(action);
  const card = useRowMotion(JSON.stringify(groups.map((g) => g.map((a) => [a.id, !!a.detail]))));
  function select(next: AutonomyLevel) {
    if (host.pending || host.loading || next === level) return;
    notify("");
    if (p.permissionHost) {
      void host.select(permissionModes[next]);
      return;
    }
    if (p.level === undefined && p.value === undefined) setChoice(next);
    p.onChange?.(reverse(next));
    p.onLevelChange?.(next);
  }
  function toggle(a: AutonomyAction) {
    if (a.locked) {
      notify(
        l.lockedNudgeAnnouncement?.(a.label) ??
          (zh ? "此操作必须确认" : "This action always requires approval"),
      );
      return;
    }
    const next = pinned.includes(a.id) ? pinned.filter((k) => k !== a.id) : [...pinned, a.id];
    notify("");
    if (!p.pinned) setLocks(next);
    p.onPinnedChange?.(next);
  }
  const info = host.status || host.block || notice;
  return (
    <div
      className={"mad mui-anim " + (p.className ?? "")}
      data-level={host.loading ? undefined : level}
      onKeyDown={(e) => {
        if (e.key === "Escape" && host.pending) {
          host.cancel();
          e.stopPropagation();
        }
      }}
    >
      <ComponentStyles name="AutonomyDial" css={css} />
      <div className="mad-card" ref={card}>
        <header className="mad-head">
          <span className="mad-spark">{icons.spark}</span>
          <span className="mad-heading">
            <span className="mad-title" dir="auto" title={title}>
              {title}
            </span>
            <span className="mad-sub" dir="auto" title={sub}>
              {sub}
            </span>
          </span>
        </header>
        <div className="mad-levels">
          <div
            className="mad-segmented"
            role="radiogroup"
            aria-label={zh ? "自主程度" : "Autonomy"}
            aria-describedby={id + "-hint"}
          >
            {([0, 1, 2] as const).map((i) => (
              <button
                key={i}
                type="button"
                className="mad-level"
                data-level={i}
                role="radio"
                aria-checked={!host.loading && level === i}
                aria-disabled={host.loading || !!host.pending || (i === 2 && !!host.block) || undefined}
                aria-busy={host.pending === permissionModes[i] || undefined}
                tabIndex={i === level ? 0 : -1}
                onClick={() => select(i)}
                onKeyDown={(e) => {
                  const step = ["ArrowLeft", "ArrowUp"].includes(e.key)
                    ? -1
                    : ["ArrowRight", "ArrowDown"].includes(e.key)
                      ? 1
                      : 0;
                  if (!step && e.key !== "End" && e.key !== "Home") return;
                  e.preventDefault();
                  const next = (step ? (i + 3 + step) % 3 : e.key === "Home" ? 0 : 2) as AutonomyLevel;
                  e.currentTarget.parentElement
                    ?.querySelectorAll("button")
                    [next]?.focus({ preventScroll: true });
                  select(next);
                }}
              >
                {levels[i]}
              </button>
            ))}
          </div>
          <span className="mad-sr" id={id + "-hint"}>
            {host.loading ? host.block : hints[level]}
          </span>
        </div>
        {info && (
          <div className="mad-feedback" role="status">
            {info}
            {host.pending && (
              <button type="button" onClick={host.cancel}>
                {zh ? "取消" : "Cancel"}
              </button>
            )}
          </div>
        )}
        <div className="mad-groups">
          {groups.map((items, g) => (
            <section key={g} className="mad-group mui-ad-col" aria-labelledby={id + g}>
              <h4 className="mad-group-head" id={id + g}>
                {g
                  ? (l.askColumnHeading ?? (zh ? "先询问你" : "Asks you first"))
                  : (l.autoColumnHeading ?? (zh ? "自动执行" : "Runs on its own"))}
                <Count value={items.length} />
              </h4>
              <ul className="mad-list">
                {!items.length && (
                  <li className="mad-empty">
                    {l.emptyColumn ??
                      (g
                        ? zh
                          ? "全部自动执行"
                          : "The agent runs everything itself"
                        : zh
                          ? "每项操作都等你确认"
                          : "Every action waits for you")}
                  </li>
                )}
                {items.map((a) => {
                  const locked = !!a.locked || pinned.includes(a.id);
                  const risk = a.risk;
                  const pinText = locked
                    ? zh
                      ? "始终询问，点击解锁"
                      : "Always asks – click to follow the dial again"
                    : zh
                      ? "无论档位如何，始终询问"
                      : "Always ask, whatever the dial says";
                  return (
                    <li
                      className="mad-row mui-ad-chip"
                      data-asks={g ? "" : undefined}
                      key={a.id}
                      data-action-id={a.id}
                    >
                      <span className="mad-icon">{a.icon ?? icons.read}</span>
                      <span className="mad-name">
                        <span className="mad-line">
                          <span className="mad-label" dir="auto" title={a.label}>
                            {a.label}
                          </span>
                          {risk && risk !== "safe" && (
                            <span className="mad-risk" data-risk={risk}>
                              {icons[risk]}
                              {risk === "risky" ? (zh ? "有风险" : "Risky") : zh ? "破坏性" : "Destructive"}
                            </span>
                          )}
                        </span>
                        {a.detail && (
                          <span className="mad-detail" dir="auto" title={a.detail}>
                            {a.detail}
                          </span>
                        )}
                      </span>
                      <button
                        type="button"
                        className="mad-pin"
                        aria-pressed={locked}
                        aria-disabled={a.locked || undefined}
                        title={a.locked ? (l.alwaysAskTag ?? (zh ? "始终询问" : "Always ask")) : pinText}
                        aria-label={
                          a.locked
                            ? (l.lockedActionAria?.(a.label) ??
                              a.label + (zh ? "，始终询问" : ": always ask"))
                            : locked
                              ? a.label + (zh ? "，始终询问，解锁" : ": always asks – unlock")
                              : (zh ? "始终询问：" : "Always ask before: ") + a.label
                        }
                        onClick={() => toggle(a)}
                      >
                        {locked ? icons.closed : icons.open}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
      </div>
      <span className="mad-sr" aria-live="polite">
        {host.loading
          ? host.block
          : (l.levelChangedAnnouncement?.(title, levels[level]) ??
            (zh
              ? levels[level] + "，自动执行 " + groups[0].length + " 项，先询问 " + groups[1].length + " 项"
              : levels[level] + ": " + groups[0].length + " on its own, " + groups[1].length + " ask first"))}
      </span>
    </div>
  );
}

const css = `
.mad { --mad-card: #ffffff;
 --mad-strong: #000000;
 --mad-ink: rgba(0, 0, 0, 0.88);
 --mad-text: rgba(0, 0, 0, 0.61);
 --mad-muted: rgba(0, 0, 0, 0.45);
 --mad-faint: rgba(0, 0, 0, 0.27);
 --mad-icon: rgba(0, 0, 0, 0.447);
 --mad-line: rgba(0, 0, 0, 0.06);
 --mad-wash: rgba(0, 0, 0, 0.03);
 --mad-fill: rgba(0, 0, 0, 0.06);
 --mad-accent: rgba(0, 96, 226, 0.765);
 --mad-brand-bg: #008ff519;
 --mad-brand-fg: #006dcbf2;
 --mad-warn-bg: #ff9c0029;
 --mad-warn-fg: #b25e00;
 --mad-danger-bg: #f52b0018;
 --mad-danger-fg: #d72400da;
 --mad-amber: #b25e00;
 --mad-red: #d72400da;
 --mad-focus: rgba(0, 96, 226, 0.7);
 --mad-shadow: 0 0 0 0.5px rgba(0, 0, 0, 0.06), 0 1px 1px -1px rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.05);
 --mad-ease: cubic-bezier(0.32, 0.72, 0.24, 1); position: relative; box-sizing: border-box; width: 100%; max-width: 400px; container-type: inline-size; font-family: "Inter", "InterVariable", ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; font-size: 13px; font-weight: 400; line-height: 20px; color: var(--mad-text); text-align: left; -webkit-font-smoothing: antialiased; }
.mad *, .mad ::before, .mad ::after { box-sizing: border-box; }
:where(.mad) button { margin: 0px; padding: 0px; border: 0px; background: none; font: inherit; color: inherit; text-align: inherit; cursor: pointer; -webkit-tap-highlight-color: transparent; }
.mad button:focus-visible { outline: 2px solid var(--mad-focus); outline-offset: 2px; }
.mad ul { margin: 0px; padding: 0px; list-style: none; }
.mad h4 { margin: 0px; }
.mad svg { display: block; flex: 0 0 auto; }
.mad-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.mad-card { overflow: hidden; border-radius: 10px; background: var(--mad-card); box-shadow: var(--mad-shadow); }
.mad-head { display: flex; align-items: center; gap: 10px; padding: 16px 16px 0px; }
.mad-spark { display: grid; flex: 0 0 auto; place-items: center; width: 16px; color: var(--mad-accent); }
.mad-heading { display: grid; min-width: 0px; }
.mad-title { overflow: hidden; font-weight: 500; color: var(--mad-strong); white-space: nowrap; text-overflow: ellipsis; }
.mad-sub { overflow: hidden; font-size: 12px; line-height: 16px; color: var(--mad-muted); white-space: nowrap; text-overflow: ellipsis; }
.mad-levels { padding: 16px 16px 18px; }
.mad-segmented { position: relative; display: flex; gap: 8px; }
.mad-level { position: relative; flex: 1 1 0%; padding: 3px 8px; border-radius: calc(5px + 1px); background: var(--mad-fill); font-size: 12px; font-weight: 500; line-height: 18px; color: var(--mad-text); white-space: nowrap; transition: color 180ms, background-color 180ms, box-shadow 180ms; text-align: center !important; }
.mad-level[aria-checked="true"] { background: var(--mad-card); box-shadow: var(--mad-shadow); color: var(--mad-strong); }
.mad-level[aria-checked="false"]:hover { background: rgba(0, 0, 0, 0.08); color: var(--mad-ink); }
.mad-groups { display: grid; gap: 14px; padding: 14px 10px 12px; border-top: 0.5px solid var(--mad-line); }
.mad-group-head { display: flex; align-items: center; gap: 6px; font-size: 12px; font-weight: 400; line-height: 16px; color: var(--mad-muted); margin: 0px 6px 4px !important; }
.mad-count { display: grid; place-items: center; min-width: 16px; height: 16px; padding: 0px 4px; overflow: hidden; border-radius: calc(5px - 1px); background: var(--mad-card); box-shadow: var(--mad-shadow); font-size: 10px; font-weight: 500; line-height: 16px; color: var(--mad-text); font-variant-numeric: tabular-nums; }
.mad-roll { display: block; }
.mad-roll[data-dir="up"] { animation: mad-roll-up 360ms var(--mad-ease) both; }
.mad-roll[data-dir="down"] { animation: mad-roll-down 360ms var(--mad-ease) both; }
.mad-list { display: grid; }
.mad-row { position: relative; display: flex; align-items: center; gap: 12px; min-height: 30px; padding: 0px 4px 0px 6px; border-radius: calc(5px + 1px); background: var(--mad-card); transition: background-color 160ms; }
.mad-row:hover { background: var(--mad-wash); }
.mad-icon { display: grid; flex: 0 0 auto; place-items: center; width: 16px; height: 16px; color: var(--mad-icon); }
.mad-icon > svg { width: 16px; height: 16px; }
.mad-icon { overflow: hidden; }
.mad-icon > img { display: block; width: 16px; height: 16px; object-fit: contain; }
.mad-name { display: grid; flex: 1 1 0%; min-width: 0px; }
.mad-label { overflow: hidden; color: var(--mad-ink); white-space: nowrap; text-overflow: ellipsis; }
.mad-detail { overflow: hidden; font-size: 12px; line-height: 16px; color: var(--mad-muted); white-space: nowrap; text-overflow: ellipsis; }
.mad-line { display: flex; align-items: center; gap: 8px; min-width: 0px; }
.mad-risk { display: inline-flex; flex: 0 0 auto; align-items: center; gap: 3px; height: 18px; padding: 0px 6px 0px 4px; border-radius: calc(5px - 1px); background: var(--mad-warn-bg); font-size: 11px; font-weight: 500; line-height: 16px; color: var(--mad-warn-fg); }
.mad-risk > svg { width: 12px; height: 12px; }
.mad-risk[data-risk="destructive"] { background: var(--mad-danger-bg); color: var(--mad-danger-fg); }
.mad-pin { display: grid; flex: 0 0 auto; place-items: center; width: 28px; height: 28px; border-radius: calc(5px + 1px); color: var(--mad-faint); opacity: 0; transition: opacity 160ms, color 160ms, background-color 160ms; }
.mad-row:hover .mad-pin, .mad-pin:focus-visible, .mad-pin[aria-pressed="true"] { opacity: 1; }
.mad-pin:hover { background: var(--mad-fill); color: var(--mad-ink); }
.mad-pin[aria-pressed="true"] { color: var(--mad-icon); }
.mad-empty { display: flex; align-items: center; justify-content: center; min-height: 30px; margin: 2px 0px; padding: 6px 10px; border-radius: calc(5px + 1px); background: var(--mad-wash); font-size: 12px; line-height: 16px; color: var(--mad-muted); text-align: center; }
@keyframes mad-roll-up {
  0% { opacity: 0; transform: translateY(70%); }
}
@keyframes mad-roll-down {
  0% { opacity: 0; transform: translateY(-70%); }
}
@container (max-width: 340px) {
  .mad-detail { display: none; }
  .mad-segmented { gap: 4px; }
  .mad-level { padding: 4px 6px; font-size: 12px; }
}
@media (hover: none) {
  .mad-pin { opacity: 1; }
}
@media (pointer: coarse) {
  .mad-level { padding: 8px 10px; }
  .mad-pin { width: 34px; height: 34px; }
  .mad-row { min-height: 44px; }
}
@media (prefers-reduced-motion: reduce) {
  .mad *, .mad ::before, .mad ::after { animation: auto ease 0s 1 normal none running none !important; transition: none !important; }
}
:where(.dark, [data-theme="dark"]) .mad-level[aria-checked="false"]:hover { background: rgba(255, 255, 255, 0.11); }
:where(.dark, [data-theme="dark"]) .mad { --mad-card: #1c1c1f;
 --mad-strong: #ffffff;
 --mad-ink: rgba(255, 255, 255, 0.9);
 --mad-text: rgba(255, 255, 255, 0.62);
 --mad-muted: rgba(255, 255, 255, 0.45);
 --mad-faint: rgba(255, 255, 255, 0.28);
 --mad-icon: rgba(255, 255, 255, 0.5);
 --mad-line: rgba(255, 255, 255, 0.08);
 --mad-wash: rgba(255, 255, 255, 0.04);
 --mad-fill: rgba(255, 255, 255, 0.08);
 --mad-accent: #4fb0fe;
 --mad-brand-bg: #0077ff3a;
 --mad-brand-fg: #70b8ff;
 --mad-warn-bg: #fb6a0025;
 --mad-warn-fg: #ffb35c;
 --mad-danger-bg: #ff35232b;
 --mad-danger-fg: #ff8a7a;
 --mad-amber: #ffb35c;
 --mad-red: #ff8a7a;
 --mad-focus: rgba(77, 141, 255, 0.8);
 --mad-shadow: 0 0 0 0.5px rgba(255, 255, 255, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.4); }

.mad-feedback{padding:0 16px 12px;font-size:12px;overflow-wrap:anywhere}
.mad-feedback button{color:var(--mad-accent);margin-left:8px}
.mad [aria-disabled=true]{cursor:not-allowed}
.mad-level[aria-disabled=true]:not([aria-checked=true]){opacity:.55}
.mad:not([data-agent-tones=reference] *){--mad-muted:#686868;--mad-warn-fg:#914800;--mad-danger-fg:#bd260b}
:where(.dark,[data-theme=dark]) .mad:not([data-agent-tones=reference] *){--mad-muted:#aaa;--mad-warn-fg:#ffb35c;--mad-danger-fg:#ff8a7a}
`;
