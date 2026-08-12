import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { getCorrectiveActionSummary, isCorrectiveActionOverdue } from './correctiveActionCalculations.js';
import { correctiveActions } from '../../../test/fixtures/procurementFixtures.js';

describe('correctiveActionCalculations', () => {
  afterEach(() => vi.useRealTimers());

  it('detects overdue state and keeps closed items non-overdue', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-08-12T00:00:00.000Z'));
    expect(isCorrectiveActionOverdue(correctiveActions[0], new Date('2026-08-12T00:00:00.000Z'))).toBe(false);
    expect(isCorrectiveActionOverdue(correctiveActions[1], new Date('2026-08-12T00:00:00.000Z'))).toBe(true);
  });

  it('summarizes open, in-progress, waiting supplier, overdue, and critical actions', () => {
    const summary = getCorrectiveActionSummary(correctiveActions, new Date('2026-08-12T00:00:00.000Z'));
    expect(summary).toEqual({
      open: 1,
      inProgress: 1,
      waitingSupplier: 1,
      overdue: 3,
      critical: 1,
    });
  });
});
