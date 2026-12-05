import { GradeCurriculum } from './types';

export const grade8Curriculum: GradeCurriculum = {
  grade: '8',
  label: 'Grade 8',
  shortLabel: 'G8',
  isActive: false,
  statusNote: 'Ready for Data Plug-in (MDE 8.NS, 8.EE, 8.F, 8.G, 8.SP)',
  domains: [
    {
      id: '8.EE',
      code: '8.EE',
      name: 'Linear Equations & Systems',
      description: 'Slope-intercept decomposition and systems of equations.',
      nodes: [],
    },
    {
      id: '8.G',
      code: '8.G',
      name: 'Pythagorean Theorem & Transformations',
      description: 'Area proofs, coordinate distance, and congruence.',
      nodes: [],
    },
  ],
};
