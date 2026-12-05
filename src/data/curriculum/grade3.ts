import { GradeCurriculum } from './types';

export const grade3Curriculum: GradeCurriculum = {
  grade: '3',
  label: 'Grade 3',
  shortLabel: 'G3',
  isActive: false,
  statusNote: 'Ready for Data Plug-in (MDE 3.OA, 3.NBT, 3.NF, 3.MD, 3.G)',
  domains: [
    {
      id: '3.OA',
      code: '3.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Multiplication & division within 100 via equal groups, arrays, and distributive property.',
      nodes: [],
    },
    {
      id: '3.NF',
      code: '3.NF',
      name: 'Fractions as Numbers',
      description: 'Unit fractions, number line placement, and visual equivalence.',
      nodes: [],
    },
  ],
};
