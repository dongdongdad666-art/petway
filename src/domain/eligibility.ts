import type { EligibilityIssue, EligibilityResult, PolicyRule, TravelProfile } from './types';

export function matchEligibility(profile: TravelProfile, rules: PolicyRule[], now: string): EligibilityResult {
  const applicable = rules.filter((rule) =>
    rule.reviewStatus === 'reviewed' &&
    (!rule.carrier || rule.carrier === profile.carrier) &&
    profile.species !== 'other' && rule.species.includes(profile.species) &&
    (rule.transportMode === 'any' || rule.transportMode === profile.transportMode),
  );
  const issues: EligibilityIssue[] = [];

  if (profile.species === 'other') {
    issues.push({ code: 'unsupported-species', message: '当前演示仅覆盖猫和犬，需要人工确认其他动物类型。', sourceIds: [] });
  }
  if (applicable.length === 0) {
    issues.push({
      code: 'unsupported-coverage',
      message: `当前没有已审核规则覆盖 ${profile.carrier} 的所选动物类型与运输方式。请联系 ${profile.carrier} 确认运输条件。`,
      sourceIds: [],
    });
  }
  if (applicable.some((rule) => rule.effectiveTo && rule.effectiveTo < now)) {
    issues.push({ code: 'source-expired', message: '政策来源已过有效期，需要人工确认。', sourceIds: applicable.map((rule) => rule.sourceId) });
  }
  if (!profile.carrierSizeCm && applicable.some((rule) => rule.condition.startsWith('max-carrier-'))) {
    issues.push({ code: 'carrier-size-missing', message: '补充运输包长、宽、高后才能完成判断。', sourceIds: applicable.map((rule) => rule.sourceId) });
  }
  const conditions = new Set(applicable.map((rule) => rule.condition));
  const hasConflict = [...conditions].some((condition) => {
    const values = applicable.filter((rule) => rule.condition === condition).map((rule) => rule.value);
    return new Set(values).size > 1;
  });
  if (hasConflict) {
    issues.push({ code: 'rule-conflict', message: '多个已审核来源对同一条件给出不同值，需要人工确认。', sourceIds: applicable.map((rule) => rule.sourceId) });
  }
  const weightRule = applicable.find((rule) => rule.condition === 'max-weight-kg');
  if (weightRule && profile.combinedWeightKg > weightRule.value) {
    issues.push({ code: 'weight-exceeded', message: `宠物与运输包合计超过 ${weightRule.value} kg。`, sourceIds: [weightRule.sourceId] });
  }
  if (profile.carrierSizeCm) {
    const dimensions = {
      'max-carrier-length-cm': profile.carrierSizeCm.length,
      'max-carrier-width-cm': profile.carrierSizeCm.width,
      'max-carrier-height-cm': profile.carrierSizeCm.height,
    } as const;
    for (const [condition, actual] of Object.entries(dimensions)) {
      const rule = applicable.find((candidate) => candidate.condition === condition);
      if (rule && actual > rule.value) {
        issues.push({ code: 'carrier-size-exceeded', message: `运输包有一项尺寸超过 ${rule.value} cm。`, sourceIds: [rule.sourceId] });
      }
    }
  }

  const status = issues.some((issue) => issue.code === 'source-expired' || issue.code === 'rule-conflict' || issue.code === 'unsupported-coverage')
    ? 'human-review'
    : issues.some((issue) => issue.code === 'weight-exceeded' || issue.code === 'carrier-size-exceeded' || issue.code === 'unsupported-species')
      ? 'ineligible'
      : issues.length > 0 ? 'missing-info' : 'eligible';

  return { status, issues, appliedRuleIds: applicable.map((rule) => rule.id) };
}
