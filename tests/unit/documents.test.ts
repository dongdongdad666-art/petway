import { describe, expect, it } from 'vitest';
import { evaluateDocument } from '../../src/domain/documents';
import { lowConfidenceRabiesDocument, mismatchedRabiesDocument, recognizedRabiesDocument } from '../fixtures/documents';

describe('evaluateDocument', () => {
  it('requests a retake when confidence is below the safe threshold', () => {
    expect(evaluateDocument({ kind: 'rabies-vaccine', petName: '米粒', confidence: 0.62 }, '米粒').status).toBe('needs-retake');
    expect(evaluateDocument(lowConfidenceRabiesDocument, '米粒').reasons.length).toBeGreaterThan(0);
  });

  it('requires review when identity is missing or inconsistent', () => {
    expect(evaluateDocument({ ...recognizedRabiesDocument, petName: '' }, '米粒').status).toBe('needs-review');
    expect(evaluateDocument(mismatchedRabiesDocument, '米粒').status).toBe('needs-review');
  });

  it('recognizes a sufficiently confident document with matching identity', () => {
    expect(evaluateDocument(recognizedRabiesDocument, '米粒')).toEqual({ status: 'recognized', reasons: [] });
  });

  it('binds recognition to the active profile identity', () => {
    const douDouDocument = { ...recognizedRabiesDocument, petName: '豆豆' };

    expect(evaluateDocument(douDouDocument, '豆豆')).toEqual({ status: 'recognized', reasons: [] });
    expect(evaluateDocument(recognizedRabiesDocument, '豆豆').status).toBe('needs-review');
  });

  it('accepts confidence exactly at the recognition threshold', () => {
    expect(evaluateDocument({ ...recognizedRabiesDocument, confidence: 0.75 }, '米粒').status).toBe('recognized');
  });
});
