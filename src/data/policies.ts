import type { PolicyRule } from '../domain/types';

export const policies: PolicyRule[] = [
  { id: 'lh-cabin-weight', sourceId: 'lufthansa-cabin-pet', carrier: 'Lufthansa', species: ['cat', 'dog'], transportMode: 'cabin', condition: 'max-weight-kg', value: 8, effectiveFrom: '2026-09-07', reviewStatus: 'reviewed' },
  { id: 'lh-cabin-length', sourceId: 'lufthansa-cabin-pet', carrier: 'Lufthansa', species: ['cat', 'dog'], transportMode: 'cabin', condition: 'max-carrier-length-cm', value: 55, effectiveFrom: '2026-09-07', reviewStatus: 'reviewed' },
  { id: 'lh-cabin-width', sourceId: 'lufthansa-cabin-pet', carrier: 'Lufthansa', species: ['cat', 'dog'], transportMode: 'cabin', condition: 'max-carrier-width-cm', value: 40, effectiveFrom: '2026-09-07', reviewStatus: 'reviewed' },
  { id: 'lh-cabin-height', sourceId: 'lufthansa-cabin-pet', carrier: 'Lufthansa', species: ['cat', 'dog'], transportMode: 'cabin', condition: 'max-carrier-height-cm', value: 23, effectiveFrom: '2026-09-07', reviewStatus: 'reviewed' },
];
