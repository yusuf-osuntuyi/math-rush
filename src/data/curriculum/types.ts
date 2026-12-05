export type GradeId = 'K' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8';

export type VisualModelType =
  | 'ten-frame'
  | 'number-bond'
  | 'base-10'
  | 'number-line'
  | 'array-grid'
  | 'fraction-bar'
  | 'measurement-ruler'
  | 'shape-composer'
  | 'balance-scale'
  | 'tape-diagram'
  | 'coordinate-plane'
  | 'algebra-tiles';

export type StrategyActionId =
  | 'SPLIT'
  | 'MAKE_10'
  | 'FRIENDLY_CHUNKS'
  | 'VISUAL_MODEL'
  | 'LOCK_IN';

export interface StrategyTransform {
  label: string;
  explanation: string;
  /** Resulting decomposed expression, e.g. "8 + (2 + 3) -> 10 + 3" */
  transformedExpression: string;
  /** Optional partial values to highlight on the visual model */
  highlightParts?: number[];
}

export interface VisualPayload {
  /** Primary operands or quantities */
  a?: number;
  b?: number;
  c?: number;
  target?: number;
  /** For number-bond / decomposition */
  whole?: number;
  partA?: number;
  partB?: number;
  /** For arrays */
  rows?: number;
  cols?: number;
  /** For base-10 */
  hundreds?: number;
  tens?: number;
  ones?: number;
  secondNumber?: { hundreds?: number; tens?: number; ones?: number };
  /** For number line */
  min?: number;
  max?: number;
  start?: number;
  jumps?: number[];
  /** For fractions */
  numerator?: number;
  denominator?: number;
  shape?: 'circle' | 'rectangle';
  /** For measurement / clock / money / line-plot */
  subtype?: 'clock' | 'money' | 'ruler' | 'line-plot' | 'compare-attr' | 'shapes';
  hour?: number;
  minute?: number;
  coins?: Array<'quarter' | 'dime' | 'nickel' | 'penny' | 'dollar'>;
  unit?: 'in' | 'ft' | 'cm' | 'm' | 'cubes';
  lengthValue?: number;
  secondLengthValue?: number;
  linePlotData?: number[];
  shapeNames?: string[];
  comparisonItems?: { leftLabel: string; leftVal: number; rightLabel: string; rightVal: number };
  /** For tape-diagram */
  tapeA?: { label: string; parts: number; partValue?: string };
  tapeB?: { label: string; parts: number; partValue?: string };
  /** For coordinate-plane (4 quadrants) */
  points?: Array<{ x: number; y: number; label?: string }>;
  showRightTriangle?: boolean;
  /** For algebra-tiles */
  algebraTerms?: Array<{ coeff: number; label: string }>;
}

export interface GeneratedProblem {
  id: string;
  standardCode: string;
  prompt: string;
  expression: string;
  answer: string;
  acceptableAnswers?: string[];
  /** Optional quick-tap choices (ideal for mobile-first & K-2) */
  choices?: string[];
  inputMode: 'number' | 'choice' | 'comparison';
  visualModel: VisualModelType;
  alternateVisuals: VisualModelType[];
  visualData: VisualPayload;
  nextStepPrompt: string;
  hint: string;
  strategies: {
    SPLIT: StrategyTransform;
    MAKE_10: StrategyTransform;
    FRIENDLY_CHUNKS: StrategyTransform;
  };
  /** Maps a wrong answer to a misconception ID on the node's detour branch */
  diagnoseMisconception?: (wrongAnswer: string) => string | null;
}

export interface DetourNode {
  id: string;
  misconceptionId: string;
  title: string;
  misconceptionLabel: string;
  description: string;
  standardCode: string;
  generateProblem: () => GeneratedProblem;
}

export interface CurriculumNode {
  id: string;
  title: string;
  shortLabel: string;
  standardCode: string;
  description: string;
  tutorTip: string;
  generateProblem: () => GeneratedProblem;
  detours: DetourNode[];
}

export interface DomainCurriculum {
  id: string;
  code: string;
  name: string;
  description: string;
  nodes: CurriculumNode[];
}

export interface GradeCurriculum {
  grade: GradeId;
  label: string;
  shortLabel: string;
  isActive: boolean;
  statusNote: string;
  domains: DomainCurriculum[];
}

export interface MisconceptionLogEntry {
  id: string;
  timestamp: number;
  grade: GradeId;
  domainId: string;
  nodeId: string;
  nodeTitle: string;
  detourId: string;
  misconceptionLabel: string;
  problemExpression: string;
  studentAnswer: string;
  expectedAnswer: string;
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  score: number;
  grade: GradeId;
  streak: number;
  date: string;
}
