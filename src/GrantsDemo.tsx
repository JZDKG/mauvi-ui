import { useMemo, useState, useRef, useEffect, useId } from "react";
import {
  SessionGrants,
  PermissionRequest,
  type PermissionRequestProps,
  type PermissionDecision,
  type PermissionScope,
} from "./components/SessionGrants";
import { useHydratedReducedMotion } from "./components/shared";

function changes(add: number, del: number) {
  return (
    <>
      <span style={{ color: "var(--msc-ok-fg)" }}>+{add}</span>{" "}
      <span style={{ color: "var(--msc-danger-fg)" }}>−{del}</span>
    </>
  );
}
function examples(zh: boolean): PermissionRequestProps[] {
  const recipients = ["anna.berg@northwind.com", "j.chen@lumen.io", "maria@acme-retail.co"];
  return [
    {
      agent: { name: "Coder", avatar: <CoderIcon /> },
      action: zh ? "推送到 main" : "push to main",
      target: "acme/web",
      toolIcon: <GitHubIcon />,
      reason: zh
        ? "结账测试不稳定的问题已修复，通过了评审和全部 214 项检查。"
        : "The fix for the flaky checkout test passed review and all 214 checks.",
      preview: [
        { id: "cart", icon: <FileIcon />, label: "src/checkout/cart.ts", meta: changes(12, 4) },
        { id: "spec", icon: <FileIcon />, label: "tests/checkout.spec.ts", meta: changes(31, 2) },
        {
          id: "deploy",
          icon: <LaunchIcon />,
          label: zh ? "合并后部署至生产环境" : "Deploys to production after the merge",
        },
      ],
    },
    {
      agent: { name: zh ? "销售助手" : "Sales agent", avatar: <SalesIcon /> },
      action: zh ? "发送 40 封邮件" : "send 40 emails",
      target: zh ? "Gmail · 发送给客户" : "Gmail · to customers",
      toolIcon: <GmailIcon />,
      reason: zh
        ? "跟进上周开始试用后未再次登录的客户。"
        : "Follow-ups for everyone who started a trial last week and hasn't logged in since.",
      previewTitle: zh ? "收件人" : "Recipients",
      preview: Array.from({ length: 40 }, (_, i) => ({
        id: String(i),
        icon: <PersonIcon />,
        label: recipients[i] ?? "customer" + (i + 1) + "@example.com",
        meta:
          i < 3 ? (zh ? (i ? "周六到期" : "周五到期") : i ? "Trial ends Sat" : "Trial ends Fri") : undefined,
      })),
    },
    {
      agent: { name: zh ? "运营助手" : "Ops agent", avatar: <OpsIcon /> },
      action: zh ? "退款 $240" : "refund $240",
      target: zh ? "Stripe · 正式环境" : "Stripe · live mode",
      toolIcon: <StripeIcon />,
      risk: "destructive",
      reason: zh
        ? "今天上午结账服务中断后，两笔订单被重复扣款。"
        : "Two orders were charged twice after the checkout outage this morning.",
      previewTitle: zh ? "退款" : "Refunds",
      preview: ["#4821 · Lena Fischer", "#4822 · Tom Okafor"].map((id) => ({
        id,
        icon: <OrderIcon />,
        label: (zh ? "订单 " : "Order ") + id,
        meta: "$120.00",
      })),
    },
  ];
}

// Only the self-contained demo advances the clock and simulates decisions.
const speed = 600;
const advanceAfter = 4700;
const answerAfter = 2900;
function Sequence({ zh }: { zh: boolean }) {
  const reduced = useHydratedReducedMotion();
  const [manual, stop] = useState(false);
  const [step, advance] = useState(0);
  const index = step % 3;
  const [scopes, choose] = useState<Record<number, PermissionScope>>({});
  const [results, decide] = useState<Record<number, PermissionDecision | null>>({});
  const [now, setNow] = useState<number>();
  const timed = Object.values(results).find((d) => d?.allow && d.scope === "timed");
  useEffect(() => {
    if (!timed) return;
    const start = Date.now(),
      tick = () => setNow(timed.at + (Date.now() - start) * speed);
    tick();
    const timer = window.setInterval(tick, 100);
    return () => window.clearInterval(timer);
  }, [timed]);
  const started = index === 1 ? timed?.at : undefined;
  const simulated = useRef(now);
  useEffect(() => {
    simulated.current = now;
  }, [now]);
  useEffect(() => {
    if (reduced || manual) return;
    const scopeTimer = index === 0 ? window.setTimeout(() => choose({ 0: "timed" }), 1500) : undefined;
    const answer = window.setTimeout(() => {
      const at = simulated.current ?? Date.now();
      decide((r) => ({
        ...r,
        [index]: {
          allow: index !== 1,
          at,
          scope: index === 0 ? "timed" : "once",
          until: index === 0 ? at + 3600000 : undefined,
        },
      }));
    }, answerAfter);
    const next = window.setTimeout(() => {
      if (index === 1) {
        // The demo clock stops when the first timed card leaves the stack.
        const elapsed = 2 * advanceAfter - answerAfter;
        setNow((t) => (started !== undefined ? started + elapsed * speed : t));
        decide((r) => ({ 1: r[1] }));
      }
      if (index === 2) {
        choose({});
        decide({});
        setNow(undefined);
      }
      advance(step + 1);
    }, advanceAfter);
    return () => {
      clearTimeout(scopeTimer);
      clearTimeout(answer);
      clearTimeout(next);
    };
  }, [reduced, manual, step, index, started]);
  const data = useMemo(() => examples(zh), [zh]);
  return (
    <div className="b4-demo" onPointerDownCapture={() => stop(true)} onKeyDownCapture={() => stop(true)}>
      {(index ? [index - 1, index] : [0]).map((i) => (
        <div key={step - index + i} className="b4-run" data-past={index !== i ? "" : undefined}>
          <PermissionRequest
            {...data[i]}
            locale={zh ? "zh" : "en"}
            scope={scopes[i] ?? "once"}
            decision={results[i] ?? null}
            now={now}
            onScopeChange={(s) => {
              stop(true);
              choose({ ...scopes, [i]: s });
            }}
            onDecisionChange={(d) => {
              stop(true);
              decide({ ...results, [i]: d });
            }}
          />
        </div>
      ))}
    </div>
  );
}

const grants = [
  { id: "files", label: "Read workspace files", zh: "读取工作区文件", grantKey: "fs.read:workspace/src/**" },
  { id: "checks", label: "Run project checks", zh: "运行项目检查", grantKey: "shell:npm run check" },
  {
    id: "issues",
    label: "View repository issues",
    zh: "查看仓库议题",
    grantKey: "mcp:github:list_issues:acme/web",
  },
];
function SessionExample({ zh, fail }: { zh: boolean; fail: boolean }) {
  const first = useRef(fail);
  const [items, setItems] = useState(grants);
  if (!items.length)
    return (
      <p className="b4-hint">
        {zh ? "已撤销全部授权，清单已隐藏。" : "All grants revoked. The list is hidden."}
      </p>
    );
  return (
    <SessionGrants
      defaultOpen
      locale={zh ? "zh" : "en"}
      grants={items.map((g) => ({ ...g, label: zh ? g.zh : g.label }))}
      onRevoke={async (key) => {
        await new Promise((resolve) => setTimeout(resolve, 600));
        if (first.current) {
          first.current = false;
          return false;
        }
        setItems((rows) => rows.filter((g) => g.grantKey !== key));
        return true;
      }}
    />
  );
}
export default function GrantsDemo({ zh, detail, list }: { zh: boolean; detail?: boolean; list?: boolean }) {
  const [mode, setMode] = useState(list ? "session" : "reference");
  const [run, reset] = useState(0);
  const content =
    mode === "reference" ? (
      <Sequence key={run} zh={zh} />
    ) : mode === "sales" || mode === "refund" ? (
      <PermissionRequest
        key={mode + run}
        {...examples(zh)[mode === "sales" ? 1 : 2]}
        onDecisionChange={() => true}
        locale={zh ? "zh" : "en"}
      />
    ) : (
      <SessionExample key={mode + run} zh={zh} fail={mode === "retry"} />
    );
  if (!detail) return content;
  return (
    <div className="b4-wrap">
      {content}
      <div className="b4-controls">
        <label>
          {zh ? "演示场景" : "Demo scenario"}{" "}
          <select value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="reference">{zh ? "授权申请与到期" : "Permission request"}</option>
            <option value="sales">{zh ? "邮件收件人" : "Email recipients"}</option>
            <option value="refund">{zh ? "破坏性操作" : "Destructive action"}</option>
            <option value="session">{zh ? "Mauvi · 会话授权" : "Mauvi · Session grants"}</option>
            <option value="retry">{zh ? "Mauvi · 撤销失败与重试" : "Mauvi · Retry revoke"}</option>
          </select>
        </label>
        <button type="button" onClick={() => reset(run + 1)}>
          {zh ? "重播" : "Replay"}
        </button>
      </div>
    </div>
  );
}

// Outline icons: Hugeicons Free (MIT, © Hugeicons, hugeicons.com).
function CoderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ color: "var(--msc-strong)" }}>
      <path d="M22.2819 9.8211a5.9847 5.9847 0 0 0-.5157-4.9108 6.0462 6.0462 0 0 0-6.5098-2.9A6.0651 6.0651 0 0 0 4.9807 4.1818a5.9847 5.9847 0 0 0-3.9977 2.9 6.0462 6.0462 0 0 0 .7427 7.0966 5.98 5.98 0 0 0 .511 4.9107 6.051 6.051 0 0 0 6.5146 2.9001A5.9847 5.9847 0 0 0 13.2599 24a6.0557 6.0557 0 0 0 5.7718-4.2058 5.9894 5.9894 0 0 0 3.9977-2.9001 6.0557 6.0557 0 0 0-.7475-7.0729zm-9.022 12.6081a4.4755 4.4755 0 0 1-2.8764-1.0408l.1419-.0804 4.7783-2.7582a.7948.7948 0 0 0 .3927-.6813v-6.7369l2.02 1.1686a.071.071 0 0 1 .038.052v5.5826a4.504 4.504 0 0 1-4.4945 4.4944zm-9.6607-4.1254a4.4708 4.4708 0 0 1-.5346-3.0137l.142.0852 4.783 2.7582a.7712.7712 0 0 0 .7806 0l5.8428-3.3685v2.3324a.0804.0804 0 0 1-.0332.0615L9.74 19.9502a4.4992 4.4992 0 0 1-6.1408-1.6464zM2.3408 7.8956a4.485 4.485 0 0 1 2.3655-1.9728V11.6a.7664.7664 0 0 0 .3879.6765l5.8144 3.3543-2.0201 1.1685a.0757.0757 0 0 1-.071 0l-4.8303-2.7865A4.504 4.504 0 0 1 2.3408 7.872zm16.5963 3.8558L13.1038 8.364 15.1192 7.2a.0757.0757 0 0 1 .071 0l4.8303 2.7913a4.4944 4.4944 0 0 1-.6765 8.1042v-5.6772a.79.79 0 0 0-.407-.667zm2.0107-3.0231l-.142-.0852-4.7735-2.7818a.7759.7759 0 0 0-.7854 0L9.409 9.2297V6.8974a.0662.0662 0 0 1 .0284-.0615l4.8303-2.7866a4.4992 4.4992 0 0 1 6.6802 4.66zM8.3065 12.863l-2.02-1.1638a.0804.0804 0 0 1-.038-.0567V6.0742a4.4992 4.4992 0 0 1 7.3757-3.4537l-.142.0805L8.704 5.459a.7948.7948 0 0 0-.3927.6813zm1.0976-2.3654l2.602-1.4998 2.6069 1.4998v2.9994l-2.5974 1.4997-2.6067-1.4997Z"></path>
    </svg>
  );
}
function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" style={{ color: "var(--msc-strong)" }}>
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path>
    </svg>
  );
}
function FileIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 12.0001V8.00008C4 5.17166 4 3.75744 4.87868 2.87876C5.75736 2.00008 7.17157 2.00008 10 2.00008H14C16.8284 2.00008 18.2426 2.00008 19.1213 2.87876C20 3.75744 20 5.17166 20 8.00008V16.0001C20 18.8285 20 20.2427 19.1213 21.1214C18.2426 22.0001 16.8284 22.0001 14 22.0001H10C7.17157 22.0001 5.75736 22.0001 4.87868 21.1214C4 20.2427 4 18.8285 4 16.0001V12.0001Z"
        stroke="currentColor"
        strokeWidth="1.5"
      ></path>
      <path d="M8 7H16M8 12H16M8 17H12" stroke="currentColor" strokeLinecap="round" strokeWidth="1.5"></path>
    </svg>
  );
}
function LaunchIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12.9998 17L11.9998 21L9.99977 19L6.99977 17L4.99977 15L2.99977 12L6.99977 11M14.9998 6.50009C16.9998 4.50009 18.9998 3.00009 20.9998 3.00009C20.9998 5.00009 19.4998 7.00009 17.4998 9.00009C16.4998 10.0001 14.5998 12.4001 12.9998 13.0001L11.4998 13.5001L10.4998 12.5001L10.9998 11.0001C11.5998 9.40009 13.9998 7.50009 14.9998 6.50009Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
function SalesIcon() {
  return (
    <svg viewBox="0 0 1200 1200" aria-hidden="true">
      <path
        fill="#D97757"
        d="M 233.959793 800.214905 L 468.644287 668.536987 L 472.590637 657.100647 L 468.644287 650.738403 L 457.208069 650.738403 L 417.986633 648.322144 L 283.892639 644.69812 L 167.597321 639.865845 L 54.926208 633.825623 L 26.577238 627.785339 L 3.3e-05 592.751709 L 2.73832 575.27533 L 26.577238 559.248352 L 60.724873 562.228149 L 136.187973 567.382629 L 249.422867 575.194763 L 331.570496 580.026978 L 453.261841 592.671082 L 472.590637 592.671082 L 475.328857 584.859009 L 468.724915 580.026978 L 463.570557 575.194763 L 346.389313 495.785217 L 219.543671 411.865906 L 153.100723 363.543762 L 117.181267 339.060425 L 99.060455 316.107361 L 91.248367 266.01355 L 123.865784 230.093994 L 167.677887 233.073853 L 178.872513 236.053772 L 223.248367 270.201477 L 318.040283 343.570496 L 441.825592 434.738342 L 459.946411 449.798706 L 467.194672 444.64447 L 468.080597 441.020203 L 459.946411 427.409485 L 392.617493 305.718323 L 320.778564 181.932983 L 288.80542 130.630859 L 280.348999 99.865845 C 277.369171 87.221436 275.194641 76.590698 275.194641 63.624268 L 312.322174 13.20813 L 332.8591 6.604126 L 382.389313 13.20813 L 403.248352 31.328979 L 434.013519 101.71814 L 483.865753 212.537048 L 561.181274 363.221497 L 583.812134 407.919434 L 595.892639 449.315491 L 600.40271 461.959839 L 608.214783 461.959839 L 608.214783 454.711609 L 614.577271 369.825623 L 626.335632 265.61084 L 637.771851 131.516846 L 641.718201 93.745117 L 660.402832 48.483276 L 697.530334 24.000122 L 726.52356 37.852417 L 750.362549 72 L 747.060486 94.067139 L 732.886047 186.201416 L 705.100708 330.52356 L 686.979919 427.167847 L 697.530334 427.167847 L 709.61084 415.087341 L 758.496704 350.174561 L 840.644348 247.490051 L 876.885925 206.738342 L 919.167847 161.71814 L 946.308838 140.29541 L 997.61084 140.29541 L 1035.38269 196.429626 L 1018.469849 254.416199 L 965.637634 321.422852 L 921.825562 378.201538 L 859.006714 462.765259 L 819.785278 530.41626 L 823.409424 535.812073 L 832.75177 534.92627 L 974.657776 504.724915 L 1051.328979 490.872559 L 1142.818848 475.167786 L 1184.214844 494.496582 L 1188.724854 514.147644 L 1172.456421 554.335693 L 1074.604126 578.496765 L 959.838989 601.449829 L 788.939636 641.879272 L 786.845764 643.409485 L 789.261841 646.389343 L 866.255127 653.637634 L 899.194702 655.409424 L 979.812134 655.409424 L 1129.932861 666.604187 L 1169.154419 692.537109 L 1192.671265 724.268677 L 1188.724854 748.429688 L 1128.322144 779.194641 L 1046.818848 759.865845 L 856.590759 714.604126 L 791.355774 698.335754 L 782.335693 698.335754 L 782.335693 703.731567 L 836.69812 756.885986 L 936.322205 846.845581 L 1061.073975 962.81897 L 1067.436279 991.490112 L 1051.409424 1014.120911 L 1034.496704 1011.704712 L 924.885986 929.234924 L 882.604126 892.107544 L 786.845764 811.48999 L 780.483276 811.48999 L 780.483276 819.946289 L 802.550415 852.241699 L 919.087341 1027.409424 L 925.127625 1081.127686 L 916.671204 1098.604126 L 886.469849 1109.154419 L 853.288696 1103.114136 L 785.073914 1007.355835 L 714.684631 899.516785 L 657.906067 802.872498 L 650.979858 806.81897 L 617.476624 1167.704834 L 601.771851 1186.147705 L 565.530212 1200 L 535.328857 1177.046997 L 519.302124 1139.919556 L 535.328857 1066.550537 L 554.657776 970.792053 L 570.362488 894.68457 L 584.536926 800.134277 L 592.993347 768.724976 L 592.429626 766.630859 L 585.503479 767.516968 L 514.22821 865.369263 L 405.825531 1011.865906 L 320.053711 1103.677979 L 299.516815 1111.812256 L 263.919525 1093.369263 L 267.221497 1060.429688 L 287.114136 1031.114136 L 405.825531 880.107361 L 477.422913 786.52356 L 523.651062 732.483276 L 523.328918 724.671265 L 520.590698 724.671265 L 205.288605 929.395935 L 149.154434 936.644409 L 124.993355 914.01355 L 127.973183 876.885986 L 139.409409 864.80542 L 234.201385 799.570435 L 233.879227 799.8927 Z"
      ></path>
    </svg>
  );
}
function GmailIcon() {
  const id = useId();
  return (
    <svg viewBox="0 0 56.4108 44.8722" fill="none" aria-hidden="true">
      <path
        d="M44.2255 5.76727H56.4051V41.0239C56.4051 43.148 54.683 44.8701 52.5589 44.8701H46.1486C45.8961 44.8701 45.646 44.8204 45.4127 44.7237C45.1794 44.6271 44.9674 44.4854 44.7888 44.3069C44.6102 44.1283 44.4686 43.9163 44.3719 43.683C44.2753 43.4497 44.2255 43.1996 44.2255 42.947V5.76727Z"
        fill={"url(#" + id + "-0)"}
      ></path>
      <path
        d="M12.1796 5.76727H0V41.0239C0 43.148 1.72213 44.8701 3.84618 44.8701H10.2565C10.509 44.8701 10.7591 44.8204 10.9924 44.7237C11.2257 44.6271 11.4377 44.4854 11.6163 44.3069C11.7949 44.1283 11.9365 43.9163 12.0332 43.683C12.1298 43.4497 12.1796 43.1996 12.1796 42.947V5.76727Z"
        fill="#FC413D"
      ></path>
      <path
        d="M10.0085 1.42778C7.43377 -0.736342 3.5924 -0.403647 1.42828 2.17105C-0.735843 4.74543 -0.403148 8.58681 2.17155 10.7512L26.5557 31.2479C27.0178 31.6362 27.602 31.8492 28.2056 31.8492C28.8091 31.8492 29.3934 31.6362 29.8554 31.2479L54.2396 10.7509C56.814 8.58681 57.1467 4.74543 54.9825 2.17073C52.8184 -0.403648 48.977 -0.736342 46.4027 1.42778L28.2054 16.724L10.0085 1.42778Z"
        fill={"url(#" + id + "-1)"}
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
function PersonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M17 8.5C17 5.73858 14.7614 3.5 12 3.5C9.23858 3.5 7 5.73858 7 8.5C7 11.2614 9.23858 13.5 12 13.5C14.7614 13.5 17 11.2614 17 8.5Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M19 20.5C19 16.634 15.866 13.5 12 13.5C8.13401 13.5 5 16.634 5 20.5"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
function OpsIcon() {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
        <linearGradient id={id + ""} x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1C7DFF"></stop>
          <stop offset="0.52" stopColor="#1C69FF"></stop>
          <stop offset="1" stopColor="#B04DFF"></stop>
        </linearGradient>
      </defs>
      <path
        fill={"url(#" + id + ")"}
        d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"
      ></path>
    </svg>
  );
}
function StripeIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#635BFF"></rect>
      <path
        fill="#fff"
        transform="translate(5 5) scale(0.5833)"
        d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"
      ></path>
    </svg>
  );
}
function OrderIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 18.6458V8.05426C4 5.20025 4 3.77325 4.87868 2.88663C5.75736 2 7.17157 2 10 2H14C16.8284 2 18.2426 2 19.1213 2.88663C20 3.77325 20 5.20025 20 8.05426V18.6458C20 20.1575 20 20.9133 19.538 21.2108C18.7831 21.6971 17.6161 20.6774 17.0291 20.3073C16.5441 20.0014 16.3017 19.8485 16.0325 19.8397C15.7417 19.8301 15.4949 19.9768 14.9709 20.3073L13.06 21.5124C12.5445 21.8374 12.2868 22 12 22C11.7132 22 11.4555 21.8374 10.94 21.5124L9.02913 20.3073C8.54415 20.0014 8.30166 19.8485 8.03253 19.8397C7.74172 19.8301 7.49493 19.9768 6.97087 20.3073C6.38395 20.6774 5.21687 21.6971 4.46195 21.2108C4 20.9133 4 20.1575 4 18.6458Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
      <path
        d="M16 6L8 6M10 10H8M14.5 14H8"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      ></path>
    </svg>
  );
}
