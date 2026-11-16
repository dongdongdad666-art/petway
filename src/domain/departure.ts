import type { DepartureCard, EligibilityResult, TravelProfile } from './types';

export function buildDepartureCard(profile: TravelProfile, result: EligibilityResult, lastSyncedAt: string): DepartureCard {
  return {
    route: `${profile.origin} → ${profile.destination}`,
    departureDate: profile.departureDate,
    unresolvedCount: result.issues.length,
    originalDocuments: ['宠物护照/免疫记录', '狂犬病疫苗记录', '健康证明'],
    lastSyncedAt,
    sourceIds: [...new Set(result.issues.flatMap((issue) => issue.sourceIds))],
  };
}
