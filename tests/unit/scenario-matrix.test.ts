import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { matchEligibility } from '../../src/domain/eligibility';
import { policies } from '../../src/data/policies';
import { milletReady } from '../../src/data/scenarios';
import type { PolicyRule, TravelProfile } from '../../src/domain/types';

interface MatrixRow {
  case_id: string;
  description: string;
  scenario_id: string;
  now: string;
  expected_status: string;
  expected_issue_code: string;
  source_ids: string;
}

const headers = ['case_id', 'description', 'scenario_id', 'now', 'expected_status', 'expected_issue_code', 'source_ids'];

function parseMatrix(): MatrixRow[] {
  const [headerLine, ...lines] = readFileSync(
    resolve(process.cwd(), 'validation/scenario-cases.csv'),
    'utf8',
  ).trim().split(/\r?\n/);

  expect(headerLine.split(',')).toEqual(headers);
  return lines.map((line) => Object.fromEntries(headers.map((header, index) => [header, line.split(',')[index] ?? ''])) as unknown as MatrixRow);
}

function scenario(id: string): { profile: TravelProfile; rules: PolicyRule[] } {
  const variants: Record<string, { profile: TravelProfile; rules?: PolicyRule[] }> = {
    cat_ready: { profile: milletReady },
    cat_light: { profile: { ...milletReady, combinedWeightKg: 5.2 } },
    dog_ready: { profile: { ...milletReady, species: 'dog', petName: '安安', combinedWeightKg: 7.4 } },
    route_variant: { profile: { ...milletReady, origin: 'Beijing', destination: 'Munich' } },
    cat_missing_size: { profile: { ...milletReady, carrierSizeCm: undefined } },
    dog_missing_size: { profile: { ...milletReady, species: 'dog', petName: '安安', carrierSizeCm: undefined } },
    beijing_missing_size: { profile: { ...milletReady, origin: 'Beijing', carrierSizeCm: undefined } },
    munich_missing_size: { profile: { ...milletReady, destination: 'Munich', carrierSizeCm: undefined } },
    cat_expired: { profile: milletReady, rules: policies.map((rule) => ({ ...rule, effectiveTo: '2026-09-06' })) },
    dog_expired: { profile: { ...milletReady, species: 'dog', petName: '安安' }, rules: policies.map((rule) => ({ ...rule, effectiveTo: '2026-09-06' })) },
    cat_conflict: { profile: milletReady, rules: [...policies, { ...policies[0], id: 'weight-conflict', value: 7 }] },
    dog_conflict: { profile: { ...milletReady, species: 'dog', petName: '安安' }, rules: [...policies, { ...policies[0], id: 'weight-conflict', value: 7 }] },
    weight_over: { profile: { ...milletReady, combinedWeightKg: 9 } },
    unsupported_carrier: { profile: { ...milletReady, carrier: 'Other Air' } },
    unsupported_species: { profile: { ...milletReady, species: 'other' } },
    unsupported_hold: { profile: { ...milletReady, transportMode: 'hold' } },
    weight_exact: { profile: { ...milletReady, combinedWeightKg: 8 } },
    weight_point_over: { profile: { ...milletReady, combinedWeightKg: 8.01 } },
    size_exact: { profile: { ...milletReady, carrierSizeCm: { length: 55, width: 40, height: 23 } } },
    size_point_over: { profile: { ...milletReady, carrierSizeCm: { length: 55, width: 40.1, height: 23 } } },
  };

  const selected = variants[id];
  if (!selected) throw new Error(`Unknown scenario: ${id}`);
  return { profile: selected.profile, rules: selected.rules ?? policies };
}

describe('validation scenario matrix', () => {
  it('executes all named cases against the eligibility matcher', () => {
    const rows = parseMatrix();
    expect(rows).toHaveLength(20);
    expect(new Set(rows.map((row) => row.case_id)).size).toBe(20);
    for (const prefix of ['EL', 'MI', 'HR', 'WU', 'BD']) {
      expect(rows.filter((row) => row.case_id.startsWith(`${prefix}-`)), prefix).toHaveLength(4);
    }

    for (const row of rows) {
      const selected = scenario(row.scenario_id);
      const result = matchEligibility(selected.profile, selected.rules, row.now);
      expect(result.status, row.case_id).toBe(row.expected_status);
      if (row.expected_issue_code) {
        expect(result.issues.some((issue) => issue.code === row.expected_issue_code), row.case_id).toBe(true);
      } else {
        expect(result.issues, row.case_id).toEqual([]);
      }

      const expectedSources = row.source_ids ? row.source_ids.split('|') : [];
      const actualSources = row.expected_issue_code
        ? [...new Set(result.issues.flatMap((issue) => issue.sourceIds))]
        : [...new Set(selected.rules.filter((rule) => result.appliedRuleIds.includes(rule.id)).map((rule) => rule.sourceId))];
      expect(actualSources, row.case_id).toEqual(expectedSources);
    }
  });
});
