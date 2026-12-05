import { GradeCurriculum, GradeId, DomainCurriculum, CurriculumNode } from './types';
import { kindergartenCurriculum } from './kindergarten';
import { grade1Curriculum } from './grade1';
import { grade2Curriculum } from './grade2';
import { grade3Curriculum } from './grade3';
import { grade4Curriculum } from './grade4';
import { grade5Curriculum } from './grade5';
import { grade6Curriculum } from './grade6';
import { grade7Curriculum } from './grade7';
import { grade8Curriculum } from './grade8';

export * from './types';

export const CURRICULUM_REGISTRY: Record<GradeId, GradeCurriculum> = {
  K: kindergartenCurriculum,
  '1': grade1Curriculum,
  '2': grade2Curriculum,
  '3': grade3Curriculum,
  '4': grade4Curriculum,
  '5': grade5Curriculum,
  '6': grade6Curriculum,
  '7': grade7Curriculum,
  '8': grade8Curriculum,
};

export const ALL_GRADES: GradeCurriculum[] = [
  kindergartenCurriculum,
  grade1Curriculum,
  grade2Curriculum,
  grade3Curriculum,
  grade4Curriculum,
  grade5Curriculum,
  grade6Curriculum,
  grade7Curriculum,
  grade8Curriculum,
];

export function getGradeCurriculum(grade: GradeId): GradeCurriculum {
  return CURRICULUM_REGISTRY[grade];
}

export function getDomainCurriculum(grade: GradeId, domainId: string): DomainCurriculum | undefined {
  return CURRICULUM_REGISTRY[grade].domains.find((d) => d.id === domainId);
}

export function getCurriculumNode(grade: GradeId, domainId: string, nodeId: string): CurriculumNode | undefined {
  return getDomainCurriculum(grade, domainId)?.nodes.find((n) => n.id === nodeId);
}
