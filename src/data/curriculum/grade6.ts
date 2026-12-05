import { GradeCurriculum } from './types';

export const grade6Curriculum: GradeCurriculum = {
  grade: '6',
  label: 'Grade 6',
  shortLabel: 'G6',
  isActive: false,
  statusNote: 'Ready for Data Plug-in (MDE 6.RP, 6.NS, 6.EE, 6.G, 6.SP)',
  domains: [
    {
      id: '6.RP',
      code: '6.RP',
      name: 'Ratios & Proportional Relationships',
      description: 'Tape diagrams, double number lines, and unit rates.',
      nodes: [],
    },
    {
      id: '6.EE',
      code: '6.EE',
      name: 'Expressions & Equations',
      description: 'Algebraic decomposition, distributive property, and balance scales.',
      nodes: [],
    },
  ],
};
