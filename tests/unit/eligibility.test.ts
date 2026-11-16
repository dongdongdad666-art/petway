import { describe, expect, it } from 'vitest';
import { matchEligibility } from '../../src/domain/eligibility';
import { policies } from '../../src/data/policies';
import { cabinIneligible, conflictingPolicies, expiredPolicies, milletReady, missingCarrierSize, oversizedCarrierSize } from '../../src/data/scenarios';

describe('matchEligibility', () => {
  it('marks 米粒 initially eligible when reviewed conditions pass', () => {
    expect(matchEligibility(milletReady, policies, '2026-09-07').status).toBe('eligible');
  });

  it('requests carrier dimensions rather than guessing', () => {
    const result = matchEligibility(missingCarrierSize, policies, '2026-09-07');
    expect(result.status).toBe('missing-info');
    expect(result.issues.some((issue) => issue.code === 'carrier-size-missing')).toBe(true);
  });

  it('blocks automatic conclusions when a source is expired', () => {
    const result = matchEligibility(milletReady, expiredPolicies, '2026-09-07');
    expect(result.status).toBe('human-review');
    expect(result.issues.find((issue) => issue.code === 'source-expired')?.sourceIds).toEqual(['lufthansa-cabin-pet', 'lufthansa-cabin-pet', 'lufthansa-cabin-pet', 'lufthansa-cabin-pet']);
  });

  it('routes conflicting reviewed rules to a human', () => {
    const result = matchEligibility(milletReady, conflictingPolicies, '2026-09-07');
    expect(result.status).toBe('human-review');
    expect(result.issues.some((issue) => issue.code === 'rule-conflict')).toBe(true);
  });

  it('does not show ready when cabin weight exceeds the reviewed rule', () => {
    expect(matchEligibility(cabinIneligible, policies, '2026-09-07').status).toBe('ineligible');
  });

  it('marks an oversized carrier ineligible with its source', () => {
    const result = matchEligibility(oversizedCarrierSize, policies, '2026-09-07');
    expect(result.status).toBe('ineligible');
    expect(result.issues.find((issue) => issue.code === 'carrier-size-exceeded')?.sourceIds).toEqual(['lufthansa-cabin-pet']);
  });

  it('does not let a pending rule drive an automatic conclusion', () => {
    const pendingWeight = { ...policies[0], id: 'pending-cabin-weight', value: 1, reviewStatus: 'pending' as const };
    const result = matchEligibility(milletReady, [...policies, pendingWeight], '2026-09-07');
    expect(result.status).toBe('eligible');
    expect(result.appliedRuleIds).not.toContain('pending-cabin-weight');
  });

  it('returns the Lufthansa rule IDs that produced the result', () => {
    expect(matchEligibility(milletReady, policies, '2026-09-07').appliedRuleIds).toEqual([
      'lh-cabin-weight',
      'lh-cabin-length',
      'lh-cabin-width',
      'lh-cabin-height',
    ]);
  });

  it('requires human review when no reviewed rule covers the selected carrier', () => {
    const result = matchEligibility({ ...milletReady, carrier: 'Other Air' }, policies, '2026-09-07');

    expect(result.status).toBe('human-review');
    expect(result.appliedRuleIds).toEqual([]);
    expect(result.issues).toContainEqual({
      code: 'unsupported-coverage',
      message: '当前没有已审核规则覆盖 Other Air 的所选动物类型与运输方式。请联系 Other Air 确认运输条件。',
      sourceIds: [],
    });
  });
});
