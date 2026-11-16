import { describe, expect, it } from 'vitest';
import { buildDepartureCard } from '../../src/domain/departure';
import { milletReady } from '../../src/data/scenarios';
import type { EligibilityResult } from '../../src/domain/types';

const result: EligibilityResult = { status: 'eligible', issues: [], appliedRuleIds: [] };

describe('buildDepartureCard', () => {
  it('projects only safe offline departure data', () => {
    const card = buildDepartureCard(milletReady, result, '2027-02-18T08:42:00+08:00');

    expect(card).toEqual({
      route: 'Shanghai → Frankfurt',
      departureDate: '2027-02-18',
      unresolvedCount: 0,
      originalDocuments: ['宠物护照/免疫记录', '狂犬病疫苗记录', '健康证明'],
      lastSyncedAt: '2027-02-18T08:42:00+08:00',
      sourceIds: [],
    });
    expect(Object.keys(card)).not.toContain('documentImages');
  });

  it('counts unresolved issues and retains their source IDs', () => {
    const card = buildDepartureCard(milletReady, {
      status: 'missing-info',
      issues: [{ code: 'carrier-size-missing', message: '尺寸缺失', sourceIds: ['lufthansa-cabin-pet'] }],
      appliedRuleIds: [],
    }, '2027-02-18T08:42:00+08:00');

    expect(card.unresolvedCount).toBe(1);
    expect(card.sourceIds).toEqual(['lufthansa-cabin-pet']);
  });
});
