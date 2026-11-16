import { describe, expect, it } from 'vitest';
import { buildTimeline } from '../../src/domain/timeline';
import { milletReady } from '../../src/data/scenarios';

describe('buildTimeline', () => {
  it('uses deterministic UTC-safe offsets for preparation tasks', () => {
    const tasks = buildTimeline(milletReady);

    expect(tasks).toHaveLength(4);
    expect(tasks[0].dueDate).toBe('2026-10-21');
    expect(tasks.map((task) => task.dueDate)).toEqual([
      '2026-10-21',
      '2026-11-20',
      '2027-02-08',
      '2027-02-17',
    ]);
    expect(tasks[0].sourceIds).toEqual(['ec-pet-entry']);
    expect(tasks[0].title).toContain('核验');
  });
});
