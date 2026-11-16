import { policies } from './policies';
import type { TravelProfile } from '../domain/types';

export const milletReady: TravelProfile = {
  origin: 'Shanghai',
  destination: 'Frankfurt',
  departureDate: '2027-02-18',
  carrier: 'Lufthansa',
  species: 'cat',
  petName: '米粒',
  combinedWeightKg: 6.8,
  carrierSizeCm: { length: 50, width: 35, height: 22 },
  transportMode: 'cabin',
};

export const missingCarrierSize: TravelProfile = { ...milletReady, carrierSizeCm: undefined };
export const cabinIneligible: TravelProfile = { ...milletReady, combinedWeightKg: 8.1 };
export const oversizedCarrierSize: TravelProfile = {
  ...milletReady,
  carrierSizeCm: { length: 56, width: 35, height: 22 },
};
export const expiredPolicies = policies.map((rule) => ({ ...rule, effectiveTo: '2026-09-06' }));
export const conflictingPolicies = [
  ...policies,
  { ...policies[0], id: 'lh-cabin-weight-conflict', value: 7 },
];
