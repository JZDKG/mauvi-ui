"use client";
import { useEffect, useId, useRef, useState } from "react";
import { ComponentStyles } from "./shared";
import { IconCheck, IconCopy } from "./icons";
import { useCopy } from "./copy";
import { ReworkChart, Lines, type ReworkActivity } from "./rework-chart.js";
import {
  resolveSide,
  readArchive,
  changedLines,
  byteLimit,
  type ReworkLoader,
  type ReworkArchive,
  type ReworkSnapshot,
  type ReworkRecord,
  type ReworkComparisonData,
} from "./rework-evidence.js";
import { reworkStyle } from "./rework-style";
export type { ReworkEdit, ReworkActivity, ReworkLine } from "./rework-chart.js";
export type {
  ReworkLoader,
  ReworkArchive,
  ReworkSnapshot,
  ReworkRecord,
  ReworkComparisonData,
  ReworkArtifact,
} from "./rework-evidence.js";

export interface ReworkComparisonProps {
  activity?: ReworkActivity;
  comparison?: ReworkComparisonData;
  timeline?: readonly ReworkRecord[];
  threadId?: string;
  locale?: "zh" | "en";
  onOpenRecord?: (snapshot: ReworkSnapshot) => void;
  getArchiveUrl?: (archive: ReworkArchive) => string | undefined;
  /** The host validates the archived bytes and returns the verified SHA-256. */
  loadArchive?: ReworkLoader;
  className?: string;
}

type Pair = readonly [ReworkArchive, ReworkArchive];
function ArchiveChanges({ pair, load, zh }: { pair: Pair; load: ReworkLoader; zh: boolean }) {
  const [state, setState] = useState<"loading" | "error" | ReturnType<typeof changedLines>>();
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const pending = useRef<AbortController>(undefined);
  useEffect(() => () => pending.current?.abort(), []);
  function close() {
    pending.current?.abort();
    setState(undefined);
    button.current?.focus();
  }
  async function open() {
    const ctrl = new AbortController();
    pending.current = ctrl;
    setState("loading");
    try {
      const [a, b] = await Promise.all(pair.map((item) => readArchive(item, load, ctrl.signal)));
      if (!ctrl.signal.aborted) setState(changedLines(a, b, zh));
    } catch {
      if (ctrl.signal.aborted) return;
      ctrl.abort();
      setState("error");
    }
  }
  return (
    <div
      onKeyDown={(e) => {
        if (e.key === "Escape" && state) {
          e.stopPropagation();
          e.preventDefault();
          close();
        }
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={!!state}
        aria-controls={state ? id : undefined}
        onClick={state ? close : open}
      >
        {state ? (zh ? "收起差异" : "Hide changes") : zh ? "查看逐行差异" : "Compare lines"}
      </button>
      {state && (
        <div id={id} className="mrw-changes">
          {state === "loading" ? (
            <p role="status">{zh ? "正在读取两轮归档…" : "Reading both archives…"}</p>
          ) : state === "error" ? (
            <p role="alert">
              {zh
                ? "无法核实两份 UTF-8 原件，请下载核对。"
                : "Could not verify both UTF-8 originals. Check the downloads."}
            </p>
          ) : (
            <>
              <Lines lines={state.lines} zh={zh} scroll />
              {state.truncated && (
                <p role="status">
                  {zh
                    ? "仅显示前 200 行变更，请下载原件核对。"
                    : "Showing the first 200 changes. Download the originals for the rest."}
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

type Side = ReturnType<typeof resolveSide>;
function FileResult({ sides, load, zh }: { sides: Side[]; load?: ReworkLoader; zh: boolean }) {
  const [before, after] = sides;
  const a = before.archive,
    b = after.archive;
  if (!a || !b) return null;
  if (!before.uniquePath || !after.uniquePath || a.artifact.path !== b.artifact.path)
    return <p>{zh ? "无法唯一匹配同路径文件" : "No unique match at this path"}</p>;
  const files = [a.artifact, b.artifact];
  if (files.some((f) => !f.sha256)) return <p>{zh ? "缺少文件校验信息" : "Missing file checksum"}</p>;
  if (a.artifact.sha256 === b.artifact.sha256) return <p>{zh ? "内容相同" : "Identical contents"}</p>;
  let reason;
  if (files.some((f) => f.kind !== "text" && f.kind !== "markdown")) reason = zh ? "非文本文件" : "Binary file";
  else if (files.some((f) => !Number.isSafeInteger(f.sizeBytes) || f.sizeBytes! < 0))
    reason = zh ? "文件大小未知" : "Unknown file size";
  else if (files.some((f) => f.sizeBytes! > byteLimit)) reason = zh ? "原件超过 64 KiB" : "Over 64 KiB";
  return (
    <div className="mrw-result">
      <p>
        {zh ? "内容已变化" : "Contents changed"}
        {reason && " · " + reason}
      </p>
      {!reason && load && (
        <ArchiveChanges
          key={JSON.stringify([
            zh,
            a,
            b,
            sides.map((s) => [s.snapshot?.assignmentId, s.snapshot?.version?.contentId]),
          ])}
          pair={[a, b]}
          load={load}
          zh={zh}
        />
      )}
    </div>
  );
}

const clean = (text: string) => text.replace(/\s+/g, " ").trim();
function downloadUrl(url?: string) {
  if (!url) return;
  try {
    if (["https:", "http:", "blob:"].includes(new URL(url, "https://localhost/").protocol)) return url;
  } catch {
    return;
  }
}

function Evidence({
  comparison: data,
  locale,
  timeline = [],
  threadId,
  loadArchive,
  getArchiveUrl,
  onOpenRecord,
}: ReworkComparisonProps & { comparison: ReworkComparisonData }) {
  const zh = locale === "zh";
  const t = (en: string, cn: string) => (zh ? cn : en);
  const labels = zh
    ? {
        passed: "通过",
        failed: "失败",
        running: "进行中",
        missing: "证据缺失",
        available: "已归档",
        unverified: "未验证",
      }
    : {
        passed: "Passed",
        failed: "Failed",
        running: "Running",
        missing: "Missing evidence",
        available: "Archived",
        unverified: "Unverified",
      };
  const title = t("Rework comparison", "返工对照");
  const names = [t("Previous", "上轮"), t("Current", "本轮")];
  const sides = [true, false].map((old) => resolveSide(data, old, timeline, threadId));
  const file = data.target.kind === "artifact";
  const valid = sides.every((s) => s.record && s.status !== "missing");
  const comparable = data.comparability === "comparable" && valid;
  const remaining = data.remainingChecks.map(clean).filter(Boolean);
  const gaps = data.missingEvidence.map(clean).filter(Boolean);
  const wait = file
    ? t("Waiting for the new archive", "等待本轮归档")
    : t("Waiting for verification", "等待本轮验证");
  let note = "";
  if (data.comparability === "spec_changed")
    note = t("Criteria changed. Review the original request again.", "验收条件已变，原意见仍待核对");
  else if (data.comparability === "pending") note = remaining.includes(wait) ? "" : wait;
  else if (!comparable) note = t("Insufficient evidence for comparison", "证据不足，无法直接对照");
  const checks = remaining.length ? t("Still to check", "仍需核对") + " · " + remaining.join(" · ") : "";
  const missing = gaps.length ? t("Evidence gaps", "证据缺口") + " · " + gaps.join(" · ") : "";
  const summary = [
    title,
    ...sides.map((s, i) =>
      [names[i], clean(s.snapshot?.version?.label ?? ""), labels[s.status]].filter(Boolean).join(" · "),
    ),
    note,
    checks,
    missing,
  ]
    .filter(Boolean)
    .join("\n");
  const copy = useCopy({ resetKey: summary });
  const copyLabel = t("Copy comparison", "复制返工对照");
  const kind = file
    ? t("Artifact", "交付文件")
    : data.target.kind === "command"
      ? t("Command", "本命令")
      : t("Browser case", "本用例");
  return (
    <div className="mrw-evidence" data-rework-comparison={data.comparability}>
      <div className="mrw-toolbar">
        <h3 className="mrw-title">
          {title} <span className="mrw-context"> · {kind}</span>
        </h3>
        <span role="status">{copy.message(t("Copied", "已复制"), t("Copy failed", "复制失败"))}</span>
        <button type="button" aria-label={copyLabel} title={copyLabel} onClick={() => copy.copy(summary)}>
          {copy.state === "copied" ? <IconCheck size={14} /> : <IconCopy size={14} />}
        </button>
      </div>
      <p>{data.feedback}</p>
      {note && <p className="mrw-notice">{note}</p>}
      {comparable && !file && (
        <p className="mrw-transition">
          {kind} · {labels[sides[0].status]} → {labels[sides[1].status]}
        </p>
      )}
      <div className="mrw-pair">
        {sides.map(({ snapshot, record, archive, status }, i) => {
          const label = names[i];
          const url = archive && downloadUrl(getArchiveUrl?.(archive));
          return (
            <div key={label} data-rework-side={i ? "current" : "previous"} data-rework-status={status}>
              <p className="mrw-version" title={snapshot?.version?.contentId}>
                {label} · {snapshot?.version?.label || "—"}
              </p>
              <time dateTime={record?.at}>{record?.at || "—"}</time>
              <p>
                <span className={status === "passed" ? "mrw-add" : status === "failed" ? "mrw-del" : undefined}>
                  {labels[status]}
                </span>
              </p>
              {record && snapshot?.summary && <p>{snapshot.summary}</p>}
              {url && archive && (
                <a href={url} download={archive.artifact.name} title={archive.artifact.path}>
                  {zh ? "下载" + label + "原件" : "Download " + label.toLowerCase()}
                </a>
              )}
              {!file && record && snapshot && onOpenRecord && (
                <button type="button" onClick={() => onOpenRecord(snapshot)}>
                  {zh ? "查看" + label + "记录" : "View " + label.toLowerCase() + " record"}
                </button>
              )}
            </div>
          );
        })}
      </div>
      {file && comparable && <FileResult sides={sides} load={loadArchive} zh={zh} />}
      {checks && <p>{checks}</p>}
      {missing && <p>{missing}</p>}
    </div>
  );
}

export function ReworkComparison(props: ReworkComparisonProps) {
  const { activity, comparison, locale, className } = props;
  if (!activity && !comparison) return null;
  return (
    <>
      <ComponentStyles name="ReworkComparison" css={reworkStyle} />
      <section
        className={"mrw mui-anim" + (className ? " " + className : "")}
        data-live={activity?.live ? "" : undefined}
        aria-label={comparison ? (locale === "zh" ? "返工对照" : "Rework comparison") : undefined}
      >
        {activity && <ReworkChart activity={activity} zh={locale === "zh"} />}
        {comparison && <Evidence {...props} comparison={comparison} />}
      </section>
    </>
  );
}
