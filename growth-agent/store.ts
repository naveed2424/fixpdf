import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  ActivityLogEntry,
  GrowthSettings,
  GrowthState,
  GrowthTaskPayload,
} from './types.ts';

export const DATA_DIR = path.resolve(process.cwd(), 'growth-agent', '.data');
const STATE_PATH = path.join(DATA_DIR, 'state.json');
const MAX_AUDIT_RUNS = 20;
const MAX_ACTIVITY_LOGS = 250;
const MAX_COST_RECORDS = 500;

export const DEFAULT_SETTINGS: GrowthSettings = {
  adminEmail: 'Afzal460@gmail.com',
  defaultModel: 'gemini-helium',
  defaultLanguage: 'en',
  dailyTaskCap: 25,
  monthlyBudgetUsd: 5.0,
  maxDraftLengthChars: 8000,
  requireApprovalForProduction: true,
  allowLiveAuditByDefault: false,
  automationSchedules: {
    dailyHealthCheck: false,
    weeklySeoDigest: false,
    monthlyGrowthReport: false,
  },
};

function createEmptyState(): GrowthState {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    auditRuns: [],
    tasks: [],
    costRecords: [],
    activityLogs: [],
  };
}

export function ensureDataDir(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

function stableStringify(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => stableStringify(item)).join(',')}]`;
  }
  const obj = value as Record<string, unknown>;
  const keys = Object.keys(obj).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${stableStringify(obj[k])}`).join(',')}}`;
}

export function computePayloadHash(title: string, category: string, payload: GrowthTaskPayload): string {
  const canonical = stableStringify({ title, category, payload });
  return crypto.createHash('sha256').update(canonical, 'utf8').digest('hex');
}

export function loadState(): GrowthState {
  ensureDataDir();
  if (!fs.existsSync(STATE_PATH)) {
    return createEmptyState();
  }
  try {
    const raw = fs.readFileSync(STATE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<GrowthState>;
    return {
      version: typeof parsed.version === 'number' ? parsed.version : 1,
      settings: {
        ...DEFAULT_SETTINGS,
        ...(parsed.settings ?? {}),
        requireApprovalForProduction: true,
        automationSchedules: {
          ...DEFAULT_SETTINGS.automationSchedules,
          ...(parsed.settings?.automationSchedules ?? {}),
        },
      },
      auditRuns: Array.isArray(parsed.auditRuns) ? parsed.auditRuns : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      costRecords: Array.isArray(parsed.costRecords) ? parsed.costRecords : [],
      activityLogs: Array.isArray(parsed.activityLogs) ? parsed.activityLogs : [],
    };
  } catch {
    return createEmptyState();
  }
}

export function saveState(state: GrowthState): void {
  ensureDataDir();
  const trimmed: GrowthState = {
    ...state,
    auditRuns: state.auditRuns.slice(0, MAX_AUDIT_RUNS),
    costRecords: state.costRecords.slice(0, MAX_COST_RECORDS),
    activityLogs: state.activityLogs.slice(0, MAX_ACTIVITY_LOGS),
  };
  const tmpPath = `${STATE_PATH}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(trimmed, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, STATE_PATH);
}

export function appendActivityLog(
  state: GrowthState,
  entry: Omit<ActivityLogEntry, 'id' | 'timestamp'>
): ActivityLogEntry {
  const full: ActivityLogEntry = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    ...entry,
  };
  state.activityLogs.unshift(full);
  if (state.activityLogs.length > MAX_ACTIVITY_LOGS) {
    state.activityLogs = state.activityLogs.slice(0, MAX_ACTIVITY_LOGS);
  }
  return full;
}

export function mutateState<T>(fn: (state: GrowthState) => T): T {
  const state = loadState();
  const result = fn(state);
  saveState(state);
  return result;
}
