export const DEFAULT_WATCH_MAX_AGE_DAYS = 7;

/**
 * Checks literature watch feed freshness and emits an explicit stale-feed warning when overdue.
 */
export function checkLitWatchFreshness(input: {
  lastPolledIso: string;
  nowIso?: string;
  maxAgeDays?: number;
}): { stale: boolean; ageDays: number; warning?: string } {
  const maxAgeDays = input.maxAgeDays ?? DEFAULT_WATCH_MAX_AGE_DAYS;
  const ageDays = Math.max(
    0,
    (Date.parse(input.nowIso ?? new Date().toISOString()) - Date.parse(input.lastPolledIso)) /
      (24 * 60 * 60 * 1000),
  );
  const stale = !Number.isFinite(ageDays) || ageDays > maxAgeDays;
  return {
    stale,
    ageDays: Number.isFinite(ageDays) ? Number(ageDays.toFixed(1)) : Infinity,
    ...(stale ? { warning: `Watch feed stale (${ageDays.toFixed(1)}d > ${maxAgeDays}d)` } : {}),
  };
}

export const DEFAULT_OPENALEX_DAILY_BUDGET_USD = 0.1;

export interface OpenAlexWatchRateLimitInput {
  apiKey?: string;
  statusCode?: number;
  retryAfterSeconds?: number;
  rateLimitResetEpochSec?: number;
  nowEpochSec?: number;
  dailySpentUsd?: number;
  dailyBudgetUsd?: number;
}

export interface OpenAlexWatchRateLimitDecision {
  allowed: boolean;
  waitMs: number;
  requiresApiKey: boolean;
  reason?: string;
}

/**
 * Evaluates OpenAlex API key presence, daily budget ceiling, and HTTP 429 backoff for watch polling.
 */
export function evaluateOpenAlexWatchRateLimit(
  input: OpenAlexWatchRateLimitInput,
): OpenAlexWatchRateLimitDecision {
  if (!input.apiKey || input.apiKey.trim().length === 0) {
    return {
      allowed: false,
      waitMs: 0,
      requiresApiKey: true,
      reason: 'Missing OPENALEX_API_KEY: configure an explicit API key before polling.',
    };
  }

  const budget = input.dailyBudgetUsd ?? DEFAULT_OPENALEX_DAILY_BUDGET_USD;
  const spent = input.dailySpentUsd ?? 0;
  if (Number.isFinite(spent) && Number.isFinite(budget) && spent >= budget) {
    return {
      allowed: false,
      waitMs: 0,
      requiresApiKey: false,
      reason: `OpenAlex watch daily budget exhausted (${spent.toFixed(4)} >= ${budget.toFixed(4)} USD).`,
    };
  }

  if (input.statusCode === 429) {
    const nowSec = input.nowEpochSec ?? Math.floor(Date.now() / 1000);
    let waitSec = 5;
    if (typeof input.retryAfterSeconds === 'number' && Number.isFinite(input.retryAfterSeconds) && input.retryAfterSeconds > 0) {
      waitSec = input.retryAfterSeconds;
    } else if (
      typeof input.rateLimitResetEpochSec === 'number'
      && Number.isFinite(input.rateLimitResetEpochSec)
      && input.rateLimitResetEpochSec > nowSec
    ) {
      waitSec = input.rateLimitResetEpochSec - nowSec;
    }
    const waitMs = Math.min(300_000, Math.max(1000, Math.ceil(waitSec * 1000)));
    return {
      allowed: false,
      waitMs,
      requiresApiKey: false,
      reason: `OpenAlex HTTP 429 rate-limited; wait ${waitMs}ms before next poll.`,
    };
  }

  return { allowed: true, waitMs: 0, requiresApiKey: false };
}
