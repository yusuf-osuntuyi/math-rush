import { GradeCurriculum } from './types';

export const grade7Curriculum: GradeCurriculum = {
  grade: '7',
  label: 'Grade 7',
  shortLabel: 'G7',
  isActive: false,
  statusNote: 'Ready for Data Plug-in (MDE 7.RP, 7.NS, 7.EE, 7.G, 7.SP)',
  domains: [
    {
      id: '7.RP',
      code: '7.RP',
      name: 'Proportional Reasoning & Percents',
      description: 'Constant of proportionality, markups, and percent change.',
      nodes: [],
    },
    {
      id: '7.NS',
      code: '7.NS',
      name: 'Rational Number Operations',
      description: 'Signed number lines, additive inverses, and rational arithmetic.',
      nodes: [],
    },
  ],
};
