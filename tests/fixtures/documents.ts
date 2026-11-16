import type { DemoDocument } from '../../src/domain/types';

export const recognizedRabiesDocument: DemoDocument = {
  kind: 'rabies-vaccine',
  petName: '米粒',
  issuedAt: '2026-10-01',
  confidence: 0.94,
};

export const lowConfidenceRabiesDocument: DemoDocument = {
  ...recognizedRabiesDocument,
  confidence: 0.62,
};

export const mismatchedRabiesDocument: DemoDocument = {
  ...recognizedRabiesDocument,
  petName: '豆豆',
};
