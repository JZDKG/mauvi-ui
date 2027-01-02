import { useCallback, useLayoutEffect, useRef, useState } from "react";

export type PermissionMode = "request_approval" | "approve_for_me" | "full_access";
export const permissionModes = ["request_approval", "approve_for_me", "full_access"] as const;
export interface PermissionSnapshot {
  permissionVersion: number;
  mode: Exclude<PermissionMode, "full_access">;
  fullAccessActive: boolean;
  fullAccessAvailable: boolean;
  fullAccessUnavailableReason?: string;
  revocation?: { status: "pending" | "cleanup_failed" | "completed"; jobs?: readonly string[] };
}

export interface PermissionChangeRequest {
  threadId: string;
  expectedVersion: number;
  signal: AbortSignal;
}

export interface PermissionHost {
  threadId: string;
  /** Only a fresh host readback can change the selection. Undefined while loading. */
  state?: PermissionSnapshot;
  /** Apply the ordinary mode and refresh state, including when access is being revoked. */
  apply: (mode: PermissionSnapshot["mode"], request: PermissionChangeRequest) => Promise<void>;
  /** Desktop only. Challenge, confirm natively and refresh state. Abort must dismiss the challenge. */
  confirmFullAccess?: (request: PermissionChangeRequest) => Promise<void | false>;
}

export function usePermissionHost(host: PermissionHost | undefined, zh: boolean) {
  const state = host?.state;
  const revocation = state?.revocation;
  const version = state?.permissionVersion;
  const request = useRef<AbortController | null>(null);
  const [pending, setPending] = useState<PermissionMode>();
  const [error, setError] = useState(false);
  const cancel = useCallback(() => {
    const previous = request.current;
    request.current = null;
    previous?.abort();
    setPending(undefined);
    setError(false);
  }, []);
  const t = (en: string, cn: string) => (zh ? cn : en);
  const reasons: Record<string, string> = {
    no_local_workspace: t("Requires a local workspace", "需要本地工作区"),
    thread_archived: t("Thread archived", "会话已归档"),
    external_source: t("Unavailable for external threads", "外部来源会话不可用"),
    thread_not_found: t("Thread not found", "未找到会话"),
  };
  const loading = !!host && !state;
  const block = !host
    ? ""
    : !state
      ? t("Reading permissions…", "正在读取权限…")
      : !state.fullAccessAvailable
        ? (reasons[state.fullAccessUnavailableReason ?? ""] ?? t("Full access unavailable", "完全访问不可用"))
        : revocation?.status === "pending"
          ? t("Revoking full access…", "正在收回完全访问作业…")
          : revocation?.status === "cleanup_failed"
            ? t("Cleanup incomplete", "收回未完成") +
              (revocation.jobs?.length ? " · " + revocation.jobs.join(", ") : "")
            : !host.confirmFullAccess
              ? t("Confirm in the desktop app", "需要在桌面应用中确认")
              : "";
  const effective: 0 | 1 | 2 | undefined = state
    ? state.fullAccessActive
      ? 2
      : state.mode === "approve_for_me"
        ? 1
        : 0
    : undefined;
  // Invalidate even if the user navigates back to the same thread and version.
  useLayoutEffect(() => {
    cancel();
    return () => {
      const previous = request.current;
      request.current = null;
      previous?.abort();
    };
  }, [cancel, host?.threadId, version, effective, block]);
  const status = error
    ? t("Could not change permissions. Try again.", "权限更新失败，请重试")
    : pending === "full_access"
      ? t("Waiting for desktop confirmation…", "等待桌面应用确认…")
      : pending
        ? t("Updating permissions…", "正在更新权限…")
        : "";
  async function select(mode: PermissionMode) {
    if (!host || !state || request.current || (mode === "full_access" && block)) return;
    const controller = new AbortController();
    request.current = controller;
    const input = {
      threadId: host.threadId,
      expectedVersion: state.permissionVersion,
      signal: controller.signal,
    };
    setError(false);
    setPending(mode);
    try {
      if (mode === "full_access") await host.confirmFullAccess?.(input);
      else await host.apply(mode, input);
    } catch {
      if (request.current === controller) setError(true);
    } finally {
      if (request.current === controller) {
        request.current = null;
        setPending(undefined);
      }
    }
  }
  return { effective, pending, loading, error, block, status, select, cancel };
}
