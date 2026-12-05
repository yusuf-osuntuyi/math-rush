import { GradeCurriculum } from './types';

export const grade5Curriculum: GradeCurriculum = {
  grade: '5',
  label: 'Grade 5',
  shortLabel: 'G5',
  isActive: false,
  statusNote: 'Ready for Data Plug-in (MDE 5.OA, 5.NBT, 5.NF, 5.MD, 5.G)',
  domains: [
    {
      id: '5.NBT',
      code: '5.NBT',
      name: 'Decimals & Powers of 10',
      description: 'Place value to thousandths and decimal operations.',
      nodes: [],
    },
    {
      id: '5.NF',
      code: '5.NF',
      name: 'Fraction Multiplication & Division',
      description: 'Unlike denominators, scaling, and unit fraction division.',
      nodes: [],
    },
  ],
};
