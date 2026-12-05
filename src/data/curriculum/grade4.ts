import { GradeCurriculum } from './types';

export const grade4Curriculum: GradeCurriculum = {
  grade: '4',
  label: 'Grade 4',
  shortLabel: 'G4',
  isActive: false,
  statusNote: 'Ready for Data Plug-in (MDE 4.OA, 4.NBT, 4.NF, 4.MD, 4.G)',
  domains: [
    {
      id: '4.NBT',
      code: '4.NBT',
      name: 'Multi-Digit Place Value & Operations',
      description: 'Partial products, area models, and multi-digit division.',
      nodes: [],
    },
    {
      id: '4.NF',
      code: '4.NF',
      name: 'Fraction Equivalence & Operations',
      description: 'Decomposing fractions, mixed numbers, and decimal notation.',
      nodes: [],
    },
  ],
};
