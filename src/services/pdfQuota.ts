/**
 * Client-side rolling 1-hour usage counter and free-tier guardrail metadata
 * for the PDF Text Editor. Free public access stays watermark-free with zero
 * sign-up; hitting soft caps surfaces the upcoming Pro & Desktop edition info.
 */
import { useState, useCallback, useEffect } from 'react';

export const PDF_FREE_TIER_LIMITS = {
  maxTasksPerHour: 3,
  maxPagesFree: 200,
  maxFileSizeMbFree: 50,
  windowMs: 60 * 60 * 1000
} as const;

const STORAGE_KEY = 'fixpdf_pdf_editor_quota_v1';

interface QuotaState {
  count: number;
  windowStart: number;
}

function readQuotaState(): QuotaState {
  const now = Date.now();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { count: 0, windowStart: now };
    const parsed = JSON.parse(raw) as Partial<QuotaState>;
    if (
      typeof parsed.windowStart !== 'number' ||
      typeof parsed.count !== 'number' ||
      now - parsed.windowStart >= PDF_FREE_TIER_LIMITS.windowMs
    ) {
      return { count: 0, windowStart: now };
    }
    return {
      count: Math.max(0, Math.floor(parsed.count)),
      windowStart: parsed.windowStart
    };
  } catch {
    return { count: 0, windowStart: now };
  }
}

function writeQuotaState(state: QuotaState) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage restrictions
  }
}

export function formatMinutesUntilReset(windowStart: number): number {
  const remainingMs = Math.max(0, PDF_FREE_TIER_LIMITS.windowMs - (Date.now() - windowStart));
  return Math.max(1, Math.ceil(remainingMs / 60000));
}

export function usePdfEditorQuota() {
  const [state, setState] = useState<QuotaState>(() =>
    typeof window !== 'undefined' ? readQuotaState() : { count: 0, windowStart: Date.now() }
  );

  useEffect(() => {
    const timer = window.setInterval(() => {
      setState(readQuotaState());
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const remainingTasks = Math.max(0, PDF_FREE_TIER_LIMITS.maxTasksPerHour - state.count);
  const isSoftCapReached = state.count >= PDF_FREE_TIER_LIMITS.maxTasksPerHour;
  const minutesUntilReset = formatMinutesUntilReset(state.windowStart);

  const recordExport = useCallback(() => {
    const current = readQuotaState();
    const next: QuotaState = {
      count: current.count + 1,
      windowStart: current.count === 0 ? Date.now() : current.windowStart
    };
    writeQuotaState(next);
    setState(next);
    return next;
  }, []);

  const checkFileAgainstFreeTier = useCallback((file: File, pageCount?: number) => {
    const sizeMb = file.size / (1024 * 1024);
    if (sizeMb > PDF_FREE_TIER_LIMITS.maxFileSizeMbFree) {
      return {
        exceeds: true,
        reason: `This file is ${sizeMb.toFixed(1)} MB (free tier guide: ${PDF_FREE_TIER_LIMITS.maxFileSizeMbFree} MB). Large files can still run in browser RAM depending on device memory.`
      };
    }
    if (typeof pageCount === 'number' && pageCount > PDF_FREE_TIER_LIMITS.maxPagesFree) {
      return {
        exceeds: true,
        reason: `This document has ${pageCount} pages (free tier guide: ${PDF_FREE_TIER_LIMITS.maxPagesFree} pages). Editing loads the first ${PDF_FREE_TIER_LIMITS.maxPagesFree} pages locally.`
      };
    }
    return { exceeds: false, reason: null as string | null };
  }, []);

  return {
    tasksUsedThisHour: state.count,
    maxTasksPerHour: PDF_FREE_TIER_LIMITS.maxTasksPerHour,
    remainingTasks,
    isSoftCapReached,
    minutesUntilReset,
    recordExport,
    checkFileAgainstFreeTier
  };
}
