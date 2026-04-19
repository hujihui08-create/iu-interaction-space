/**
 * 发布 → 预览 的数据桥接：在 history.state 不可靠时（部分宿主/热更新）用 sessionStorage 兜底。
 */
import type { ActivityFormData, DadaFormData } from "./types/social-space";

const STORAGE_KEY = "iu-social-space-preview-draft-v1";

/** 从预览页返回发布页时用于恢复表单，避免整页重挂载导致 step/标题被重置 */
export const RETURN_FROM_PREVIEW_SESSION_KEY = "iu-ss-return-from-preview";

export function markReturnFromPreview(kind: "activity" | "dada"): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(RETURN_FROM_PREVIEW_SESSION_KEY, kind);
  } catch {
    /* ignore */
  }
}

export function peekReturnFromPreview(): "activity" | "dada" | null {
  if (typeof window === "undefined") return null;
  try {
    const v = sessionStorage.getItem(RETURN_FROM_PREVIEW_SESSION_KEY);
    if (v === "activity" || v === "dada") return v;
    return null;
  } catch {
    return null;
  }
}

export function clearReturnFromPreviewFlag(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(RETURN_FROM_PREVIEW_SESSION_KEY);
  } catch {
    /* ignore */
  }
}

export type PreviewDraft = {
  previewKind: "dada" | "activity";
  dadaForm?: DadaFormData;
  activityForm?: ActivityFormData;
};

function serializeDraft(d: PreviewDraft): string {
  const payload: Record<string, unknown> = { previewKind: d.previewKind };
  if (d.dadaForm) {
    payload.dadaForm = {
      ...d.dadaForm,
      time:
        d.dadaForm.time instanceof Date
          ? d.dadaForm.time.toISOString()
          : d.dadaForm.time,
    };
  }
  if (d.activityForm) {
    const a = d.activityForm;
    payload.activityForm = {
      ...a,
      startTime:
        a.startTime instanceof Date ? a.startTime.toISOString() : a.startTime,
      endTime: a.endTime instanceof Date ? a.endTime.toISOString() : a.endTime,
      deadline:
        a.deadline instanceof Date ? a.deadline.toISOString() : a.deadline,
    };
  }
  return JSON.stringify(payload);
}

function reviveDates(d: PreviewDraft): PreviewDraft {
  if (d.dadaForm && typeof (d.dadaForm.time as unknown) === "string") {
    d.dadaForm = {
      ...d.dadaForm,
      time: new Date(d.dadaForm.time as unknown as string),
    };
  }
  if (d.activityForm) {
    const a = { ...d.activityForm };
    if (typeof a.startTime === "string")
      a.startTime = new Date(a.startTime);
    if (typeof a.endTime === "string") a.endTime = new Date(a.endTime);
    if (typeof a.deadline === "string") a.deadline = new Date(a.deadline);
    d.activityForm = a;
  }
  return d;
}

export function savePreviewDraft(d: PreviewDraft): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.setItem(STORAGE_KEY, serializeDraft(d));
  } catch {
    /* ignore quota / private mode */
  }
}

export function loadPreviewDraft(): PreviewDraft | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const p = JSON.parse(raw) as PreviewDraft;
    return reviveDates(p);
  } catch {
    return null;
  }
}

export function mergePreviewFromHistoryAndStorage(
  historyEntryState: Record<string, unknown> | undefined
): PreviewDraft | null {
  const stored = loadPreviewDraft();
  const h = historyEntryState as PreviewDraft | undefined;

  const hasHistory =
    h?.previewKind &&
    (h.dadaForm != null || h.activityForm != null);

  if (hasHistory) {
    savePreviewDraft(h as PreviewDraft);
    return h as PreviewDraft;
  }

  if (stored?.previewKind) {
    return stored;
  }

  return null;
}
