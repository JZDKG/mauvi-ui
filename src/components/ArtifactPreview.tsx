// @dependency motion (motion/react)
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, LayoutGroup, MotionConfig, motion } from "motion/react";
import { ComponentStyles, useHydratedReducedMotion, resolveLabels, muiMotion } from "./shared";
import {
  IconCheck,
  IconChevronDown,
  IconChevronLeft,
  IconChevronRight,
  IconCopy,
  IconFile,
} from "./icons";

export type ArtifactTabId = "document" | "code" | "chart";

export interface ArtifactDocSection {
  heading?: string;
  paragraphs?: string[];
  bullets?: string[];
  callout?: string;
}

export interface ArtifactChartPoint {
  label: string;
  value: number;
  /** Optional secondary metric plotted on the line overlay */
  trend?: number;
}

export interface ArtifactTabContent {
  document?: {
    title?: string;
    subtitle?: string;
    sections: ArtifactDocSection[];
  };
  code?: {
    filename?: string;
    language?: string;
    content: string;
    highlightLines?: number[];
  };
  chart?: {
    caption?: string;
    unit?: string;
    seriesLabel?: string;
    trendLabel?: string;
    points: ArtifactChartPoint[];
  };
}

export interface ArtifactVersion {
  version: string;
  label?: string;
  timestamp?: string;
  tabs?: ArtifactTabContent;
}

export interface ArtifactPreviewLabels {
  empty?: string;
  downloadFailed?: string;
  tabListAria?: string;
  tabDocument?: string;
  tabCode?: string;
  tabChart?: string;
  versionBadgeAria?: (version: string) => string;
  versionMenuAria?: string;
  prevVersionAria?: string;
  nextVersionAria?: string;
  copy?: string;
  copied?: string;
  copyFailed?: string;
  download?: string;
  downloaded?: string;
  expand?: string;
  collapse?: string;
  chartAria?: (caption: string, count: number) => string;
  peakReadout?: (peak: number, unit?: string) => string;
  copiedAnnouncement?: string;
  downloadedAnnouncement?: (filename: string) => string;
  versionChangedAnnouncement?: (version: string) => string;
  expandedAnnouncement?: string;
  collapsedAnnouncement?: string;
}

export interface ArtifactPreviewProps {
  title?: string;
  /** Controlled version string. Omit to start on the latest version. */
  version?: string;
  /** Optional revision history; each entry can override tab contents */
  versions?: ArtifactVersion[];
  /** Controlled active tab */
  activeTab?: ArtifactTabId;
  /** Initial tab when uncontrolled */
  defaultTab?: ArtifactTabId;
  /** Base content for Document, Code, and Chart tabs */
  tabs?: ArtifactTabContent;
  /** Controlled expanded state */
  expanded?: boolean;
  /** Initial expanded state when uncontrolled */
  defaultExpanded?: boolean;
  onTabChange?: (tab: ArtifactTabId) => void;
  onVersionChange?: (version: string) => void;
  onCopy?: (tab: ArtifactTabId, content: string) => void;
  onDownload?: (tab: ArtifactTabId, filename: string, content: string) => void;
  onExpandChange?: (expanded: boolean) => void;
  labels?: ArtifactPreviewLabels;
}

const DEFAULT_LABELS: Required<ArtifactPreviewLabels> = {
  empty: "No artifact content",
  downloadFailed: "Download failed",
  tabListAria: "Artifact format views",
  tabDocument: "Document",
  tabCode: "Code",
  tabChart: "Chart",
  versionBadgeAria: (version) => `Artifact version ${version}`,
  versionMenuAria: "Select artifact version",
  prevVersionAria: "Previous version",
  nextVersionAria: "Next version",
  copy: "Copy artifact",
  copied: "Copied",
  copyFailed: "Copy failed",
  download: "Download artifact",
  downloaded: "Download started",
  expand: "Expand preview",
  collapse: "Collapse preview",
  chartAria: (caption, count) => `${caption} chart with ${count} data points`,
  peakReadout: (peak, unit) => `Peak ${peak}${unit ? ` ${unit}` : ""}`,
  copiedAnnouncement: "Copied artifact content to clipboard",
  downloadedAnnouncement: (filename) => `Started download of ${filename}`,
  versionChangedAnnouncement: (version) => `Switched to version ${version}`,
  expandedAnnouncement: "Expanded artifact preview",
  collapsedAnnouncement: "Collapsed artifact preview",
};

function csvCell(value: string) {
  return /[",\r\n]/.test(value) ? '"' + value.replaceAll('"', '""') + '"' : value;
}

const TAB_ORDER: ArtifactTabId[] = ["document", "code", "chart"];
const EASE_OUT = muiMotion.ease.out;
const TAB_SPRING = muiMotion.spring.snappy;

const CodeIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m16 18 6-6-6-6M8 6l-6 6 6 6" />
  </svg>
);

const ChartIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
  </svg>
);

const DownloadIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
);

const ExpandIcon = ({ collapsed }: { collapsed: boolean }) =>
  collapsed ? (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
    </svg>
  ) : (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M10 14l-7 7" />
    </svg>
  );

const TOKEN_RE =
  /(\/\/[^\n]*)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`)|\b(export|import|from|interface|type|function|return|const|let|if|else|async|await|boolean|number|string|void|true|false)\b|\b(\d+(?:\.\d+)?)\b/g;

function highlightLine(line: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let last = 0;
  let k = 0;
  TOKEN_RE.lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > last) {
      nodes.push(line.slice(last, match.index));
    }
    const [full, comment, str, kw, num] = match;
    const cls = comment
      ? "mui-art-tok-c"
      : str
        ? "mui-art-tok-s"
        : kw
          ? "mui-art-tok-k"
          : num
            ? "mui-art-tok-n"
            : "";
    nodes.push(
      <span key={k++} className={cls}>
        {full}
      </span>,
    );
    last = match.index + full.length;
  }
  if (last < line.length) nodes.push(line.slice(last));
  if (nodes.length === 0) nodes.push("\u00a0");
  return nodes;
}

function serializeArtifact(tab: ArtifactTabId, content: ArtifactTabContent, fallbackTitle: string) {
  const slug = fallbackTitle.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "artifact";
  if (tab === "code") {
    const code = content.code;
    if (!code) return;
    const fname = code.filename?.split("/").pop() || `${slug}.ts`;
    return { text: code.content, filename: fname };
  }
  if (tab === "chart") {
    const chart = content.chart;
    if (!chart) return;
    const rows = [
      ["label", "value", "trend"].join(","),
      ...chart.points.map((p) => [csvCell(p.label), p.value, p.trend ?? ""].join(",")),
    ];
    return { text: rows.join("\n"), filename: `${slug}-chart.csv` };
  }
  const doc = content.document;
  if (!doc) return;
  const lines: string[] = [];
  if (doc.title) lines.push(`# ${doc.title}`, "");
  if (doc.subtitle) lines.push(`_${doc.subtitle}_`, "");
  for (const sec of doc.sections) {
    if (sec.heading) lines.push(`## ${sec.heading}`);
    sec.paragraphs?.forEach((p) => lines.push(p, ""));
    sec.bullets?.forEach((b) => lines.push(`- ${b}`));
    if (sec.callout) lines.push("", `> ${sec.callout}`);
    lines.push("");
  }
  return { text: lines.join("\n").trim(), filename: `${slug}.md` };
}

export function ArtifactPreview({
  title = "",
  version: versionProp,
  versions: versionsProp,
  activeTab: activeTabProp,
  defaultTab = "document",
  tabs: tabsProp,
  expanded: expandedProp,
  defaultExpanded = false,
  onTabChange,
  onVersionChange,
  onCopy,
  onDownload,
  onExpandChange,
  labels,
}: ArtifactPreviewProps) {
  const L = useMemo(() => resolveLabels(DEFAULT_LABELS, labels), [labels]);
  const reduceMotion = useHydratedReducedMotion();
  const uid = useId();

  const versions = versionsProp ?? [];
  const [localVersion, setCurVer] = useState(() => versions.at(-1)?.version);
  const desiredVersion = versionProp ?? localVersion;
  const foundVersion = versions.findIndex((v) => v.version === desiredVersion);
  const verIdx = foundVersion < 0 ? versions.length - 1 : foundVersion;
  const activeVersionObj = versions[verIdx];
  const curVer = activeVersionObj?.version ?? versionProp;
  const [localTab, setTab] = useState<ArtifactTabId>(defaultTab);
  const [localExpanded, setExpanded] = useState(defaultExpanded);
  const expanded = expandedProp ?? localExpanded;
  const resolvedTabs: ArtifactTabContent = {
    document: activeVersionObj?.tabs?.document ?? tabsProp?.document,
    code: activeVersionObj?.tabs?.code ?? tabsProp?.code,
    chart: activeVersionObj?.tabs?.chart ?? tabsProp?.chart,
  };
  const availableTabs = TAB_ORDER.filter((id) => resolvedTabs[id] !== undefined);
  const desiredTab = activeTabProp ?? localTab;
  const tab = availableTabs.includes(desiredTab) ? desiredTab : availableTabs.at(0);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "failed">("idle");
  const [dlState, setDlState] = useState<"idle" | "downloaded" | "failed">("idle");
  const dlDone = dlState === "downloaded";
  const [hoverPoint, setHoverPoint] = useState<number | null>(null);
  const [announce, setAnnounce] = useState<string>("");

  const tabBtnRefs = useRef<Record<ArtifactTabId, HTMLButtonElement | null>>({
    document: null,
    code: null,
    chart: null,
  });
  const menuWrapRef = useRef<HTMLDivElement | null>(null);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const copyTimer = useRef<number | undefined>(undefined);
  const downloadTimer = useRef<number | undefined>(undefined);
  const copyRequest = useRef(0);
  const previousVersion = useRef(curVer);
  const previousExpanded = useRef(expanded);
  useEffect(() => {
    if (curVer !== previousVersion.current) {
      previousVersion.current = curVer;
      if (curVer) setAnnounce(L.versionChangedAnnouncement(curVer));
    }
    if (expanded !== previousExpanded.current) {
      previousExpanded.current = expanded;
      setAnnounce(expanded ? L.expandedAnnouncement : L.collapsedAnnouncement);
    }
  }, [curVer, expanded, L]);

  useEffect(() => {
    setCopyState("idle");
    setDlState("idle");
    setHoverPoint(null);
    return () => {
      copyRequest.current++;
      window.clearTimeout(copyTimer.current);
      window.clearTimeout(downloadTimer.current);
    };
  }, [curVer, tab]);

  // Close version dropdown on Escape or outside pointer click
  useEffect(() => {
    if (!menuOpen) return;
    menuWrapRef.current?.querySelector<HTMLButtonElement>('[role="option"][aria-selected="true"]')?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setMenuOpen(false);
        menuTriggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  const switchTab = (next: ArtifactTabId) => {
    if (activeTabProp === undefined) setTab(next);
    setHoverPoint(null);
    onTabChange?.(next);
  };

  const onTabKeyDown = (e: KeyboardEvent<HTMLButtonElement>, current: ArtifactTabId) => {
    const idx = availableTabs.indexOf(current);
    const count = availableTabs.length;
    let nextIdx = idx;
    if (e.key === "ArrowRight") nextIdx = (idx + 1) % count;
    else if (e.key === "ArrowLeft") nextIdx = (idx - 1 + count) % count;
    else if (e.key === "Home") nextIdx = 0;
    else if (e.key === "End") nextIdx = count - 1;
    else return;
    e.preventDefault();
    const nextTab = availableTabs[nextIdx];
    tabBtnRefs.current[nextTab]?.focus();
    switchTab(nextTab);
  };

  const selectVersion = (ver: string) => {
    if (versionProp === undefined) setCurVer(ver);
    setMenuOpen(false);
    setHoverPoint(null);
    if (menuOpen) menuTriggerRef.current?.focus();
    onVersionChange?.(ver);
  };

  const handleCopy = async () => {
    if (!tab) return;
    const artifact = serializeArtifact(tab, resolvedTabs, title);
    if (!artifact) return;
    const request = ++copyRequest.current;
    window.clearTimeout(copyTimer.current);
    setCopyState("idle");
    try {
      await navigator.clipboard.writeText(artifact.text);
      if (request !== copyRequest.current) return;
      setCopyState("copied");
      setAnnounce(L.copiedAnnouncement);
    } catch {
      if (request !== copyRequest.current) return;
      setCopyState("failed");
      setAnnounce(L.copyFailed);
      return;
    } finally {
      if (request === copyRequest.current) {
        copyTimer.current = window.setTimeout(() => setCopyState("idle"), 1500);
      }
    }
    onCopy?.(tab, artifact.text);
  };

  const handleDownload = () => {
    if (!tab) return;
    const artifact = serializeArtifact(tab, resolvedTabs, title);
    if (!artifact) return;
    const { text, filename } = artifact;
    window.clearTimeout(downloadTimer.current);
    let blobUrl: string | undefined;
    const link = document.createElement("a");
    try {
      const mime = tab === "chart" ? "text/csv" : "text/plain";
      blobUrl = URL.createObjectURL(new Blob([text], { type: mime + ";charset=utf-8" }));
      link.href = blobUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      setDlState("downloaded");
      setAnnounce(L.downloadedAnnouncement(filename));
    } catch {
      setDlState("failed");
      setAnnounce(L.downloadFailed);
      return;
    } finally {
      link.remove();
      if (blobUrl) {
        const href = blobUrl;
        window.setTimeout(() => URL.revokeObjectURL(href), 0);
      }
      downloadTimer.current = window.setTimeout(() => setDlState("idle"), 1500);
    }
    onDownload?.(tab, filename, text);
  };

  const toggleExpand = () => {
    const next = !expanded;
    if (expandedProp === undefined) setExpanded(next);
    onExpandChange?.(next);
  };

  const codeLines = useMemo(() => resolvedTabs.code?.content.split("\n") ?? [], [resolvedTabs.code?.content]);
  const highlightSet = useMemo(
    () => new Set(resolvedTabs.code?.highlightLines ?? []),
    [resolvedTabs.code?.highlightLines],
  );

  // Chart geometry inside SVG 460x164
  const chartGeom = useMemo(() => {
    const pts = resolvedTabs.chart?.points ?? [];
    const maxVal = pts.reduce((peak, point) => Math.max(peak, point.value), 1);
    const hasTrend = pts.some((p) => typeof p.trend === "number");
    const minTrend = pts.reduce((min, p) => Math.min(min, p.trend ?? 0), 0);
    const maxTrend = pts.reduce((max, p) => Math.max(max, p.trend ?? 0), 100);

    const padLeft = 18;
    const padRight = 18;
    const plotTop = 18;
    const plotBottom = 136;
    const plotH = plotBottom - plotTop;
    const plotW = 460 - padLeft - padRight;
    const slotW = pts.length > 0 ? plotW / pts.length : plotW;
    const barW = Math.min(36, Math.max(14, slotW * 0.48));

    const bars = pts.map((p, i) => {
      const cx = padLeft + slotW * (i + 0.5);
      const h = Math.max(3, (Math.max(0, p.value) / (maxVal * 1.12)) * plotH);
      const y = plotBottom - h;
      const trendRatio =
        typeof p.trend === "number" ? (p.trend - minTrend * 0.92) / (maxTrend - minTrend * 0.92 || 1) : 0.5;
      const ty = plotBottom - Math.min(1, Math.max(0.1, trendRatio)) * (plotH - 8);
      return { ...p, cx, x: cx - barW / 2, y, h, barW, ty };
    });

    const linePath = bars
      .map((b, i) => `${i === 0 ? "M" : "L"} ${b.cx.toFixed(1)} ${b.ty.toFixed(1)}`)
      .join(" ");

    return { bars, linePath, hasTrend, plotBottom, plotTop, maxVal };
  }, [resolvedTabs.chart?.points]);

  const tabMeta: Record<ArtifactTabId, { label: string; icon: ReactNode }> = {
    document: { label: L.tabDocument, icon: <IconFile size={13} /> },
    code: { label: L.tabCode, icon: <CodeIcon /> },
    chart: { label: L.tabChart, icon: <ChartIcon /> },
  };

  const activeTabBtnId = `${uid}-tab-${tab}`;
  const hasMultipleVersions = versions.length > 1;
  const canChangeVersion = versionProp === undefined || !!onVersionChange;
  const copyLabel = copyState === "copied" ? L.copied : copyState === "failed" ? L.copyFailed : L.copy;
  const downloadLabel = dlDone ? L.downloaded : dlState === "failed" ? L.downloadFailed : L.download;

  return (
    <MotionConfig reducedMotion="user">
      <LayoutGroup id={uid}>
        <motion.div
          className={`mui-anim mui-art ${expanded ? "is-expanded" : ""}`}
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduceMotion ? 0 : 0.22, ease: EASE_OUT }}
        >
          <ComponentStyles name="ArtifactPreview" css={css} />
          <span className="mui-art-sr" role="status" aria-live="polite">
            {announce}
          </span>

          {/* Header bar: title, version controls, copy/download/expand buttons */}
          <div className="mui-art-head">
            <div className="mui-art-title-wrap">
              <span className="mui-art-title-icon" aria-hidden="true">
                <IconFile size={14} />
              </span>
              <span className="mui-art-title" title={title}>
                {title}
              </span>
            </div>

            <div className="mui-art-ver-cluster" ref={menuWrapRef}>
              {hasMultipleVersions && (
                <button
                  type="button"
                  className="mui-art-icon-btn sm"
                  disabled={!canChangeVersion || verIdx <= 0}
                  aria-label={L.prevVersionAria}
                  onClick={() => verIdx > 0 && selectVersion(versions[verIdx - 1].version)}
                >
                  <IconChevronLeft size={13} />
                </button>
              )}

              {hasMultipleVersions ? (
                <button
                  type="button"
                  className="mui-art-ver-badge clickable"
                  ref={menuTriggerRef}
                  disabled={!canChangeVersion}
                  aria-haspopup="listbox"
                  aria-expanded={menuOpen}
                  aria-label={L.versionBadgeAria(curVer ?? "")}
                  onClick={() => setMenuOpen((o) => !o)}
                >
                  <span>{activeVersionObj?.version ?? curVer}</span>
                  <IconChevronDown size={11} />
                </button>
              ) : curVer && (
                <span
                  className="mui-art-ver-badge"
                  aria-label={L.versionBadgeAria(curVer ?? "")}
                >
                  {activeVersionObj?.version ?? curVer}
                </span>
              )}

              {hasMultipleVersions && (
                <button
                  type="button"
                  className="mui-art-icon-btn sm"
                  disabled={!canChangeVersion || verIdx >= versions.length - 1}
                  aria-label={L.nextVersionAria}
                  onClick={() =>
                    verIdx < versions.length - 1 && selectVersion(versions[verIdx + 1].version)
                  }
                >
                  <IconChevronRight size={13} />
                </button>
              )}

              <AnimatePresence>
                {menuOpen && hasMultipleVersions && (
                  <motion.div
                    key="ver-menu"
                    role="listbox"
                    onKeyDown={(e) => {
                      const opts = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]'));
                      const index = opts.findIndex((o) => o === document.activeElement);
                      if (e.key === "Tab") { setMenuOpen(false); return; }
                      if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
                      e.preventDefault();
                      const next = e.key === "Home" ? 0 : e.key === "End" ? opts.length - 1 :
                        (index + (e.key === "ArrowUp" ? -1 : 1) + opts.length) % opts.length;
                      opts[next]?.focus();
                    }}
                    aria-label={L.versionMenuAria}
                    className="mui-art-ver-menu"
                    initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4, scale: 0.98 }}
                    transition={{ duration: reduceMotion ? 0 : 0.15, ease: EASE_OUT }}
                  >
                    {versions.map((v) => {
                      const selected = v.version === activeVersionObj?.version;
                      return (
                        <button
                          key={v.version}
                          type="button"
                          role="option"
                          tabIndex={selected ? 0 : -1}
                          aria-selected={selected}
                          className={`mui-art-ver-opt ${selected ? "selected" : ""}`}
                          onClick={() => selectVersion(v.version)}
                        >
                          <span className="mui-art-ver-opt-code">{v.version}</span>
                          {v.label && <span className="mui-art-ver-opt-label">{v.label}</span>}
                          {v.timestamp && <span className="mui-art-ver-opt-time">{v.timestamp}</span>}
                        </button>
                      );
                    })}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {tab && <div className="mui-art-actions">
              <button
                type="button"
                className={`mui-art-icon-btn ${copyState === "copied" ? "ok" : ""}`}
                aria-label={copyLabel}
                title={copyLabel}
                onClick={handleCopy}
              >
                {copyState === "copied" ? <IconCheck size={14} /> : <IconCopy size={14} />}
              </button>
              <button
                type="button"
                className={`mui-art-icon-btn ${dlDone ? "ok" : ""}`}
                aria-label={downloadLabel}
                title={downloadLabel}
                onClick={handleDownload}
              >
                {dlDone ? <IconCheck size={14} /> : <DownloadIcon />}
              </button>
              <button
                type="button"
                className="mui-art-icon-btn"
                aria-label={expanded ? L.collapse : L.expand}
                aria-expanded={expanded}
                title={expanded ? L.collapse : L.expand}
                onClick={toggleExpand}
              >
                <ExpandIcon collapsed={!expanded} />
              </button>
            </div>}
          </div>

          {!tab && <div className="mui-art-panel" role="status">{L.empty}</div>}
          {tab && <>
          {/* Format tablist: Document / Code / Chart */}
          <div className="mui-art-tabs" role="tablist" aria-label={L.tabListAria}>
            {availableTabs.map((id) => {
              const selected = tab === id;
              return (
                <button
                  key={id}
                  id={`${uid}-tab-${id}`}
                  ref={(el) => {
                    tabBtnRefs.current[id] = el;
                  }}
                  type="button"
                  role="tab"
                  tabIndex={selected ? 0 : -1}
                  aria-selected={selected}
                  className="mui-art-tab"
                  onClick={() => switchTab(id)}
                  onKeyDown={(e) => onTabKeyDown(e, id)}
                >
                  {tabMeta[id].icon}
                  <span>{tabMeta[id].label}</span>
                  {selected && (
                    <motion.span
                      layoutId={`${uid}-tab-indicator`}
                      className="mui-art-tab-line"
                      transition={reduceMotion ? { duration: 0 } : TAB_SPRING}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Tab panel body with AnimatePresence switch */}
          <div
            role="tabpanel"
            aria-labelledby={activeTabBtnId}
            tabIndex={0}
            className="mui-art-panel"
          >
            <AnimatePresence mode="wait" initial={false}>
              {tab === "document" && resolvedTabs.document && (
                <motion.div
                  key={`doc-${activeVersionObj?.version ?? curVer}`}
                  className="mui-art-doc"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
                >
                  {resolvedTabs.document.title && (
                    <h3 className="mui-art-doc-title">{resolvedTabs.document.title}</h3>
                  )}
                  {resolvedTabs.document.subtitle && (
                    <div className="mui-art-doc-sub">{resolvedTabs.document.subtitle}</div>
                  )}
                  {resolvedTabs.document.sections.map((sec, idx) => (
                    <div key={idx} className="mui-art-doc-sec">
                      {sec.heading && <div className="mui-art-doc-h">{sec.heading}</div>}
                      {sec.paragraphs?.map((p, pi) => (
                        <p key={pi} className="mui-art-doc-p">
                          {p}
                        </p>
                      ))}
                      {sec.bullets && sec.bullets.length > 0 && (
                        <ul className="mui-art-doc-list">
                          {sec.bullets.map((b, bi) => (
                            <li key={bi}>{b}</li>
                          ))}
                        </ul>
                      )}
                      {sec.callout && <div className="mui-art-doc-callout">{sec.callout}</div>}
                    </div>
                  ))}
                </motion.div>
              )}

              {tab === "code" && resolvedTabs.code && (
                <motion.div
                  key={`code-${activeVersionObj?.version ?? curVer}`}
                  className="mui-art-code-wrap"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
                >
                  {(resolvedTabs.code.filename || resolvedTabs.code.language) && (
                    <div className="mui-art-code-bar">
                      <span className="mui-art-code-file">{resolvedTabs.code.filename}</span>
                      {resolvedTabs.code.language && (
                        <span className="mui-art-code-lang">{resolvedTabs.code.language}</span>
                      )}
                    </div>
                  )}
                  <div className="mui-art-code">
                    {codeLines.map((line, i) => {
                      const lineNo = i + 1;
                      const hl = highlightSet.has(lineNo);
                      return (
                        <div key={lineNo} className={`mui-art-code-row ${hl ? "hl" : ""}`}>
                          <span className="mui-art-code-ln" aria-hidden="true">
                            {lineNo}
                          </span>
                          <span className="mui-art-code-src">{highlightLine(line)}</span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}

              {tab === "chart" && resolvedTabs.chart && (
                <motion.div
                  key={`chart-${activeVersionObj?.version ?? curVer}`}
                  className="mui-art-chart"
                  initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                  transition={{ duration: reduceMotion ? 0 : 0.18, ease: EASE_OUT }}
                >
                  <div className="mui-art-chart-head">
                    <span className="mui-art-chart-cap">{resolvedTabs.chart.caption}</span>
                    <span className="mui-art-chart-legend" aria-hidden="true">
                      <span className="mui-art-legend-item">
                        <i className="mui-art-legend-swatch bar" />
                        {resolvedTabs.chart.seriesLabel ?? "Value"}
                        {resolvedTabs.chart.unit ? ` (${resolvedTabs.chart.unit})` : ""}
                      </span>
                      {chartGeom.hasTrend && (
                        <span className="mui-art-legend-item">
                          <i className="mui-art-legend-swatch line" />
                          {resolvedTabs.chart.trendLabel ?? "Trend"}
                        </span>
                      )}
                    </span>
                  </div>

                  <div
                    className="mui-art-svg-wrap"
                    onMouseLeave={() => setHoverPoint(null)}
                  >
                    <svg
                      viewBox="0 0 460 164"
                      className="mui-art-svg"
                      role="img"
                      aria-label={L.chartAria(
                        resolvedTabs.chart.caption ?? title,
                        chartGeom.bars.length,
                      )}
                    >
                      {[0.25, 0.5, 0.75, 1].map((g) => {
                        const gy =
                          chartGeom.plotBottom -
                          g * (chartGeom.plotBottom - chartGeom.plotTop);
                        return (
                          <line
                            key={g}
                            x1="14"
                            x2="446"
                            y1={gy}
                            y2={gy}
                            stroke="var(--mui-border)"
                            strokeDasharray="3 3"
                            strokeWidth="1"
                          />
                        );
                      })}
                      <line
                        x1="14"
                        x2="446"
                        y1={chartGeom.plotBottom}
                        y2={chartGeom.plotBottom}
                        stroke="var(--mui-border-strong)"
                        strokeWidth="1"
                      />

                      {chartGeom.bars.map((b, i) => {
                        const isHovered = hoverPoint === i;
                        return (
                          <g
                            key={`${b.label}-${i}`}
                            onMouseEnter={() => setHoverPoint(i)}
                            style={{ cursor: "pointer" }}
                          >
                            <rect
                              x={b.cx - b.barW * 0.75}
                              y={chartGeom.plotTop}
                              width={b.barW * 1.5}
                              height={chartGeom.plotBottom - chartGeom.plotTop}
                              fill="transparent"
                            />
                            <motion.rect
                              x={b.x}
                              rx={4}
                              width={b.barW}
                              fill={isHovered ? "var(--mui-blue)" : "var(--mui-rail)"}
                              fillOpacity={isHovered ? 1 : 0.82}
                              initial={
                                reduceMotion
                                  ? false
                                  : { y: chartGeom.plotBottom, height: 0 }
                              }
                              animate={{ y: b.y, height: b.h }}
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : {
                                      duration: 0.38,
                                      delay: i * 0.04,
                                      ease: EASE_OUT,
                                    }
                              }
                            />
                            <text
                              x={b.cx}
                              y={154}
                              textAnchor="middle"
                              className={`mui-art-svg-label ${isHovered ? "active" : ""}`}
                            >
                              {b.label}
                            </text>
                          </g>
                        );
                      })}

                      {chartGeom.hasTrend && chartGeom.bars.length > 1 && (
                        <>
                          <motion.path
                            d={chartGeom.linePath}
                            fill="none"
                            stroke="var(--mui-green)"
                            strokeWidth="2.2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            initial={reduceMotion ? false : { pathLength: 0, opacity: 0.4 }}
                            animate={{ pathLength: 1, opacity: 1 }}
                            transition={
                              reduceMotion
                                ? { duration: 0 }
                                : { duration: 0.52, delay: 0.1, ease: EASE_OUT }
                            }
                          />
                          {chartGeom.bars.map((b, i) => (
                            <motion.circle
                              key={`dot-${i}`}
                              cx={b.cx}
                              cy={b.ty}
                              r={hoverPoint === i ? 4.2 : 3}
                              fill="var(--mui-panel)"
                              stroke="var(--mui-green)"
                              strokeWidth="2"
                              initial={reduceMotion ? false : { scale: 0, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={
                                reduceMotion
                                  ? { duration: 0 }
                                  : { duration: 0.2, delay: 0.16 + i * 0.04, ease: EASE_OUT }
                              }
                            />
                          ))}
                        </>
                      )}
                    </svg>

                    <div className="mui-art-chart-readout" aria-live="polite">
                      {hoverPoint !== null && chartGeom.bars[hoverPoint] ? (
                        <>
                          <strong>{chartGeom.bars[hoverPoint].label}</strong>
                          <span>
                            {chartGeom.bars[hoverPoint].value}
                            {resolvedTabs.chart.unit ? ` ${resolvedTabs.chart.unit}` : ""}
                          </span>
                          {typeof chartGeom.bars[hoverPoint].trend === "number" && (
                            <span className="trend">
                              · {resolvedTabs.chart.trendLabel ?? "Trend"}{" "}
                              {chartGeom.bars[hoverPoint].trend}%
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="muted">
                          {L.peakReadout(
                            chartGeom.bars.reduce((peak, b) => Math.max(peak, b.value), 0),
                            resolvedTabs.chart.unit,
                          )}
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          </>}
        </motion.div>
      </LayoutGroup>
    </MotionConfig>
  );
}

const css = `
.mui-art,.mui-art *{box-sizing:border-box}
.mui-art{
  container:mui-art / inline-size;
  position:relative;
  border:1px solid var(--mui-border);
  border-radius:16px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  overflow:hidden;
  font:13.5px/1.55 var(--mui-font);
  color:var(--mui-text);
}
.mui-art-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}

.mui-art-head{
  display:flex;
  align-items:center;
  gap:8px;
  min-height:46px;
  padding:6px 12px 6px 14px;
  border-bottom:1px solid var(--mui-border);
}
.mui-art-title-wrap{
  display:flex;
  align-items:center;
  gap:7px;
  flex:1;
  min-width:0;
}
.mui-art-title-icon{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:24px;
  height:24px;
  border-radius:7px;
  background:var(--mui-surface-2);
  color:var(--mui-icon);
  flex:none;
}
.mui-art-title{
  font-size:13.5px;
  font-weight:var(--mui-weight-medium);
  color:var(--mui-text);
  white-space:nowrap;
  overflow:hidden;
  text-overflow:ellipsis;
}

.mui-art-ver-cluster{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:2px;
  flex:none;
}
.mui-art-ver-badge{
  display:inline-flex;
  align-items:center;
  gap:4px;
  height:24px;
  padding:0 8px;
  border-radius:7px;
  border:1px solid var(--mui-border);
  background:var(--mui-surface);
  color:var(--mui-text);
  font:var(--mui-weight-medium) 11.5px/1 var(--mui-mono);
}
.mui-art-ver-badge.clickable{
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),border-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-art-ver-badge.clickable:hover{
  background:var(--mui-surface-2);
  border-color:var(--mui-border-strong);
}

.mui-art-ver-menu{
  position:absolute;
  top:calc(100% + 6px);
  right:0;
  z-index:20;
  min-width:190px;
  padding:4px;
  border:1px solid var(--mui-border);
  border-radius:11px;
  background:var(--mui-panel);
  box-shadow:var(--mui-shadow);
  display:flex;
  flex-direction:column;
  gap:2px;
}
@container mui-art (max-width:400px){
  .mui-art-head{flex-wrap:wrap;justify-content:space-between}
  .mui-art-title-wrap{flex-basis:100%}
  .mui-art-ver-menu{left:0;right:auto}
}
.mui-art-ver-opt{
  display:flex;
  align-items:center;
  gap:7px;
  min-height:30px;
  padding:4px 8px;
  border:0;
  border-radius:7px;
  background:transparent;
  color:var(--mui-text);
  font:12.5px/1.3 var(--mui-font);
  text-align:left;
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-art-ver-opt:hover{background:var(--mui-surface-2)}
.mui-art-ver-opt.selected{background:var(--mui-blue-soft);color:var(--mui-blue);font-weight:var(--mui-weight-medium)}
.mui-art-ver-opt-code{font:var(--mui-weight-medium) 11.5px var(--mui-mono);flex:none}
.mui-art-ver-opt-label{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mui-art-ver-opt-time{font-size:11px;color:var(--mui-muted);flex:none}

.mui-art-actions{
  display:inline-flex;
  align-items:center;
  gap:3px;
  flex:none;
}
.mui-art-icon-btn{
  display:inline-flex;
  align-items:center;
  justify-content:center;
  width:28px;
  height:28px;
  padding:0;
  border:1px solid transparent;
  border-radius:7px;
  background:transparent;
  color:var(--mui-icon);
  cursor:pointer;
  transition:background-color var(--mui-dur-fast) var(--mui-ease-out),color var(--mui-dur-fast) var(--mui-ease-out),transform var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-art-icon-btn.sm{width:24px;height:24px;color:var(--mui-muted)}
.mui-art-icon-btn:hover:not(:disabled){background:var(--mui-surface-2);color:var(--mui-text)}
.mui-art-icon-btn:active:not(:disabled){transform:scale(.95)}
.mui-art-icon-btn:disabled{opacity:.35;cursor:not-allowed}
.mui-art-icon-btn.ok{color:var(--mui-green);background:var(--mui-green-soft)}

.mui-art-icon-btn:focus-visible,
.mui-art-ver-badge.clickable:focus-visible,
.mui-art-ver-opt:focus-visible,
.mui-art-tab:focus-visible,
.mui-art-panel:focus-visible{
  outline:2px solid var(--mui-focus);
  outline-offset:2px;
}
.mui-art-panel:focus-visible{outline-offset:-2px}

.mui-art-tabs{
  display:flex;
  align-items:center;
  gap:4px;
  padding:0 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
  overflow-x:auto;
  scrollbar-width:none;
}
.mui-art-tabs::-webkit-scrollbar{display:none}
.mui-art-tab{
  position:relative;
  display:inline-flex;
  align-items:center;
  gap:6px;
  flex:none;
  height:36px;
  padding:0 10px;
  border:0;
  background:transparent;
  color:var(--mui-muted);
  font:var(--mui-weight-medium) 12.5px/1 var(--mui-font);
  cursor:pointer;
  transition:color var(--mui-dur-fast) var(--mui-ease-out);
}
.mui-art-tab:hover{color:var(--mui-text)}
.mui-art-tab[aria-selected="true"]{color:var(--mui-text)}
.mui-art-tab-line{
  position:absolute;
  left:6px;
  right:6px;
  bottom:0;
  height:0;
  border-bottom:2px solid var(--mui-blue);
}

.mui-art-panel{
  max-height:300px;
  overflow-y:auto;
  transition:max-height var(--mui-dur-slow) var(--mui-ease-out);
  scrollbar-width:thin;
  scrollbar-color:var(--mui-border-strong) transparent;
}
.mui-art.is-expanded .mui-art-panel{
  max-height:460px;
}

/* Document mode */
.mui-art-doc{padding:16px 18px}
.mui-art-doc-title{margin:0;font-size:15px;font-weight:var(--mui-weight-strong);line-height:1.35;color:var(--mui-text)}
.mui-art-doc-sub{margin-top:3px;font-size:12px;color:var(--mui-muted)}
.mui-art-doc-sec{margin-top:12px}
.mui-art-doc-h{
  font-size:11px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
  text-transform:uppercase;
  color:var(--mui-muted);
  margin-bottom:5px;
}
.mui-art-doc-p{margin:0 0 8px;font-size:13.5px;line-height:1.62;color:var(--mui-text)}
.mui-art-doc-list{
  margin:6px 0 0;
  padding:0;
  list-style:none;
  display:flex;
  flex-direction:column;
  gap:5px;
}
.mui-art-doc-list li{
  position:relative;
  padding-left:14px;
  font-size:13px;
  line-height:1.5;
  color:var(--mui-text);
}
.mui-art-doc-list li::before{
  content:"";
  position:absolute;
  left:2px;
  top:7px;
  width:5px;
  height:5px;
  border-radius:50%;
  background:var(--mui-blue);
}
.mui-art-doc-callout{
  margin-top:11px;
  padding:8px 11px;
  border-left:2.5px solid var(--mui-blue);
  border-radius:0 8px 8px 0;
  background:var(--mui-surface);
  font-size:12.5px;
  color:var(--mui-muted);
}

/* Code mode */
.mui-art-code-wrap{
  --mui-art-kw:#2563eb;
  --mui-art-str:#15803d;
  --mui-art-num:#b45309;
  --mui-art-com:var(--mui-faint);
}
:is(.dark,[data-theme="dark"]) .mui-art-code-wrap{
  --mui-art-kw:#60a5fa;
  --mui-art-str:#4ade80;
  --mui-art-num:#fbbf24;
}
.mui-art-code-bar{
  display:flex;
  align-items:center;
  justify-content:space-between;
  padding:6px 14px;
  border-bottom:1px solid var(--mui-border);
  background:var(--mui-surface);
  font:11.5px var(--mui-mono);
  color:var(--mui-muted);
}
.mui-art-code-lang{
  text-transform:uppercase;
  font-size:10.5px;
  font-weight:var(--mui-weight-medium);
  letter-spacing:.05em;
}
.mui-art-code{
  padding:8px 0;
  font:12.5px/1.65 var(--mui-mono);
  overflow-x:auto;
}
.mui-art-code-row{
  display:flex;
  padding:0 14px 0 0;
  border-left:2px solid transparent;
}
.mui-art-code-row.hl{
  background:var(--mui-blue-soft);
  border-left-color:var(--mui-blue);
}
.mui-art-code-ln{
  flex:none;
  width:38px;
  padding-right:10px;
  text-align:right;
  color:var(--mui-faint);
  user-select:none;
  font-variant-numeric:tabular-nums;
}
.mui-art-code-src{white-space:pre;color:var(--mui-text)}
.mui-art-tok-k{color:var(--mui-art-kw);font-weight:var(--mui-weight-medium)}
.mui-art-tok-s{color:var(--mui-art-str)}
.mui-art-tok-n{color:var(--mui-art-num)}
.mui-art-tok-c{color:var(--mui-art-com);font-style:italic}

/* Chart mode */
.mui-art-chart{padding:14px 16px 12px}
.mui-art-chart-head{
  display:flex;
  align-items:center;
  justify-content:space-between;
  gap:8px;
  flex-wrap:wrap;
  margin-bottom:8px;
}
.mui-art-chart-cap{font-size:12.5px;font-weight:var(--mui-weight-medium);color:var(--mui-text)}
.mui-art-chart-legend{display:inline-flex;align-items:center;gap:12px;font-size:11.5px;color:var(--mui-muted)}
.mui-art-legend-item{display:inline-flex;align-items:center;gap:5px}
.mui-art-legend-swatch{display:inline-block;flex:none}
.mui-art-legend-swatch.bar{width:9px;height:9px;border-radius:2.5px;background:var(--mui-blue)}
.mui-art-legend-swatch.line{width:12px;height:2.5px;border-radius:99px;background:var(--mui-green)}

.mui-art-svg-wrap{position:relative}
.mui-art-svg{display:block;width:100%;height:auto;overflow:visible}
.mui-art-svg-label{
  font:10.5px var(--mui-mono);
  fill:var(--mui-muted);
}
.mui-art-svg-label.active{
  fill:var(--mui-text);
  font-weight:var(--mui-weight-medium);
}
.mui-art-chart-readout{
  margin-top:6px;
  min-height:20px;
  display:flex;
  align-items:center;
  gap:6px;
  font:12px var(--mui-mono);
  font-variant-numeric:tabular-nums;
  color:var(--mui-text);
}
.mui-art-chart-readout .trend{color:var(--mui-green-text)}
.mui-art-chart-readout .muted{color:var(--mui-muted)}

@media (prefers-reduced-motion: reduce){
  .mui-art-panel{transition:none}
  .mui-art-icon-btn:active:not(:disabled){transform:none}
}
`;
