import { describe, it, expect } from 'vitest';
import { ALL_GRADES, CURRICULUM_REGISTRY } from './curriculumRegistry';

describe('Math Rush MDE K-8 Curriculum Registry', () => {
  it('registers all grades K through 8 with K-2 active and 3-8 ready', () => {
    expect(ALL_GRADES.map((g) => g.grade)).toEqual(['K', '1', '2', '3', '4', '5', '6', '7', '8']);
    expect(CURRICULUM_REGISTRY['K'].isActive).toBe(true);
    expect(CURRICULUM_REGISTRY['1'].isActive).toBe(true);
    expect(CURRICULUM_REGISTRY['2'].isActive).toBe(true);
    for (const g of ['3', '4', '5', '6', '7', '8'] as const) {
      expect(CURRICULUM_REGISTRY[g].isActive).toBe(false);
    }
  });

  it('has 6 to 8 main-trunk nodes per domain in K, 1, and 2 with working dynamic generators', () => {
    for (const g of ['K', '1', '2'] as const) {
      const grade = CURRICULUM_REGISTRY[g];
      expect(grade.domains.length).toBeGreaterThanOrEqual(3);
      for (const domain of grade.domains) {
        expect(domain.nodes.length).toBeGreaterThanOrEqual(6);
        expect(domain.nodes.length).toBeLessThanOrEqual(8);
        for (const node of domain.nodes) {
          const p1 = node.generateProblem();
          const p2 = node.generateProblem();
          expect(p1.prompt.length).toBeGreaterThan(5);
          expect(p1.expression.length).toBeGreaterThan(1);
          expect(p1.answer.length).toBeGreaterThan(0);
          expect(p1.strategies.SPLIT.label.length).toBeGreaterThan(0);
          expect(p1.strategies.MAKE_10.label.length).toBeGreaterThan(0);
          expect(p1.strategies.FRIENDLY_CHUNKS.label.length).toBeGreaterThan(0);
          expect(p1.id).not.toEqual(p2.id);

          for (const detour of node.detours) {
            const dp = detour.generateProblem();
            expect(dp.answer.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });
});
