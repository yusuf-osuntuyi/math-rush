import {
  GradeCurriculum,
  CurriculumNode,
  DetourNode,
  GeneratedProblem,
  VisualModelType,
  VisualPayload,
} from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

interface ProblemSpec {
  standardCode: string;
  prompt: string;
  expression: string;
  answer: number;
  distractors: number[];
  minChoice?: number;
  visualModel: VisualModelType;
  alternateVisuals?: VisualModelType[];
  visualData: VisualPayload;
  nextStepPrompt: string;
  hint: string;
  splitExpr?: string;
  splitExp?: string;
  make10Expr?: string;
  make10Exp?: string;
  chunksExpr?: string;
  chunksExp?: string;
  diagnoseMisconception?: (wrongAnswer: string) => string | null;
}

function makeProblem(spec: ProblemSpec): GeneratedProblem {
  return {
    id: uid('prob'),
    standardCode: spec.standardCode,
    prompt: spec.prompt,
    expression: spec.expression,
    answer: String(spec.answer),
    choices: buildNumericChoices(spec.answer, spec.distractors, spec.minChoice ?? 0),
    inputMode: 'choice',
    visualModel: spec.visualModel,
    alternateVisuals: spec.alternateVisuals ?? [spec.visualModel],
    visualData: spec.visualData,
    nextStepPrompt: spec.nextStepPrompt,
    hint: spec.hint,
    strategies: {
      SPLIT: {
        label: 'Decompose',
        explanation: spec.splitExp ?? 'Break into simpler terms or shapes.',
        transformedExpression: spec.splitExpr ?? spec.expression,
      },
      MAKE_10: {
        label: 'Benchmark 100%',
        explanation: spec.make10Exp ?? 'Scale to 100% or unit rate 1.',
        transformedExpression: spec.make10Expr ?? spec.expression,
      },
      FRIENDLY_CHUNKS: {
        label: 'Friendly Chunks',
        explanation: spec.chunksExp ?? 'Use equivalent ratios or inverse operations.',
        transformedExpression: spec.chunksExpr ?? `${spec.answer}`,
      },
    },
    diagnoseMisconception: spec.diagnoseMisconception,
  };
}

function makeDetour(
  id: string,
  misconceptionId: string,
  title: string,
  misconceptionLabel: string,
  description: string,
  standardCode: string,
  fn: () => Omit<ProblemSpec, 'standardCode'>
): DetourNode {
  return {
    id,
    misconceptionId,
    title,
    misconceptionLabel,
    description,
    standardCode,
    generateProblem: () => makeProblem({ standardCode, ...fn() }),
  };
}

// =============================================================================
// 6.RP — Ratios & Proportional Relationships (6 nodes)
// =============================================================================
const rpNodes: CurriculumNode[] = [
  {
    id: '6.rp.1-ratio-language',
    title: 'Ratio Concepts & Language',
    shortLabel: 'Ratios',
    standardCode: '6.RP.A.1',
    description: 'Understand the concept of a ratio and scale ratios multiplicatively.',
    tutorTip: 'Equivalent ratios MULTIPLY both parts by the same number, never add!',
    detours: [
      makeDetour(
        '6.rp.1-detour-scale',
        'added-to-ratio-instead-of-multiplying',
        'Detour: Scale Both Parts by the Same Factor',
        'Added a constant to both parts of a ratio instead of multiplying',
        'Multiply both parts of the ratio by the same scale factor.',
        '6.RP.A.1',
        () => {
          const a = 2;
          const b = 3;
          const k = randInt(2, 4);
          return {
            prompt: `Red to blue tiles is ${a}:${b}. With ${a * k} red tiles, how many blue tiles?`,
            expression: `${a}:${b} = ${a * k}:?`,
            answer: b * k,
            distractors: [b + (a * k - a), b + k, a * k],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Red', parts: a, partValue: String(k) }, tapeB: { label: 'Blue', parts: b, partValue: String(k) } },
            nextStepPrompt: `Each part = ${k}. Multiply ${b} × ${k}.`,
            hint: `${b} × ${k} = ${b * k}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(2, 5);
      const b = randInt(3, 7);
      const k = randInt(2, 5);
      const ans = b * k;
      return makeProblem({
        standardCode: '6.RP.A.1',
        prompt: `A recipe uses ${a} cups flour to ${b} cups milk. With ${a * k} cups flour, how many cups milk?`,
        expression: `${a}:${b} = ${a * k}:?`,
        answer: ans,
        distractors: [b + (a * k - a), ans + b, Math.max(1, ans - b)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Flour', parts: a, partValue: String(k) }, tapeB: { label: 'Milk', parts: b, partValue: String(k) } },
        nextStepPrompt: `Multiply both parts of ${a}:${b} by ${k}.`,
        hint: `${b} × ${k} = ${ans} cups.`,
        diagnoseMisconception: () => 'added-to-ratio-instead-of-multiplying',
      });
    },
  },
  {
    id: '6.rp.2-unit-rate',
    title: 'Unit Rates',
    shortLabel: 'Unit Rates',
    standardCode: '6.RP.A.2',
    description: 'Understand the concept of a unit rate a/b associated with a ratio a:b.',
    tutorTip: 'Unit rate = total quantity ÷ number of units.',
    detours: [
      makeDetour(
        '6.rp.2-detour-unit',
        'inverted-unit-rate',
        'Detour: Divide Total by Units',
        'Inverted or subtracted instead of dividing total by units',
        'Find the amount for 1 unit by dividing.',
        '6.RP.A.2',
        () => {
          const hrs = randInt(3, 5);
          const mph = randInt(40, 60);
          const miles = hrs * mph;
          return {
            prompt: `A car travels ${miles} miles in ${hrs} hours. Miles per 1 hour?`,
            expression: `${miles} ÷ ${hrs} = ?`,
            answer: mph,
            distractors: [miles - hrs, mph + 10, hrs],
            minChoice: 10,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `${miles} mi`, parts: hrs, partValue: '?' } },
            nextStepPrompt: `Divide ${miles} ÷ ${hrs}.`,
            hint: `${mph} mph.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const qty = randInt(4, 8);
      const priceEach = randInt(3, 9);
      const total = qty * priceEach;
      return makeProblem({
        standardCode: '6.RP.A.2',
        prompt: `${qty} notebooks cost \$${total}. What is the unit price per notebook?`,
        expression: `\$${total} ÷ ${qty} = ?`,
        answer: priceEach,
        distractors: [total - qty, priceEach + 2, Math.max(1, priceEach - 1)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `\$${total}`, parts: qty, partValue: '?' } },
        nextStepPrompt: `Divide \$${total} by ${qty}.`,
        hint: `\$${priceEach} per notebook.`,
        diagnoseMisconception: () => 'inverted-unit-rate',
      });
    },
  },
  {
    id: '6.rp.3-ratio-tables',
    title: 'Equivalent Ratio Tables',
    shortLabel: 'Ratio Tables',
    standardCode: '6.RP.A.3a',
    description: 'Make tables of equivalent ratios and find missing values.',
    tutorTip: 'Find the unit rate for 1, then multiply to reach the target column.',
    detours: [
      makeDetour(
        '6.rp.3-detour-table',
        'added-columns-instead-of-scaling',
        'Detour: Find the Unit Rate First',
        'Added horizontally instead of scaling proportionally',
        'Find the value for 1 unit, then scale up.',
        '6.RP.A.3a',
        () => {
          const unit = randInt(4, 7);
          return {
            prompt: `Ratio table: (2, ${2 * unit}), (4, ${4 * unit}), (5, ?). Find the missing value.`,
            expression: `5 × ${unit} = ?`,
            answer: 5 * unit,
            distractors: [4 * unit + 1, 5 + unit, 6 * unit],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: '5 units', parts: 5, partValue: String(unit) } },
            nextStepPrompt: `1 unit = ${unit}. Multiply 5 × ${unit}.`,
            hint: `${5 * unit}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const unit = randInt(3, 8);
      const x1 = 3;
      const x2 = 7;
      const y1 = x1 * unit;
      const y2 = x2 * unit;
      return makeProblem({
        standardCode: '6.RP.A.3a',
        prompt: `In an equivalent ratio table, ${x1} packs cost \$${y1}. How much do ${x2} packs cost?`,
        expression: `${x1}:\$${y1} = ${x2}:?`,
        answer: y2,
        distractors: [y1 + (x2 - x1), y2 + unit, Math.max(1, y2 - unit)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${x2} packs`, parts: x2, partValue: String(unit) } },
        nextStepPrompt: `1 pack = \$${y1} ÷ ${x1} = \$${unit}. Multiply by ${x2}.`,
        hint: `\$${y2}.`,
        diagnoseMisconception: () => 'added-columns-instead-of-scaling',
      });
    },
  },
  {
    id: '6.rp.3-speed-rate',
    title: 'Constant Speed & Rate Problems',
    shortLabel: 'Speed & Rate',
    standardCode: '6.RP.A.3b',
    description: 'Solve unit rate problems including constant speed and unit pricing.',
    tutorTip: 'Distance = Speed × Time; Time = Distance ÷ Speed.',
    detours: [
      makeDetour(
        '6.rp.3-detour-speed',
        'multiplied-instead-of-divided-rate',
        'Detour: Time = Distance ÷ Speed',
        'Subtracted or multiplied when solving for time',
        'Divide total distance by constant speed.',
        '6.RP.A.3b',
        () => {
          const speed = 50;
          const hrs = randInt(3, 6);
          const dist = speed * hrs;
          return {
            prompt: `At ${speed} mph, how many hours to drive ${dist} miles?`,
            expression: `${dist} ÷ ${speed} = ? hr`,
            answer: hrs,
            distractors: [dist - speed, hrs + 1, Math.max(1, hrs - 1)],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: 0, max: dist, start: 0, target: dist },
            nextStepPrompt: `Divide ${dist} ÷ ${speed}.`,
            hint: `${hrs} hours.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const speed = pickRandom([45, 55, 60, 65]);
      const hrs = randInt(3, 6);
      const dist = speed * hrs;
      return makeProblem({
        standardCode: '6.RP.A.3b',
        prompt: `A train travels at ${speed} mph for ${hrs} hours. How many miles does it travel?`,
        expression: `${speed} × ${hrs} = ?`,
        answer: dist,
        distractors: [speed + hrs, dist - speed, dist + speed],
        minChoice: 10,
        visualModel: 'number-line',
        visualData: { min: 0, max: dist, start: 0, target: dist },
        nextStepPrompt: `Multiply ${speed} × ${hrs}.`,
        hint: `${dist} miles.`,
        diagnoseMisconception: () => 'multiplied-instead-of-divided-rate',
      });
    },
  },
  {
    id: '6.rp.3-percent-of-quantity',
    title: 'Find a Percent of a Quantity',
    shortLabel: 'Percent Of',
    standardCode: '6.RP.A.3c',
    description: 'Find a percent of a quantity as a rate per 100.',
    tutorTip: 'Use 10% (divide by 10) or 25% (divide by 4) as friendly anchors!',
    detours: [
      makeDetour(
        '6.rp.3-detour-pct',
        'forgot-divide-by-100',
        'Detour: 25% = 1/4',
        'Subtracted percent or forgot to divide by 100',
        'Convert 25% to 1/4 and divide the whole by 4.',
        '6.RP.A.3c',
        () => {
          const whole = pickRandom([40, 60, 80]);
          const ans = whole / 4;
          return {
            prompt: `Find 25% of ${whole}. (Hint: 25% = 1/4)`,
            expression: `25% of ${whole} = ?`,
            answer: ans,
            distractors: [whole - 25, whole / 2, ans + 5],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: 1, denominator: 4, shape: 'rectangle' },
            nextStepPrompt: `Divide ${whole} ÷ 4.`,
            hint: `${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const pct = pickRandom([10, 20, 25, 50, 75]);
      const whole = pickRandom([40, 60, 80, 120]);
      const ans = (pct * whole) / 100;
      return makeProblem({
        standardCode: '6.RP.A.3c',
        prompt: `What is ${pct}% of ${whole}?`,
        expression: `${pct}% × ${whole} = ?`,
        answer: ans,
        distractors: [whole - pct, ans + 10, Math.max(1, ans - 5)],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: pct / 5, denominator: 20, shape: 'rectangle' },
        nextStepPrompt: `Find 10% (${whole / 10}) or use a fraction equivalent.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'forgot-divide-by-100',
      });
    },
  },
  {
    id: '6.rp.3-find-whole-from-percent',
    title: 'Find the Whole Given a Percent',
    shortLabel: 'Find Whole %',
    standardCode: '6.RP.A.3c',
    description: 'Solve problems involving finding the whole, given a part and the percent.',
    tutorTip: 'Scale up from the given percent to 100%!',
    detours: [
      makeDetour(
        '6.rp.3-detour-whole',
        'took-percent-of-part-instead',
        'Detour: Scale Up to 100%',
        'Took a percent of the part instead of scaling up to 100%',
        'Four 25% blocks make 100%, so multiply the part by 4.',
        '6.RP.A.3c',
        () => {
          const part = randInt(6, 15);
          return {
            prompt: `${part} is 25% of what number?`,
            expression: `25% → ${part}, 100% → ?`,
            answer: part * 4,
            distractors: [part * 2, part + 25, part * 5],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: '100%', parts: 4, partValue: String(part) } },
            nextStepPrompt: `Multiply ${part} × 4.`,
            hint: `${part * 4}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const pct = pickRandom([20, 25, 50]);
      const mult = 100 / pct;
      const part = randInt(8, 25);
      const whole = part * mult;
      return makeProblem({
        standardCode: '6.RP.A.3c',
        prompt: `${part} students represent ${pct}% of the band. Total students (100%)?`,
        expression: `${pct}% = ${part} → 100% = ?`,
        answer: whole,
        distractors: [part + pct, Math.floor((part * pct) / 100), whole + part],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: '100%', parts: mult, partValue: String(part) } },
        nextStepPrompt: `${mult} groups of ${pct}% make 100%. Multiply ${part} × ${mult}.`,
        hint: `${whole}.`,
        diagnoseMisconception: () => 'took-percent-of-part-instead',
      });
    },
  },
];

// =============================================================================
// 6.NS — The Number System (6 nodes)
// =============================================================================
const nsNodes: CurriculumNode[] = [
  {
    id: '6.ns.1-divide-fractions',
    title: 'Divide Fractions by Fractions',
    shortLabel: 'Divide Frac',
    standardCode: '6.NS.A.1',
    description: 'Interpret and compute quotients of fractions.',
    tutorTip: 'Multiply the first fraction by the reciprocal (flipped) of the divisor!',
    detours: [
      makeDetour(
        '6.ns.1-detour-recip',
        'forgot-to-invert-divisor',
        'Detour: Multiply by Reciprocal',
        'Multiplied without inverting the divisor',
        'Flip the second fraction before multiplying.',
        '6.NS.A.1',
        () => ({
          prompt: `How many 1/4s are in 3/4? (3/4 ÷ 1/4)`,
          expression: `3/4 ÷ 1/4 = ?`,
          answer: 3,
          distractors: [1, 4, 12],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `(3/4) × (4/1) = ?`,
          hint: `3.`,
        })
      ),
    ],
    generateProblem: () => {
      const cases = [
        { n1: 3, d1: 4, n2: 1, d2: 8, ans: 6 },
        { n1: 2, d1: 3, n2: 1, d2: 6, ans: 4 },
        { n1: 5, d1: 6, n2: 1, d2: 6, ans: 5 },
        { n1: 4, d1: 5, n2: 2, d2: 5, ans: 2 },
      ];
      const c = pickRandom(cases);
      return makeProblem({
        standardCode: '6.NS.A.1',
        prompt: `Evaluate (${c.n1}/${c.d1}) ÷ (${c.n2}/${c.d2}).`,
        expression: `(${c.n1}/${c.d1}) ÷ (${c.n2}/${c.d2}) = ?`,
        answer: c.ans,
        distractors: [c.ans + 2, Math.max(1, c.ans - 1), c.d1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: c.n1, denominator: c.d1, shape: 'rectangle' },
        nextStepPrompt: `Multiply (${c.n1}/${c.d1}) × (${c.d2}/${c.n2}).`,
        hint: `${c.ans}.`,
        diagnoseMisconception: () => 'forgot-to-invert-divisor',
      });
    },
  },
  {
    id: '6.ns.3-decimal-ops',
    title: 'Multi-Digit Decimal Operations',
    shortLabel: 'Decimal Ops',
    standardCode: '6.NS.B.3',
    description: 'Fluently add, subtract, multiply, and divide multi-digit decimals.',
    tutorTip: 'Convert dollars to cents or estimate first to verify decimal placement.',
    detours: [
      makeDetour(
        '6.ns.3-detour-dec',
        'misplaced-decimal-point',
        'Detour: Estimate to Check Decimal Place',
        'Misplaced decimal point in decimal multiplication',
        'Use repeated addition of tenths.',
        '6.NS.B.3',
        () => {
          const a = randInt(2, 5);
          const b = 15;
          return {
            prompt: `${a} × 1.5 = ? tenths (e.g., 4.5 = 45 tenths)`,
            expression: `${a} × 15 tenths = ?`,
            answer: a * b,
            distractors: [a + b, a * 10 + 5, a * b + 10],
            minChoice: 10,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Tenths', parts: a, partValue: '15' } },
            nextStepPrompt: `Multiply ${a} × 15.`,
            hint: `${a * b} tenths.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const qty = randInt(4, 8);
      const unitCents = pickRandom([125, 150, 225, 250]);
      const ansCents = qty * unitCents;
      return makeProblem({
        standardCode: '6.NS.B.3',
        prompt: `Multiply ${qty} × \$${(unitCents / 100).toFixed(2)} = ? cents total`,
        expression: `${qty} × ${unitCents}¢ = ?¢`,
        answer: ansCents,
        distractors: [ansCents / 10, ansCents + 100, ansCents - 50],
        minChoice: 10,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Total ¢', parts: qty, partValue: String(unitCents) } },
        nextStepPrompt: `Multiply ${qty} × ${unitCents}.`,
        hint: `${ansCents}¢.`,
        diagnoseMisconception: () => 'misplaced-decimal-point',
      });
    },
  },
  {
    id: '6.ns.4-gcf-lcm',
    title: 'GCF, LCM & Distributive Property',
    shortLabel: 'GCF & LCM',
    standardCode: '6.NS.B.4',
    description: 'Find the greatest common factor (GCF) and least common multiple (LCM).',
    tutorTip: 'GCF is the largest number that divides BOTH numbers evenly.',
    detours: [
      makeDetour(
        '6.ns.4-detour-gcf',
        'confused-gcf-and-lcm',
        'Detour: GCF Divides Both; LCM Is a Multiple',
        'Confused GCF with LCM',
        'List factors of both numbers and pick the greatest common one.',
        '6.NS.B.4',
        () => ({
          prompt: `Find the Greatest Common Factor (GCF) of 12 and 18.`,
          expression: `GCF(12, 18) = ?`,
          answer: 6,
          distractors: [36, 3, 2],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 2, cols: 6 },
          nextStepPrompt: `Largest factor dividing 12 and 18.`,
          hint: `6 divides both 12 and 18.`,
        })
      ),
    ],
    generateProblem: () => {
      const pairs = [
        { a: 12, b: 16, gcf: 4, lcm: 48 },
        { a: 15, b: 20, gcf: 5, lcm: 60 },
        { a: 18, b: 24, gcf: 6, lcm: 72 },
        { a: 14, b: 21, gcf: 7, lcm: 42 },
      ];
      const p = pickRandom(pairs);
      return makeProblem({
        standardCode: '6.NS.B.4',
        prompt: `What is the Greatest Common Factor (GCF) of ${p.a} and ${p.b}?`,
        expression: `GCF(${p.a}, ${p.b}) = ?`,
        answer: p.gcf,
        distractors: [p.lcm, p.gcf * 2, Math.max(1, p.gcf - 1)],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: 2, cols: p.gcf },
        nextStepPrompt: `Find the largest number dividing both ${p.a} and ${p.b}.`,
        hint: `GCF = ${p.gcf}.`,
        diagnoseMisconception: () => 'confused-gcf-and-lcm',
      });
    },
  },
  {
    id: '6.ns.5-integers-direction',
    title: 'Positive & Negative Integers',
    shortLabel: 'Integers',
    standardCode: '6.NS.C.5',
    description: 'Understand positive and negative numbers describing opposite directions.',
    tutorTip: 'Moving UP or RIGHT from a negative number passes through 0 first.',
    detours: [
      makeDetour(
        '6.ns.5-detour-sign',
        'ignored-negative-direction',
        'Detour: Below Zero = Negative',
        'Ignored the negative sign of the starting elevation',
        'Jump from the negative start to 0 first, then continue positive.',
        '6.NS.C.5',
        () => ({
          prompt: `Temperature is -3°F and rises by 8°F. New temperature?`,
          expression: `-3 + 8 = ?`,
          answer: 5,
          distractors: [-11, 7, 11],
          minChoice: -15,
          visualModel: 'number-line',
          visualData: { min: -6, max: 8, start: -3, target: 5 },
          nextStepPrompt: `3 units up reaches 0, then 5 more reaches 5.`,
          hint: `5°F.`,
        })
      ),
    ],
    generateProblem: () => {
      const start = -randInt(2, 6);
      const rise = randInt(7, 12);
      const ans = start + rise;
      return makeProblem({
        standardCode: '6.NS.C.5',
        prompt: `An elevator starts at floor ${start} and goes UP ${rise} floors. Which floor is it on now?`,
        expression: `${start} + ${rise} = ?`,
        answer: ans,
        distractors: [Math.abs(start) + rise, rise, ans - 2],
        minChoice: -10,
        visualModel: 'number-line',
        visualData: { min: -8, max: 10, start, target: ans },
        nextStepPrompt: `Use ${Math.abs(start)} floors to reach 0, then add the rest.`,
        hint: `Floor ${ans}.`,
        diagnoseMisconception: () => 'ignored-negative-direction',
      });
    },
  },
  {
    id: '6.ns.7-absolute-value',
    title: 'Absolute Value & Ordering Rationals',
    shortLabel: 'Absolute Value',
    standardCode: '6.NS.C.7',
    description: 'Understand absolute value as distance from 0 on the number line.',
    tutorTip: 'Absolute value |x| is ALWAYS non-negative because distance is >= 0.',
    detours: [
      makeDetour(
        '6.ns.7-detour-abs',
        'kept-negative-sign-in-abs',
        'Detour: Distance Is Always Non-Negative',
        'Kept a negative sign on an absolute value',
        'Measure distance from 0 regardless of left/right direction.',
        '6.NS.C.7',
        () => {
          const n = randInt(4, 12);
          return {
            prompt: `What is |-${n}| (distance from -${n} to 0)?`,
            expression: `|-${n}| = ?`,
            answer: n,
            distractors: [0, n - 1, n + 1],
            minChoice: 0,
            visualModel: 'number-line',
            visualData: { min: -n - 2, max: n + 2, start: -n, target: 0 },
            nextStepPrompt: `Count units from -${n} to 0.`,
            hint: `${n}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const depth = randInt(12, 35);
      const elev = randInt(5, 11);
      return makeProblem({
        standardCode: '6.NS.C.7',
        prompt: `A diver is at -${depth} ft and a gull is at +${elev} ft. Which has a GREATER distance from 0 ft? Enter that distance.`,
        expression: `max(|-${depth}|, |${elev}|) = ?`,
        answer: depth,
        distractors: [elev, depth - elev, depth + elev],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: -depth, max: elev + 5, start: -depth, target: 0 },
        nextStepPrompt: `Compare |-${depth}| and |${elev}|.`,
        hint: `${depth} ft.`,
        diagnoseMisconception: () => 'kept-negative-sign-in-abs',
      });
    },
  },
  {
    id: '6.ns.8-four-quadrants',
    title: 'Distance Across 4 Quadrants',
    shortLabel: '4 Quadrants',
    standardCode: '6.NS.C.8',
    description: 'Graph points in all four quadrants and find horizontal/vertical distances.',
    tutorTip: 'When points are on opposite sides of an axis, ADD their absolute distances to the axis!',
    detours: [
      makeDetour(
        '6.ns.8-detour-dist',
        'subtracted-instead-of-adding-abs',
        'Detour: Add Distances Across Quadrants',
        'Subtracted absolute values instead of adding when crossing an axis',
        'Count from -3 to 0 (3 units), plus 0 to 4 (4 units).',
        '6.NS.C.8',
        () => ({
          prompt: `Find the distance between (-3, 2) and (4, 2).`,
          expression: `|-3| + |4| = ?`,
          answer: 7,
          distractors: [1, 5, 12],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: -5, max: 6, start: -3, target: 4 },
          nextStepPrompt: `Add 3 + 4.`,
          hint: `7 units.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = -randInt(2, 6);
      const b = randInt(2, 7);
      const dist = Math.abs(a) + b;
      return makeProblem({
        standardCode: '6.NS.C.8',
        prompt: `What is the distance between (${a}, 5) and (${b}, 5)?`,
        expression: `|${a}| + |${b}| = ?`,
        answer: dist,
        distractors: [Math.abs(b + a), Math.abs(a), b],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: -8, max: 8, start: a, target: b },
        nextStepPrompt: `Add |${a}| + |${b}| across the y-axis.`,
        hint: `${dist} units.`,
        diagnoseMisconception: () => 'subtracted-instead-of-adding-abs',
      });
    },
  },
];

// =============================================================================
// 6.EE — Expressions & Equations (6 nodes)
// =============================================================================
const eeNodes: CurriculumNode[] = [
  {
    id: '6.ee.1-exponents',
    title: 'Whole-Number Exponents',
    shortLabel: 'Exponents',
    standardCode: '6.EE.A.1',
    description: 'Write and evaluate numerical expressions involving whole-number exponents.',
    tutorTip: 'b^e means multiply b by itself e times — NEVER b × e!',
    detours: [
      makeDetour(
        '6.ee.1-detour-exp',
        'multiplied-base-by-exponent',
        'Detour: Exponent = Repeated Multiplication',
        'Multiplied base × exponent instead of repeated multiplication',
        'Expand b³ as b × b × b.',
        '6.EE.A.1',
        () => {
          const base = randInt(2, 4);
          const ans = base ** 3;
          return {
            prompt: `Evaluate ${base}³ (${base} × ${base} × ${base}).`,
            expression: `${base}³ = ?`,
            answer: ans,
            distractors: [base * 3, base + 3, base * base],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: base, cols: base },
            nextStepPrompt: `Multiply ${base} × ${base} = ${base * base}, then × ${base}.`,
            hint: `${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const cases = [
        { b: 2, e: 4, ans: 16 },
        { b: 3, e: 3, ans: 27 },
        { b: 4, e: 3, ans: 64 },
        { b: 5, e: 3, ans: 125 },
      ];
      const c = pickRandom(cases);
      return makeProblem({
        standardCode: '6.EE.A.1',
        prompt: `Evaluate ${c.b}^${c.e}.`,
        expression: `${c.b}^${c.e} = ?`,
        answer: c.ans,
        distractors: [c.b * c.e, c.b ** 2, c.ans + c.b],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: c.b, cols: c.b },
        nextStepPrompt: `Multiply ${c.b} together ${c.e} times.`,
        hint: `${c.ans}.`,
        diagnoseMisconception: () => 'multiplied-base-by-exponent',
      });
    },
  },
  {
    id: '6.ee.2-evaluate-variables',
    title: 'Evaluate Algebraic Expressions',
    shortLabel: 'Evaluate Expr',
    standardCode: '6.EE.A.2c',
    description: 'Evaluate expressions at specific values of their variables.',
    tutorTip: 'Remember that 3n means 3 × n, not putting digits side-by-side.',
    detours: [
      makeDetour(
        '6.ee.2-detour-sub',
        'concatenated-instead-of-multiplied',
        'Detour: 3x Means 3 × x',
        'Concatenated coefficient and variable instead of multiplying',
        'Substitute x inside parentheses: 3(x) + k.',
        '6.EE.A.2c',
        () => {
          const x = randInt(3, 7);
          const c = randInt(2, 5);
          const k = randInt(2, 6);
          const ans = c * x + k;
          return {
            prompt: `Evaluate ${c}x + ${k} when x = ${x}.`,
            expression: `${c}(${x}) + ${k} = ?`,
            answer: ans,
            distractors: [c * 10 + x + k, c + x + k, ans + c],
            minChoice: 1,
            visualModel: 'algebra-tiles',
            visualData: { algebraTerms: [{ coeff: c, label: 'x' }, { coeff: k, label: '1' }] },
            nextStepPrompt: `Multiply ${c} × ${x}, then add ${k}.`,
            hint: `${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const x = randInt(3, 8);
      const a = randInt(2, 5);
      const b = randInt(4, 9);
      const ans = a * x + b;
      return makeProblem({
        standardCode: '6.EE.A.2c',
        prompt: `Evaluate ${a}n + ${b} when n = ${x}.`,
        expression: `${a}(${x}) + ${b} = ?`,
        answer: ans,
        distractors: [a * 10 + x + b, a + x + b, ans - a],
        minChoice: 1,
        visualModel: 'algebra-tiles',
        visualData: { algebraTerms: [{ coeff: a, label: 'n' }, { coeff: b, label: '1' }] },
        nextStepPrompt: `Replace n with ${x}: (${a} × ${x}) + ${b}.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'concatenated-instead-of-multiplied',
      });
    },
  },
  {
    id: '6.ee.3-equivalent-expressions',
    title: 'Equivalent Expressions & Distributive Property',
    shortLabel: 'Distribute',
    standardCode: '6.EE.A.3',
    description: 'Apply properties of operations to generate equivalent expressions.',
    tutorTip: 'Multiply the outside factor by EVERY term inside the parentheses!',
    detours: [
      makeDetour(
        '6.ee.3-detour-dist',
        'forgot-distribute-to-second-term',
        'Detour: Distribute to Every Term',
        'Forgot to multiply the second term inside parentheses',
        'Multiply k by both x and the constant.',
        '6.EE.A.3',
        () => {
          const k = randInt(2, 4);
          const c = randInt(2, 5);
          return {
            prompt: `Expand ${k}(x + ${c}) = ${k}x + ?. What is the constant term?`,
            expression: `${k}(x + ${c}) = ${k}x + ?`,
            answer: k * c,
            distractors: [c, k + c, k * c + 1],
            minChoice: 1,
            visualModel: 'algebra-tiles',
            visualData: { algebraTerms: [{ coeff: k, label: 'x' }, { coeff: k * c, label: '1' }] },
            nextStepPrompt: `Multiply ${k} × ${c}.`,
            hint: `${k * c}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const k = randInt(3, 6);
      const b = randInt(2, 7);
      const ans = k * b;
      return makeProblem({
        standardCode: '6.EE.A.3',
        prompt: `Use the distributive property: ${k}(2x + ${b}) = ${2 * k}x + ?. Find the missing number.`,
        expression: `${k}(2x + ${b}) = ${2 * k}x + ?`,
        answer: ans,
        distractors: [b, k + b, ans + k],
        minChoice: 1,
        visualModel: 'algebra-tiles',
        visualData: { algebraTerms: [{ coeff: 2 * k, label: 'x' }, { coeff: ans, label: '1' }] },
        nextStepPrompt: `Multiply ${k} × ${b}.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'forgot-distribute-to-second-term',
      });
    },
  },
  {
    id: '6.ee.6-write-equations',
    title: 'Solve One-Step Equations (+ / −)',
    shortLabel: 'Solve x + p = q',
    standardCode: '6.EE.B.7',
    description: 'Write and solve equations of the form x + p = q.',
    tutorTip: 'Keep the balance scale level by doing the inverse operation to both sides.',
    detours: [
      makeDetour(
        '6.ee.6-detour-add',
        'added-instead-of-subtracted',
        'Detour: Inverse Operation',
        'Added p instead of subtracting p from both sides',
        'Subtract p from q to isolate x.',
        '6.EE.B.7',
        () => {
          const p = randInt(5, 12);
          const x = randInt(6, 15);
          const q = x + p;
          return {
            prompt: `Solve for x: x + ${p} = ${q}`,
            expression: `x + ${p} = ${q}`,
            answer: x,
            distractors: [q + p, x + 2, Math.max(1, x - 2)],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a: p, target: q },
            nextStepPrompt: `Subtract ${p} from ${q}.`,
            hint: `x = ${x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const p = randInt(7, 18);
      const x = randInt(8, 25);
      const q = x + p;
      return makeProblem({
        standardCode: '6.EE.B.7',
        prompt: `Solve for x: x + ${p} = ${q}`,
        expression: `x + ${p} = ${q}`,
        answer: x,
        distractors: [q + p, x + 3, Math.max(1, x - 3)],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a: p, target: q },
        nextStepPrompt: `Subtract ${p} from both sides.`,
        hint: `x = ${x}.`,
        diagnoseMisconception: () => 'added-instead-of-subtracted',
      });
    },
  },
  {
    id: '6.ee.7-solve-mult-eq',
    title: 'Solve One-Step Equations (px = q)',
    shortLabel: 'Solve px = q',
    standardCode: '6.EE.B.7',
    description: 'Solve equations of the form px = q for nonnegative rational numbers.',
    tutorTip: 'Divide both sides by the coefficient p.',
    detours: [
      makeDetour(
        '6.ee.7-detour-mult',
        'subtracted-coefficient-instead-of-dividing',
        'Detour: Divide by the Coefficient',
        'Subtracted p from q instead of dividing q by p',
        'Undo multiplication by dividing.',
        '6.EE.B.7',
        () => {
          const p = randInt(3, 7);
          const x = randInt(4, 9);
          const q = p * x;
          return {
            prompt: `Solve for x: ${p}x = ${q}`,
            expression: `${p}x = ${q}`,
            answer: x,
            distractors: [q - p, q * p, x + 1],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a: p, target: q },
            nextStepPrompt: `Divide ${q} ÷ ${p}.`,
            hint: `x = ${x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const p = randInt(4, 9);
      const x = randInt(4, 12);
      const q = p * x;
      return makeProblem({
        standardCode: '6.EE.B.7',
        prompt: `Solve for x: ${p}x = ${q}`,
        expression: `${p}x = ${q}`,
        answer: x,
        distractors: [q - p, x + 2, Math.max(1, x - 2)],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a: p, target: q },
        nextStepPrompt: `Divide ${q} by ${p}.`,
        hint: `x = ${x}.`,
        diagnoseMisconception: () => 'subtracted-coefficient-instead-of-dividing',
      });
    },
  },
  {
    id: '6.ee.8-inequalities',
    title: 'Inequalities & Solution Sets',
    shortLabel: 'Inequalities',
    standardCode: '6.EE.B.8',
    description: 'Write an inequality x > c or x < c and test boundary solutions.',
    tutorTip: 'Strict > excludes the boundary; ≥ ("at least") includes it!',
    detours: [
      makeDetour(
        '6.ee.8-detour-strict',
        'included-boundary-on-strict-inequality',
        'Detour: Strictly Greater (>) Excludes Boundary',
        'Included the boundary value in a strict > inequality',
        'Find the smallest integer strictly greater than c.',
        '6.EE.B.8',
        () => {
          const c = randInt(5, 10);
          return {
            prompt: `What is the SMALLEST whole-number solution to x > ${c}?`,
            expression: `x > ${c}`,
            answer: c + 1,
            distractors: [c, c - 1, c + 2],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: c - 2, max: c + 5, start: c + 1 },
            nextStepPrompt: `x must be strictly larger than ${c}.`,
            hint: `${c + 1}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const minHeight = randInt(42, 54);
      return makeProblem({
        standardCode: '6.EE.B.8',
        prompt: `Riders must be AT LEAST ${minHeight} inches tall (h ≥ ${minHeight}). Minimum height allowed?`,
        expression: `h ≥ ${minHeight}`,
        answer: minHeight,
        distractors: [minHeight + 1, minHeight - 1, minHeight + 2],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: minHeight - 4, max: minHeight + 4, start: minHeight },
        nextStepPrompt: `"At least" includes ${minHeight}.`,
        hint: `${minHeight} inches.`,
        diagnoseMisconception: () => 'included-boundary-on-strict-inequality',
      });
    },
  },
];

// =============================================================================
// 6.G — Geometry (6 nodes)
// =============================================================================
const gNodes: CurriculumNode[] = [
  {
    id: '6.g.1-triangle-area',
    title: 'Area of Triangles',
    shortLabel: 'Triangle Area',
    standardCode: '6.G.A.1',
    description: 'Find the area of right and general triangles by composing into rectangles.',
    tutorTip: 'Every triangle is HALF of a rectangle: A = 1/2 × base × height.',
    detours: [
      makeDetour(
        '6.g.1-detour-half',
        'forgot-half-in-triangle-area',
        'Detour: A Triangle Is Half of a Rectangle',
        'Forgot to divide base × height by 2',
        'Divide the rectangle area by 2 to get the triangle area.',
        '6.G.A.1',
        () => {
          const b = randInt(4, 8);
          const h = randInt(3, 6) * 2;
          const area = (b * h) / 2;
          return {
            prompt: `Find the area of a triangle with base ${b} cm and height ${h} cm.`,
            expression: `1/2 × ${b} × ${h} = ?`,
            answer: area,
            distractors: [b * h, b + h, area + b],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: h, cols: b },
            nextStepPrompt: `Compute (${b} × ${h}) ÷ 2.`,
            hint: `${area} sq cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const b = randInt(5, 10);
      const h = randInt(2, 6) * 2;
      const area = (b * h) / 2;
      return makeProblem({
        standardCode: '6.G.A.1',
        prompt: `A triangle has base ${b} m and height ${h} m. What is its area?`,
        expression: `1/2 × ${b} × ${h} = ?`,
        answer: area,
        distractors: [b * h, b + h, area + 4],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: h, cols: b },
        nextStepPrompt: `Divide (${b} × ${h}) by 2.`,
        hint: `${area} sq m.`,
        diagnoseMisconception: () => 'forgot-half-in-triangle-area',
      });
    },
  },
  {
    id: '6.g.1-decompose-polygons',
    title: 'Area of Trapezoids & Polygons',
    shortLabel: 'Trapezoid Area',
    standardCode: '6.G.A.1',
    description: 'Find the area of trapezoids and polygons by decomposing into triangles and rectangles.',
    tutorTip: 'Trapezoid Area = average of the two parallel bases × height.',
    detours: [
      makeDetour(
        '6.g.1-detour-trap',
        'used-only-one-base-trapezoid',
        'Detour: Average the Two Bases',
        'Used only one base instead of averaging b1 and b2',
        'Add b1 + b2, divide by 2, then multiply by height.',
        '6.G.A.1',
        () => ({
          prompt: `A trapezoid has bases 6 and 10 and height 4. Area = ((6 + 10) ÷ 2) × 4.`,
          expression: `((6 + 10) ÷ 2) × 4 = ?`,
          answer: 32,
          distractors: [24, 40, 20],
          minChoice: 1,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['trapezoid'] },
          nextStepPrompt: `Average of 6 and 10 is 8. Multiply 8 × 4.`,
          hint: `32.`,
        })
      ),
    ],
    generateProblem: () => {
      const b1 = randInt(4, 8);
      const b2 = b1 + randInt(2, 4) * 2;
      const h = randInt(3, 6);
      const area = ((b1 + b2) / 2) * h;
      return makeProblem({
        standardCode: '6.G.A.1',
        prompt: `Find the area of a trapezoid with bases ${b1} cm and ${b2} cm and height ${h} cm.`,
        expression: `((${b1}+${b2})÷2) × ${h} = ?`,
        answer: area,
        distractors: [b2 * h, b1 * h, area + h],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['trapezoid'] },
        nextStepPrompt: `Average ${b1} and ${b2}, then multiply by ${h}.`,
        hint: `${area} sq cm.`,
        diagnoseMisconception: () => 'used-only-one-base-trapezoid',
      });
    },
  },
  {
    id: '6.g.2-fractional-volume',
    title: 'Volume with Fractional Edge Lengths',
    shortLabel: 'Frac Volume',
    standardCode: '6.G.A.2',
    description: 'Find the volume of a right rectangular prism with fractional edge lengths.',
    tutorTip: 'Multiply all three dimensions, including the fractional edge!',
    detours: [
      makeDetour(
        '6.g.2-detour-frac-vol',
        'forgot-fractional-edge',
        'Detour: Multiply All 3 Edges',
        'Ignored the 1/2 fractional edge when computing volume',
        'Multiply l × w, then take 1/2 of that product.',
        '6.G.A.2',
        () => ({
          prompt: `A prism has l = 4 in, w = 3 in, h = 1/2 in. Volume?`,
          expression: `4 × 3 × 1/2 = ?`,
          answer: 6,
          distractors: [12, 7, 24],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '12', parts: 2, partValue: '6' } },
          nextStepPrompt: `12 × 1/2 = ?`,
          hint: `6 cu in.`,
        })
      ),
    ],
    generateProblem: () => {
      const l = randInt(4, 8);
      const w = randInt(2, 5) * 2;
      const vol = (l * w) / 2;
      return makeProblem({
        standardCode: '6.G.A.2',
        prompt: `Find the volume of a prism with l = ${l} ft, w = ${w} ft, and h = 1/2 ft.`,
        expression: `${l} × ${w} × 1/2 = ?`,
        answer: vol,
        distractors: [l * w, l + w, vol + 2],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: String(l * w), parts: 2, partValue: String(vol) } },
        nextStepPrompt: `Multiply ${l} × ${w} and divide by 2.`,
        hint: `${vol} cu ft.`,
        diagnoseMisconception: () => 'forgot-fractional-edge',
      });
    },
  },
  {
    id: '6.g.3-coordinate-polygons',
    title: 'Polygons on the Coordinate Plane',
    shortLabel: 'Coord Polygons',
    standardCode: '6.G.A.3',
    description: 'Draw polygons in the coordinate plane given vertices and find side lengths.',
    tutorTip: 'Find width by subtracting x-coordinates and height by subtracting y-coordinates.',
    detours: [
      makeDetour(
        '6.g.3-detour-rect',
        'misread-vertex-side-length',
        'Detour: Subtract Coordinates for Side Lengths',
        'Used raw coordinates instead of subtracting to find side lengths',
        'Subtract x2 − x1 for width and y2 − y1 for height.',
        '6.G.A.3',
        () => ({
          prompt: `A rectangle has vertices (1,1), (6,1), (6,5), (1,5). What is its perimeter?`,
          expression: `2(5 + 4) = ?`,
          answer: 18,
          distractors: [20, 9, 14],
          minChoice: 4,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 1, y: 1 }, { x: 6, y: 1 }, { x: 6, y: 5 }, { x: 1, y: 5 }] },
          nextStepPrompt: `Width = 6−1 = 5, Height = 5−1 = 4.`,
          hint: `18.`,
        })
      ),
    ],
    generateProblem: () => {
      const x1 = randInt(1, 3);
      const x2 = x1 + randInt(4, 7);
      const y1 = randInt(1, 3);
      const y2 = y1 + randInt(3, 6);
      const area = (x2 - x1) * (y2 - y1);
      return makeProblem({
        standardCode: '6.G.A.3',
        prompt: `A rectangle has vertices (${x1},${y1}), (${x2},${y1}), (${x2},${y2}), (${x1},${y2}). Area?`,
        expression: `(${x2}−${x1}) × (${y2}−${y1}) = ?`,
        answer: area,
        distractors: [2 * (x2 - x1 + y2 - y1), x2 * y2, area + 4],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: x1, y: y1 }, { x: x2, y: y1 }, { x: x2, y: y2 }, { x: x1, y: y2 }] },
        nextStepPrompt: `Width = ${x2 - x1}, Height = ${y2 - y1}. Multiply!`,
        hint: `${area} sq units.`,
        diagnoseMisconception: () => 'misread-vertex-side-length',
      });
    },
  },
  {
    id: '6.g.4-prism-surface-area',
    title: 'Surface Area via Nets (Prisms)',
    shortLabel: 'Prism Surface Area',
    standardCode: '6.G.A.4',
    description: 'Represent 3D figures using nets to find surface area.',
    tutorTip: 'A cube has 6 identical square faces, so SA = 6 × s².',
    detours: [
      makeDetour(
        '6.g.4-detour-cube',
        'multiplied-instead-of-6-faces',
        'Detour: A Cube Has 6 Square Faces',
        'Computed volume (s³) or only 4 faces instead of 6 faces',
        'Multiply the area of one square face by 6.',
        '6.G.A.4',
        () => {
          const s = randInt(2, 5);
          const sa = 6 * s * s;
          return {
            prompt: `A cube has edge length ${s} cm. Surface area?`,
            expression: `6 × ${s}² = ?`,
            answer: sa,
            distractors: [s * s * s, 4 * s * s, s * s],
            minChoice: 6,
            visualModel: 'array-grid',
            visualData: { rows: s, cols: s },
            nextStepPrompt: `One face = ${s * s}. Multiply by 6 faces.`,
            hint: `${sa} sq cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const s = randInt(3, 7);
      const sa = 6 * s * s;
      return makeProblem({
        standardCode: '6.G.A.4',
        prompt: `A cube gift box has edge length ${s} in. Surface area of all 6 faces?`,
        expression: `6 × (${s} × ${s}) = ?`,
        answer: sa,
        distractors: [s ** 3, 4 * s * s, sa - s * s],
        minChoice: 6,
        visualModel: 'array-grid',
        visualData: { rows: s, cols: s },
        nextStepPrompt: `Compute 6 × ${s * s}.`,
        hint: `${sa} sq in.`,
        diagnoseMisconception: () => 'multiplied-instead-of-6-faces',
      });
    },
  },
  {
    id: '6.g.4-pyramid-surface-area',
    title: 'Surface Area of Square Pyramids',
    shortLabel: 'Pyramid Surface Area',
    standardCode: '6.G.A.4',
    description: 'Use nets of 1 square base and 4 triangular faces to find pyramid surface area.',
    tutorTip: 'Add 1 square base + 4 triangular faces!',
    detours: [
      makeDetour(
        '6.g.4-detour-pyr',
        'forgot-square-base-or-triangles',
        'Detour: 1 Square Base + 4 Triangles',
        'Forgot the square base or multiplied by only 1 triangle',
        'Sum the square base and all 4 triangles.',
        '6.G.A.4',
        () => ({
          prompt: `A square pyramid has base 4×4 (area 16) and 4 triangles each of area 10. Total surface area?`,
          expression: `16 + 4(10) = ?`,
          answer: 56,
          distractors: [40, 26, 36],
          minChoice: 10,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['square', 'triangle'] },
          nextStepPrompt: `16 + 40 = ?`,
          hint: `56.`,
        })
      ),
    ],
    generateProblem: () => {
      const b = pickRandom([4, 6]);
      const slant = randInt(5, 8);
      const baseArea = b * b;
      const triArea = (b * slant) / 2;
      const sa = baseArea + 4 * triArea;
      return makeProblem({
        standardCode: '6.G.A.4',
        prompt: `A square pyramid net has a ${b}×${b} base and 4 triangles with base ${b} and height ${slant}. Surface area?`,
        expression: `${baseArea} + 4(${triArea}) = ?`,
        answer: sa,
        distractors: [4 * triArea, baseArea + triArea, sa + baseArea],
        minChoice: 10,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['square', 'triangle'] },
        nextStepPrompt: `Base = ${baseArea}, 4 triangles = ${4 * triArea}. Add!`,
        hint: `${sa} sq units.`,
        diagnoseMisconception: () => 'forgot-square-base-or-triangles',
      });
    },
  },
];

// =============================================================================
// 6.SP — Statistics & Probability (6 nodes)
// =============================================================================
const spNodes: CurriculumNode[] = [
  {
    id: '6.sp.1-statistical-questions',
    title: 'Statistical Questions & Variability',
    shortLabel: 'Variability',
    standardCode: '6.SP.A.1',
    description: 'Recognize a statistical question as one that anticipates variability.',
    tutorTip: 'Range = Maximum − Minimum measures how spread out variable data is.',
    detours: [
      makeDetour(
        '6.sp.1-detour-var',
        'confused-single-fact-with-statistical',
        'Detour: Variability in Data',
        'Confused total data count with distinct values',
        'Count distinct values in the variable dataset.',
        '6.SP.A.1',
        () => ({
          prompt: `Shoe sizes: 5, 6, 6, 7, 8, 9. How many DIFFERENT shoe sizes appear?`,
          expression: `distinct(5,6,6,7,8,9) = ?`,
          answer: 5,
          distractors: [6, 1, 9],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 4, max: 10, start: 7 },
          nextStepPrompt: `Count 5, 6, 7, 8, 9.`,
          hint: `5 distinct sizes.`,
        })
      ),
    ],
    generateProblem: () => {
      const minVal = randInt(10, 14);
      const maxVal = minVal + randInt(5, 9);
      const range = maxVal - minVal;
      return makeProblem({
        standardCode: '6.SP.A.1',
        prompt: `Survey ages range from ${minVal} to ${maxVal} years. What is the range (spread)?`,
        expression: `${maxVal} − ${minVal} = ?`,
        answer: range,
        distractors: [minVal + maxVal, maxVal, range + 2],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: minVal, max: maxVal, start: minVal, target: maxVal },
        nextStepPrompt: `Subtract Minimum from Maximum.`,
        hint: `${range} years.`,
        diagnoseMisconception: () => 'confused-single-fact-with-statistical',
      });
    },
  },
  {
    id: '6.sp.2-center-spread-shape',
    title: 'Center, Spread & Mode',
    shortLabel: 'Mode & Shape',
    standardCode: '6.SP.A.2',
    description: 'Describe a data distribution by center, spread, and overall shape.',
    tutorTip: 'The mode is the VALUE that appears most frequently — not how many times it appears.',
    detours: [
      makeDetour(
        '6.sp.2-detour-mode',
        'confused-mode-with-frequency',
        'Detour: Mode Is the Value, Not Its Count',
        'Reported the frequency count instead of the mode value',
        'Identify which score occurred most often.',
        '6.SP.A.2',
        () => ({
          prompt: `Quiz scores: 7, 8, 8, 8, 9, 10. What is the mode?`,
          expression: `mode(7, 8, 8, 8, 9, 10) = ?`,
          answer: 8,
          distractors: [3, 9, 10],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 6, max: 11, start: 8 },
          nextStepPrompt: `Which value repeats most?`,
          hint: `8.`,
        })
      ),
    ],
    generateProblem: () => {
      const mode = randInt(6, 12);
      const data = [mode - 2, mode, mode, mode, mode + 1, mode + 3];
      return makeProblem({
        standardCode: '6.SP.A.2',
        prompt: `Find the mode of the dataset: ${data.join(', ')}`,
        expression: `mode = ?`,
        answer: mode,
        distractors: [3, mode + 1, mode - 2],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: mode - 3, max: mode + 4, start: mode },
        nextStepPrompt: `Pick the most frequent value.`,
        hint: `${mode}.`,
        diagnoseMisconception: () => 'confused-mode-with-frequency',
      });
    },
  },
  {
    id: '6.sp.3-mean-fair-share',
    title: 'Mean as Fair Share',
    shortLabel: 'Mean',
    standardCode: '6.SP.A.3',
    description: 'Calculate and interpret the mean as a measure of center.',
    tutorTip: 'Mean = Sum of all values ÷ Number of values.',
    detours: [
      makeDetour(
        '6.sp.3-detour-mean',
        'forgot-to-divide-by-count',
        'Detour: Sum ÷ Number of Values',
        'Reported the sum without dividing by how many values there are',
        'Share the total sum equally across all 4 data points.',
        '6.SP.A.3',
        () => ({
          prompt: `Find the mean of 4, 6, 8, 10.`,
          expression: `(4 + 6 + 8 + 10) ÷ 4 = ?`,
          answer: 7,
          distractors: [28, 6, 8],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Sum 28', parts: 4, partValue: '?' } },
          nextStepPrompt: `Divide 28 ÷ 4.`,
          hint: `7.`,
        })
      ),
    ],
    generateProblem: () => {
      const mean = randInt(6, 14);
      const vals = [mean - 3, mean - 1, mean + 1, mean + 3];
      const total = mean * 4;
      return makeProblem({
        standardCode: '6.SP.A.3',
        prompt: `Four friends scored ${vals.join(', ')} points. What is their mean score?`,
        expression: `(${vals.join('+')}) ÷ 4 = ?`,
        answer: mean,
        distractors: [total, mean + 2, Math.max(1, mean - 2)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `Sum ${total}`, parts: 4, partValue: '?' } },
        nextStepPrompt: `Divide ${total} by 4.`,
        hint: `${mean}.`,
        diagnoseMisconception: () => 'forgot-to-divide-by-count',
      });
    },
  },
  {
    id: '6.sp.3-median-iqr',
    title: 'Median & Interquartile Range (IQR)',
    shortLabel: 'Median & IQR',
    standardCode: '6.SP.A.3',
    description: 'Find the median and IQR as measures of center and variability.',
    tutorTip: 'IQR = Q3 − Q1 measures the spread of the middle 50% of data.',
    detours: [
      makeDetour(
        '6.sp.3-detour-sort',
        'forgot-to-order-data',
        'Detour: Sort Data Least to Greatest First',
        'Picked the middle value without sorting the data first',
        'Order numbers from smallest to largest before finding the median.',
        '6.SP.A.3',
        () => ({
          prompt: `Find the median of: 12, 4, 9, 15, 7`,
          expression: `median(4, 7, 9, 12, 15) = ?`,
          answer: 9,
          distractors: [15, 7, 12],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 4, max: 16, start: 9 },
          nextStepPrompt: `Sort first: 4, 7, 9, 12, 15.`,
          hint: `9.`,
        })
      ),
    ],
    generateProblem: () => {
      const med = randInt(10, 18);
      const q1 = med - randInt(3, 5);
      const q3 = med + randInt(3, 6);
      const iqr = q3 - q1;
      return makeProblem({
        standardCode: '6.SP.A.3',
        prompt: `A dataset has Q1 = ${q1}, Median = ${med}, Q3 = ${q3}. What is the IQR (Q3 − Q1)?`,
        expression: `${q3} − ${q1} = ?`,
        answer: iqr,
        distractors: [med, q3 + q1, iqr + 2],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: q1 - 2, max: q3 + 2, start: q1, target: q3 },
        nextStepPrompt: `Subtract Q1 from Q3.`,
        hint: `${iqr}.`,
        diagnoseMisconception: () => 'forgot-to-order-data',
      });
    },
  },
  {
    id: '6.sp.4-plots-summary',
    title: 'Dot Plots, Histograms & Box Plots',
    shortLabel: 'Box Plots',
    standardCode: '6.SP.B.4',
    description: 'Display and interpret numerical data in dot plots, histograms, and box plots.',
    tutorTip: 'Overall range on a box plot = Max whisker − Min whisker.',
    detours: [
      makeDetour(
        '6.sp.4-detour-box',
        'misread-box-plot-quartiles',
        'Detour: Box Plots Split Data into Quarters',
        'Misread the percent of data inside the box (Q1 to Q3)',
        'Each of the 4 sections of a box plot holds 25% of the data.',
        '6.SP.B.4',
        () => ({
          prompt: `In a box plot, what percent of data lies between Q1 and Q3 (inside the box)?`,
          expression: `25% + 25% = ?%`,
          answer: 50,
          distractors: [25, 75, 100],
          minChoice: 10,
          visualModel: 'fraction-bar',
          visualData: { numerator: 2, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `Two quarters = 50%.`,
          hint: `50%.`,
        })
      ),
    ],
    generateProblem: () => {
      const minV = randInt(5, 10);
      const maxV = minV + randInt(12, 18);
      const range = maxV - minV;
      return makeProblem({
        standardCode: '6.SP.B.4',
        prompt: `A box plot has whiskers from Min = ${minV} to Max = ${maxV}. What is the overall range?`,
        expression: `${maxV} − ${minV} = ?`,
        answer: range,
        distractors: [maxV, minV, range + 3],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: minV, max: maxV, start: minV, target: maxV },
        nextStepPrompt: `Subtract Min from Max.`,
        hint: `${range}.`,
        diagnoseMisconception: () => 'misread-box-plot-quartiles',
      });
    },
  },
  {
    id: '6.sp.5-mad-context',
    title: 'Mean Absolute Deviation (MAD)',
    shortLabel: 'MAD',
    standardCode: '6.SP.B.5',
    description: 'Summarize numerical data sets by computing Mean Absolute Deviation (MAD).',
    tutorTip: 'MAD averages the positive distances of every data point from the mean.',
    detours: [
      makeDetour(
        '6.sp.5-detour-mad',
        'averaged-signed-deviations',
        'Detour: Use Positive Distances from Mean',
        'Used signed deviations (which sum to 0) instead of absolute distances',
        'Take |x − mean| for every value before averaging.',
        '6.SP.B.5',
        () => ({
          prompt: `Data: 4, 6, 8, 10 (Mean = 7). Distances from 7 are 3, 1, 1, 3. What is the MAD?`,
          expression: `(3+1+1+3) ÷ 4 = ?`,
          answer: 2,
          distractors: [0, 8, 7],
          minChoice: 0,
          visualModel: 'number-line',
          visualData: { min: 4, max: 10, start: 7 },
          nextStepPrompt: `Divide 8 ÷ 4.`,
          hint: `2.`,
        })
      ),
    ],
    generateProblem: () => {
      const mean = randInt(8, 14);
      const d = randInt(2, 4);
      const data = [mean - d, mean - d, mean + d, mean + d];
      return makeProblem({
        standardCode: '6.SP.B.5',
        prompt: `Data ${data.join(', ')} have mean ${mean}. What is the Mean Absolute Deviation (MAD)?`,
        expression: `MAD(${data.join(',')}) = ?`,
        answer: d,
        distractors: [0, d * 4, d + 2],
        minChoice: 0,
        visualModel: 'number-line',
        visualData: { min: mean - d - 1, max: mean + d + 1, start: mean },
        nextStepPrompt: `Every value is ${d} units from ${mean}.`,
        hint: `MAD = ${d}.`,
        diagnoseMisconception: () => 'averaged-signed-deviations',
      });
    },
  },
];

export const grade6Curriculum: GradeCurriculum = {
  grade: '6',
  label: 'Grade 6',
  shortLabel: 'G6',
  isActive: true,
  statusNote: 'Full MDE Grade 6 curriculum: 5 domains, 30 progressive lessons with detours.',
  domains: [
    {
      id: '6.RP',
      code: '6.RP',
      name: 'Ratios & Proportional Relationships',
      description: 'Ratio language, unit rates, ratio tables, constant speed, and percents.',
      nodes: rpNodes,
    },
    {
      id: '6.NS',
      code: '6.NS',
      name: 'The Number System',
      description: 'Dividing fractions, decimal operations, GCF/LCM, integers, absolute value, and 4 quadrants.',
      nodes: nsNodes,
    },
    {
      id: '6.EE',
      code: '6.EE',
      name: 'Expressions & Equations',
      description: 'Exponents, evaluating variables, distributive property, one-step equations, and inequalities.',
      nodes: eeNodes,
    },
    {
      id: '6.G',
      code: '6.G',
      name: 'Geometry',
      description: 'Areas of triangles and polygons, fractional volume, coordinate polygons, and surface area nets.',
      nodes: gNodes,
    },
    {
      id: '6.SP',
      code: '6.SP',
      name: 'Statistics & Probability',
      description: 'Statistical questions, mean/median/mode, IQR, box plots, and Mean Absolute Deviation.',
      nodes: spNodes,
    },
  ],
};
