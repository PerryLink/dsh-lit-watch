import { describe, expect, it } from 'vitest';
import {
  checkLitWatchFreshness,
  evaluateOpenAlexWatchRateLimit,
} from '../src/v2-watch-freshness.js';

describe('dsh-lit-watch v2 freshness & OpenAlex rate-limit guard', () => {
  it('flags overdue watchlist polling timestamps', () => {
    expect(
      checkLitWatchFreshness({ lastPolledIso: '2026-12-16T00:00:00Z', nowIso: '2026-12-18T00:00:00Z' }).stale,
    ).toBe(false);
    expect(
      checkLitWatchFreshness({ lastPolledIso: '2026-12-01T00:00:00Z', nowIso: '2026-12-18T00:00:00Z' }).stale,
    ).toBe(true);
  });

  it('requires API key, respects daily budget, and honors Retry-After on HTTP 429', () => {
    expect(evaluateOpenAlexWatchRateLimit({}).requiresApiKey).toBe(true);
    expect(
      evaluateOpenAlexWatchRateLimit({ apiKey: 'test-key', dailySpentUsd: 0.12, dailyBudgetUsd: 0.1 }).allowed,
    ).toBe(false);
    const backoff = evaluateOpenAlexWatchRateLimit({
      apiKey: 'test-key',
      statusCode: 429,
      retryAfterSeconds: 12,
    });
    expect(backoff.allowed).toBe(false);
    expect(backoff.waitMs).toBe(12_000);
    expect(evaluateOpenAlexWatchRateLimit({ apiKey: 'test-key', statusCode: 200 }).allowed).toBe(true);
  });
});
