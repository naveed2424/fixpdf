import crypto from 'crypto';
import type { CostRecord, GrowthState } from './types.ts';

// Conservative cost estimates per 1M tokens for low-cost Gemini text models
const MODEL_RATES_PER_M_USD: Record<string, { input: number; output: number }> = {
  'gemini-helium': { input: 0.15, output: 0.6 },
  'gemini-3.5-flash-lite': { input: 0.075, output: 0.3 },
};

export function estimateTokens(text: string): number {
  if (!text) return 0;
  return Math.ceil(text.length / 4);
}

export function estimateCostUsd(model: string, inputTokens: number, outputTokens: number): number {
  const rates = MODEL_RATES_PER_M_USD[model] ?? MODEL_RATES_PER_M_USD['gemini-helium'];
  const cost = (inputTokens / 1_000_000) * rates.input + (outputTokens / 1_000_000) * rates.output;
  return Math.round(cost * 1_000_000) / 1_000_000;
}

export function getCostSummary(state: GrowthState): {
  todaySpendUsd: number;
  monthSpendUsd: number;
  monthBudgetUsd: number;
  monthBudgetRemainingUsd: number;
  budgetPctUsed: number;
  alert80Pct: boolean;
  todayAiTasks: number;
  dailyTaskCap: number;
  totalCalls: number;
  totalInputTokens: number;
  totalOutputTokens: number;
} {
  const now = new Date();
  const dayPrefix = now.toISOString().slice(0, 10);
  const monthPrefix = now.toISOString().slice(0, 7);

  let todaySpendUsd = 0;
  let monthSpendUsd = 0;
  let todayAiTasks = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  for (const r of state.costRecords) {
    totalInputTokens += r.estimatedInputTokens;
    totalOutputTokens += r.estimatedOutputTokens;
    if (r.timestamp.startsWith(monthPrefix)) {
      monthSpendUsd += r.estimatedCostUsd;
    }
    if (r.timestamp.startsWith(dayPrefix)) {
      todaySpendUsd += r.estimatedCostUsd;
      todayAiTasks += 1;
    }
  }

  const budget = Math.max(0.1, state.settings.monthlyBudgetUsd);
  const remaining = Math.max(0, budget - monthSpendUsd);
  const pct = Math.min(100, Math.round((monthSpendUsd / budget) * 100));

  return {
    todaySpendUsd: Math.round(todaySpendUsd * 10000) / 10000,
    monthSpendUsd: Math.round(monthSpendUsd * 10000) / 10000,
    monthBudgetUsd: budget,
    monthBudgetRemainingUsd: Math.round(remaining * 10000) / 10000,
    budgetPctUsed: pct,
    alert80Pct: pct >= 80,
    todayAiTasks,
    dailyTaskCap: state.settings.dailyTaskCap,
    totalCalls: state.costRecords.length,
    totalInputTokens,
    totalOutputTokens,
  };
}

export function assertWithinBudget(state: GrowthState): { ok: true } | { ok: false; reason: string } {
  const summary = getCostSummary(state);
  if (summary.todayAiTasks >= state.settings.dailyTaskCap) {
    return {
      ok: false,
      reason: `Daily AI task cap reached (${summary.todayAiTasks}/${state.settings.dailyTaskCap}). Increase the cap in Settings if needed.`,
    };
  }
  if (summary.monthSpendUsd >= state.settings.monthlyBudgetUsd) {
    return {
      ok: false,
      reason: `Monthly AI budget reached ($${summary.monthSpendUsd.toFixed(4)} / $${state.settings.monthlyBudgetUsd.toFixed(2)}).`,
    };
  }
  return { ok: true };
}

export function recordCost(
  state: GrowthState,
  entry: {
    operation: string;
    model: string;
    inputChars: number;
    outputChars: number;
    success: boolean;
  }
): CostRecord {
  const inputTokens = Math.ceil(entry.inputChars / 4);
  const outputTokens = Math.ceil(entry.outputChars / 4);
  const record: CostRecord = {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    operation: entry.operation,
    model: entry.model,
    inputChars: entry.inputChars,
    outputChars: entry.outputChars,
    estimatedInputTokens: inputTokens,
    estimatedOutputTokens: outputTokens,
    estimatedCostUsd: estimateCostUsd(entry.model, inputTokens, outputTokens),
    success: entry.success,
  };
  state.costRecords.unshift(record);
  return record;
}
