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
    choices: buildNumericChoices(spec.answer, spec.distractors, spec.minChoice ?? -100),
    inputMode: 'choice',
    visualModel: spec.visualModel,
    alternateVisuals: spec.alternateVisuals ?? [spec.visualModel],
    visualData: spec.visualData,
    nextStepPrompt: spec.nextStepPrompt,
    hint: spec.hint,
    strategies: {
      SPLIT: {
        label: 'Decompose',
        explanation: spec.splitExp ?? 'Break into simpler terms or components.',
        transformedExpression: spec.splitExpr ?? spec.expression,
      },
      MAKE_10: {
        label: 'Benchmark / Bounds',
        explanation: spec.make10Exp ?? 'Bracket between known squares or powers of 10.',
        transformedExpression: spec.make10Expr ?? spec.expression,
      },
      FRIENDLY_CHUNKS: {
        label: 'Friendly Chunks',
        explanation: spec.chunksExp ?? 'Apply algebraic laws or Pythagorean triples.',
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
// 8.NS — The Number System (6 nodes)
// =============================================================================
const nsNodes: CurriculumNode[] = [
  {
    id: '8.ns.1-rational-vs-irrational',
    title: 'Rational vs. Irrational Square Roots',
    shortLabel: 'Square Roots',
    standardCode: '8.NS.A.1',
    description: 'Distinguish rational numbers from irrational numbers such as non-perfect square roots.',
    tutorTip: '√n asks: what positive number multiplied by ITSELF equals n? (Never divide by 2!)',
    detours: [
      makeDetour(
        '8.ns.1-detour-sqrt',
        'divided-by-2-instead-of-sqrt',
        'Detour: Square Root Undoes Squaring',
        'Divided by 2 instead of taking the square root',
        'Visualize a square grid of n × n unit squares.',
        '8.NS.A.1',
        () => {
          const n = pickRandom([4, 5, 6, 7]);
          return {
            prompt: `Evaluate √${n * n}. (What positive number times itself equals ${n * n}?)`,
            expression: `√${n * n} = ?`,
            answer: n,
            distractors: [Math.floor((n * n) / 2), n + 1, Math.max(1, n - 1)],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: n, cols: n },
            nextStepPrompt: `Find the side of a ${n * n}-sq-unit square.`,
            hint: `${n} × ${n} = ${n * n}, so √${n * n} = ${n}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const n = randInt(4, 12);
      const sq = n * n;
      return makeProblem({
        standardCode: '8.NS.A.1',
        prompt: `√${sq} is rational because it equals which whole number?`,
        expression: `√${sq} = ?`,
        answer: n,
        distractors: [Math.floor(sq / 2), n + 2, Math.max(1, n - 2)],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: n, cols: n },
        nextStepPrompt: `Find n such that n² = ${sq}.`,
        hint: `${n} × ${n} = ${sq}.`,
        diagnoseMisconception: () => 'divided-by-2-instead-of-sqrt',
      });
    },
  },
  {
    id: '8.ns.1-repeating-decimals',
    title: 'Repeating Decimals to Fractions',
    shortLabel: 'Repeating Decimals',
    standardCode: '8.NS.A.1',
    description: 'Convert a decimal expansion which repeats eventually into a rational fraction.',
    tutorTip: 'Single-digit repeating decimals use 9 in the denominator: 0.d repeating = d/9!',
    detours: [
      makeDetour(
        '8.ns.1-detour-rep',
        'used-denominator-10-for-repeating',
        'Detour: Repeating Digits Use 9s',
        'Used denominator 10 instead of 9 for a repeating decimal',
        'Since 10x − x = 9x, repeating single digits have denominator 9.',
        '8.NS.A.1',
        () => {
          const d = pickRandom([2, 4, 5, 7]);
          return {
            prompt: `Write 0.${d}${d}${d}... as ?/9. What is the numerator?`,
            expression: `0.${d}̄ = ?/9`,
            answer: d,
            distractors: [10, 9, d + 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: d, denominator: 9, shape: 'rectangle' },
            nextStepPrompt: `10x − x = 9x = ${d}.`,
            hint: `${d}/9.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const d = pickRandom([1, 2, 4, 5, 7, 8]);
      return makeProblem({
        standardCode: '8.NS.A.1',
        prompt: `Convert the repeating decimal 0.${d}${d}${d}... into ?/9. Enter the numerator.`,
        expression: `0.${d}${d}${d}... = ?/9`,
        answer: d,
        distractors: [9, 10, d + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: d, denominator: 9, shape: 'rectangle' },
        nextStepPrompt: `0.${d}̄ = ${d}/9.`,
        hint: `Numerator = ${d}.`,
        diagnoseMisconception: () => 'used-denominator-10-for-repeating',
      });
    },
  },
  {
    id: '8.ns.2-estimate-irrational',
    title: 'Estimate Irrational Square Roots',
    shortLabel: 'Estimate √n',
    standardCode: '8.NS.A.2',
    description: 'Use rational approximations of irrational numbers to locate them on a number line.',
    tutorTip: 'Bracket √n between two consecutive perfect squares and check which is closer.',
    detours: [
      makeDetour(
        '8.ns.2-detour-bounds',
        'picked-wrong-integer-bracket',
        'Detour: Bracket Between Perfect Squares',
        'Picked the farther integer bound for √n',
        'Compare distances to the two nearest perfect squares.',
        '8.NS.A.2',
        () => ({
          prompt: `√20 lies between √16 = 4 and √25 = 5. Which whole number is √20 CLOSER to?`,
          expression: `√16 < √20 < √25`,
          answer: 4,
          distractors: [5, 10, 20],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 16, max: 25, start: 20, target: 16 },
          nextStepPrompt: `20 is 4 from 16 and 5 from 25.`,
          hint: `Closer to 4.`,
        })
      ),
    ],
    generateProblem: () => {
      const n = randInt(4, 9);
      const lowSq = n * n;
      const highSq = (n + 1) * (n + 1);
      const target = lowSq + randInt(1, 3);
      return makeProblem({
        standardCode: '8.NS.A.2',
        prompt: `√${target} lies between ${n} (√${lowSq}) and ${n + 1} (√${highSq}). Closest whole number?`,
        expression: `√${target} ≈ ?`,
        answer: n,
        distractors: [n + 1, n - 1, Math.floor(target / 2)],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: lowSq, max: highSq, start: target, target: lowSq },
        nextStepPrompt: `Compare ${target} to ${lowSq} and ${highSq}.`,
        hint: `Closest to ${n}.`,
        diagnoseMisconception: () => 'picked-wrong-integer-bracket',
      });
    },
  },
  {
    id: '8.ns.2-compare-irrationals',
    title: 'Compare Rational & Irrational Numbers',
    shortLabel: 'Compare √ vs #',
    standardCode: '8.NS.A.2',
    description: 'Compare the size of irrational numbers and locate them approximately.',
    tutorTip: 'Rewrite a whole number k as √(k²) so both numbers are inside square roots!',
    detours: [
      makeDetour(
        '8.ns.2-detour-cmp',
        'compared-radicand-to-whole-number',
        'Detour: Square Both Numbers to Compare',
        'Compared k directly to the radicand instead of k²',
        'Rewrite 6 as √36 before comparing to √40.',
        '8.NS.A.2',
        () => ({
          prompt: `Compare 6 and √40. Since 6 = √36, which is GREATER under the root: 36 or 40?`,
          expression: `√36 vs √40`,
          answer: 40,
          distractors: [36, 6, 4],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 34, max: 42, start: 36, target: 40 },
          nextStepPrompt: `40 > 36.`,
          hint: `40 (so √40 > 6).`,
        })
      ),
    ],
    generateProblem: () => {
      const k = randInt(5, 9);
      const sq = k * k;
      const rad = sq + randInt(3, 8);
      return makeProblem({
        standardCode: '8.NS.A.2',
        prompt: `To compare ${k} and √${rad}, rewrite ${k} as √?. What number goes under the radical?`,
        expression: `${k} = √?`,
        answer: sq,
        distractors: [k * 2, rad, sq + k],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: sq - 5, max: rad + 5, start: sq, target: rad },
        nextStepPrompt: `Compute ${k} × ${k}.`,
        hint: `√${sq}.`,
        diagnoseMisconception: () => 'compared-radicand-to-whole-number',
      });
    },
  },
  {
    id: '8.ns.2-cube-roots',
    title: 'Evaluate Cube Roots',
    shortLabel: 'Cube Roots',
    standardCode: '8.EE.A.2',
    description: 'Use cube root symbols to evaluate solutions to x³ = p.',
    tutorTip: '∛n asks: what number multiplied 3 times (x · x · x) equals n?',
    detours: [
      makeDetour(
        '8.ns.2-detour-cbrt',
        'divided-by-3-instead-of-cube-root',
        'Detour: Cube Root Undoes Cubing',
        'Divided by 3 instead of taking the cube root',
        'Find x such that x × x × x = n.',
        '8.EE.A.2',
        () => ({
          prompt: `Evaluate ∛27 (what number cubed equals 27?).`,
          expression: `∛27 = ?`,
          answer: 3,
          distractors: [9, 27, 4],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '27', parts: 3, partValue: '9' } },
          nextStepPrompt: `3 × 3 × 3 = 27.`,
          hint: `3.`,
        })
      ),
    ],
    generateProblem: () => {
      const cases = [
        { root: 2, cube: 8 },
        { root: 3, cube: 27 },
        { root: 4, cube: 64 },
        { root: 5, cube: 125 },
      ];
      const c = pickRandom(cases);
      return makeProblem({
        standardCode: '8.EE.A.2',
        prompt: `Evaluate ∛${c.cube}.`,
        expression: `∛${c.cube} = ?`,
        answer: c.root,
        distractors: [Math.floor(c.cube / 3), c.root + 1, c.root * 2],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: String(c.cube), parts: c.root, partValue: String(c.root * c.root) } },
        nextStepPrompt: `Find x where x³ = ${c.cube}.`,
        hint: `${c.root}.`,
        diagnoseMisconception: () => 'divided-by-3-instead-of-cube-root',
      });
    },
  },
  {
    id: '8.ns.2-real-number-bounds',
    title: 'Approximate Expressions with π & Roots',
    shortLabel: 'Approx π & √',
    standardCode: '8.NS.A.2',
    description: 'Estimate expressions involving π and square roots to the nearest whole number.',
    tutorTip: 'Use π ≈ 3.14 and evaluate known roots first.',
    detours: [
      makeDetour(
        '8.ns.2-detour-pi',
        'used-3-point-0-for-pi',
        'Detour: π ≈ 3.14',
        'Truncated π to 3.0 before multiplying',
        'Multiply by 3.14, then round to the nearest integer.',
        '8.NS.A.2',
        () => {
          const k = randInt(2, 5);
          const ans = Math.round(k * 3.14);
          return {
            prompt: `Using π ≈ 3.14, what is the closest whole number to ${k}π?`,
            expression: `${k} × 3.14 ≈ ?`,
            answer: ans,
            distractors: [k * 3 - 1, ans + 2, k + 3],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: k * 3 - 2, max: k * 3 + 4, start: ans },
            nextStepPrompt: `${k} × 3.14 = ${(k * 3.14).toFixed(2)}.`,
            hint: `${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const whole = randInt(3, 8);
      const ans = Math.round(whole + 3.14);
      return makeProblem({
        standardCode: '8.NS.A.2',
        prompt: `Estimate √${whole * whole} + π to the nearest whole number. (π ≈ 3.14)`,
        expression: `√${whole * whole} + π ≈ ?`,
        answer: ans,
        distractors: [whole * whole + 3, ans + 2, Math.max(1, ans - 2)],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: whole, max: ans + 2, start: ans },
        nextStepPrompt: `√${whole * whole} = ${whole}, plus 3.14.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'used-3-point-0-for-pi',
      });
    },
  },
];

// =============================================================================
// 8.EE — Expressions & Equations (7 nodes)
// =============================================================================
const eeNodes: CurriculumNode[] = [
  {
    id: '8.ee.1-exponent-laws',
    title: 'Integer Exponent Laws',
    shortLabel: 'Exponent Laws',
    standardCode: '8.EE.A.1',
    description: 'Apply integer exponent rules: product, quotient, and power of a power.',
    tutorTip: 'Multiplying same bases ADDS exponents; dividing SUBTRACTS; power-of-power MULTIPLIES.',
    detours: [
      makeDetour(
        '8.ee.1-detour-add',
        'multiplied-exponents-when-multiplying-bases',
        'Detour: Same Base Multiplication Adds Exponents',
        'Multiplied exponents instead of adding when multiplying same bases',
        'Count total factors of the base: 2^a × 2^b = 2^(a+b).',
        '8.EE.A.1',
        () => {
          const a = randInt(2, 4);
          const b = randInt(3, 5);
          return {
            prompt: `Simplify 2^${a} × 2^${b} = 2^?. Missing exponent?`,
            expression: `2^${a} × 2^${b} = 2^?`,
            answer: a + b,
            distractors: [a * b, Math.abs(a - b), a + b + 1],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a, b, target: a + b },
            nextStepPrompt: `Add ${a} + ${b}.`,
            hint: `${a + b}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const m = randInt(3, 6);
      const n = randInt(2, 5);
      const isQuotient = randInt(0, 1) === 0;
      if (isQuotient && m > n) {
        return makeProblem({
          standardCode: '8.EE.A.1',
          prompt: `Simplify 5^${m} ÷ 5^${n} = 5^?. Missing exponent?`,
          expression: `5^${m} ÷ 5^${n} = 5^?`,
          answer: m - n,
          distractors: [m + n, m * n, m - n + 1],
          minChoice: 0,
          visualModel: 'balance-scale',
          visualData: { a: m, b: n, target: m - n },
          nextStepPrompt: `Subtract exponents: ${m} − ${n}.`,
          hint: `${m - n}.`,
          diagnoseMisconception: () => 'multiplied-exponents-when-multiplying-bases',
        });
      }
      return makeProblem({
        standardCode: '8.EE.A.1',
        prompt: `Simplify (3^${m})^${n} = 3^?. Missing exponent?`,
        expression: `(3^${m})^${n} = 3^?`,
        answer: m * n,
        distractors: [m + n, m - n, m * n + 2],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a: m, b: n, target: m * n },
        nextStepPrompt: `Multiply exponents: ${m} × ${n}.`,
        hint: `${m * n}.`,
        diagnoseMisconception: () => 'multiplied-exponents-when-multiplying-bases',
      });
    },
  },
  {
    id: '8.ee.2-square-cube-equations',
    title: 'Solve x² = p & x³ = p',
    shortLabel: 'Solve x² = p',
    standardCode: '8.EE.A.2',
    description: 'Use square root and cube root symbols to solve x² = p and x³ = p.',
    tutorTip: 'Undo squaring with √p!',
    detours: [
      makeDetour(
        '8.ee.2-detour-sq',
        'divided-p-by-2',
        'Detour: Take the Square Root',
        'Divided p by 2 instead of taking √p',
        'Find the side length of a square with area p.',
        '8.EE.A.2',
        () => {
          const x = randInt(5, 9);
          return {
            prompt: `Solve for positive x: x² = ${x * x}`,
            expression: `x² = ${x * x}`,
            answer: x,
            distractors: [Math.floor((x * x) / 2), x + 1, x * 2],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: x, cols: x },
            nextStepPrompt: `Take √${x * x}.`,
            hint: `${x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const x = randInt(6, 13);
      const p = x * x;
      return makeProblem({
        standardCode: '8.EE.A.2',
        prompt: `A square garden has area ${p} sq ft (s² = ${p}). Side length s?`,
        expression: `s² = ${p}`,
        answer: x,
        distractors: [Math.floor(p / 2), Math.floor(p / 4), x + 2],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: x, cols: x },
        nextStepPrompt: `s = √${p}.`,
        hint: `${x} ft.`,
        diagnoseMisconception: () => 'divided-p-by-2',
      });
    },
  },
  {
    id: '8.ee.3-scientific-notation',
    title: 'Scientific Notation Powers of 10',
    shortLabel: 'Sci Notation',
    standardCode: '8.EE.A.3',
    description: 'Express large numbers as a single digit times a power of 10.',
    tutorTip: 'Count how many places the decimal shifts left to sit after the first non-zero digit.',
    detours: [
      makeDetour(
        '8.ee.3-detour-exp',
        'counted-zeros-wrong-in-sci-not',
        'Detour: Count Place-Value Shifts',
        'Miscounted the exponent of 10 in scientific notation',
        'Count the number of zeros after the single digit.',
        '8.EE.A.3',
        () => ({
          prompt: `Write 40,000 as 4 × 10^?. Exponent?`,
          expression: `40,000 = 4 × 10^?`,
          answer: 4,
          distractors: [5, 3, 10],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 0, max: 6, start: 4 },
          nextStepPrompt: `40,000 = 4 × 10,000.`,
          hint: `4.`,
        })
      ),
    ],
    generateProblem: () => {
      const d = randInt(2, 9);
      const exp = randInt(3, 7);
      const zeros = '0'.repeat(exp);
      return makeProblem({
        standardCode: '8.EE.A.3',
        prompt: `Express ${d}${zeros} in scientific notation as ${d} × 10^?. Enter the exponent.`,
        expression: `${d}${zeros} = ${d} × 10^?`,
        answer: exp,
        distractors: [exp + 1, exp - 1, d],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: 1, max: 8, start: exp },
        nextStepPrompt: `Count place shifts after ${d}.`,
        hint: `${exp}.`,
        diagnoseMisconception: () => 'counted-zeros-wrong-in-sci-not',
      });
    },
  },
  {
    id: '8.ee.4-operate-scientific-notation',
    title: 'Operations with Scientific Notation',
    shortLabel: 'Sci Not Ops',
    standardCode: '8.EE.A.4',
    description: 'Perform operations with numbers expressed in scientific notation.',
    tutorTip: 'Multiply the coefficients and ADD the exponents of 10.',
    detours: [
      makeDetour(
        '8.ee.4-detour-mult',
        'forgot-to-add-exponents-in-sci-not',
        'Detour: Add Exponents of 10',
        'Multiplied exponents instead of adding them in scientific notation',
        'Use 10^a × 10^b = 10^(a+b).',
        '8.EE.A.4',
        () => ({
          prompt: `(2 × 10³) × (4 × 10⁵) = 8 × 10^?. Exponent?`,
          expression: `10³ × 10⁵ = 10^?`,
          answer: 8,
          distractors: [15, 2, 10],
          minChoice: 1,
          visualModel: 'balance-scale',
          visualData: { a: 3, b: 5, target: 8 },
          nextStepPrompt: `Add 3 + 5.`,
          hint: `8.`,
        })
      ),
    ],
    generateProblem: () => {
      const c1 = randInt(2, 3);
      const c2 = randInt(2, 3);
      const e1 = randInt(2, 5);
      const e2 = randInt(3, 6);
      return makeProblem({
        standardCode: '8.EE.A.4',
        prompt: `Multiply (${c1} × 10^${e1}) × (${c2} × 10^${e2}) = ${c1 * c2} × 10^?. Exponent of 10?`,
        expression: `10^${e1} × 10^${e2} = 10^?`,
        answer: e1 + e2,
        distractors: [e1 * e2, Math.abs(e2 - e1), e1 + e2 + 1],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a: e1, b: e2, target: e1 + e2 },
        nextStepPrompt: `Add ${e1} + ${e2}.`,
        hint: `${e1 + e2}.`,
        diagnoseMisconception: () => 'forgot-to-add-exponents-in-sci-not',
      });
    },
  },
  {
    id: '8.ee.5-slope-triangles',
    title: 'Slope & Unit Rate on a Line',
    shortLabel: 'Slope',
    standardCode: '8.EE.B.5',
    description: 'Graph proportional relationships and compute slope using similar triangles.',
    tutorTip: 'Slope = Rise ÷ Run = (y2 − y1) ÷ (x2 − x1).',
    detours: [
      makeDetour(
        '8.ee.5-detour-rise-run',
        'inverted-slope-run-over-rise',
        'Detour: Slope = Rise ÷ Run',
        'Inverted slope as run/rise',
        'Divide vertical change (rise) by horizontal change (run).',
        '8.EE.B.5',
        () => ({
          prompt: `A line passes through (0, 0) and (2, 6). What is its slope?`,
          expression: `rise ÷ run = 6 ÷ 2`,
          answer: 3,
          distractors: [4, 6, 2],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 0, y: 0 }, { x: 2, y: 6 }], showRightTriangle: true },
          nextStepPrompt: `6 ÷ 2 = ?`,
          hint: `3.`,
        })
      ),
    ],
    generateProblem: () => {
      const m = randInt(2, 6);
      const x1 = 1;
      const y1 = m + 1;
      const x2 = 4;
      const y2 = m * 4 + 1;
      return makeProblem({
        standardCode: '8.EE.B.5',
        prompt: `Find the slope of the line through (${x1}, ${y1}) and (${x2}, ${y2}).`,
        expression: `(${y2} − ${y1}) ÷ (${x2} − ${x1}) = ?`,
        answer: m,
        distractors: [y2 - y1, x2 - x1, m + 2],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: x1, y: y1 }, { x: x2, y: y2 }], showRightTriangle: true },
        nextStepPrompt: `Divide rise (${y2 - y1}) by run (${x2 - x1}).`,
        hint: `m = ${m}.`,
        diagnoseMisconception: () => 'inverted-slope-run-over-rise',
      });
    },
  },
  {
    id: '8.ee.7-solution-counts',
    title: 'Multi-Step Linear Equations',
    shortLabel: 'Both-Sides Eq',
    standardCode: '8.EE.C.7',
    description: 'Solve linear equations with variables on both sides.',
    tutorTip: 'Collect variable terms on one side by subtracting the smaller x-term from both sides.',
    detours: [
      makeDetour(
        '8.ee.7-detour-both',
        'added-variable-to-both-sides-instead',
        'Detour: Collect Variable Terms on One Side',
        'Added variable terms instead of subtracting to cancel one side',
        'Subtract 3x from both sides of 5x + 2 = 3x + ...',
        '8.EE.C.7',
        () => {
          const x = randInt(3, 7);
          return {
            prompt: `Solve 5x + 2 = 3x + ${2 * x + 2}`,
            expression: `5x + 2 = 3x + ${2 * x + 2}`,
            answer: x,
            distractors: [x + 2, 2 * x, Math.max(1, x - 1)],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a: 5, b: 2, target: 2 * x + 2 },
            nextStepPrompt: `Subtract 3x → 2x + 2 = ${2 * x + 2}.`,
            hint: `x = ${x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const x = randInt(3, 9);
      const a = randInt(4, 7);
      const b = randInt(2, a - 1);
      const c = randInt(2, 8);
      const rhsConst = (a - b) * x + c;
      return makeProblem({
        standardCode: '8.EE.C.7',
        prompt: `Solve for x: ${a}x + ${c} = ${b}x + ${rhsConst}`,
        expression: `${a}x + ${c} = ${b}x + ${rhsConst}`,
        answer: x,
        distractors: [x + 2, rhsConst - c, Math.max(1, x - 2)],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a, b: c, target: rhsConst },
        nextStepPrompt: `Subtract ${b}x from both sides, then solve.`,
        hint: `x = ${x}.`,
        diagnoseMisconception: () => 'added-variable-to-both-sides-instead',
      });
    },
  },
  {
    id: '8.ee.8-systems-linear',
    title: 'Systems of Linear Equations',
    shortLabel: 'Systems',
    standardCode: '8.EE.C.8',
    description: 'Solve systems of two linear equations in two variables.',
    tutorTip: 'Add the two equations when +y and −y cancel out!',
    detours: [
      makeDetour(
        '8.ee.8-detour-sys',
        'solved-only-one-equation',
        'Detour: Eliminate y by Adding Equations',
        'Solved only one equation or confused x and y',
        'Add (x + y) + (x − y) = 2x to solve for x.',
        '8.EE.C.8',
        () => ({
          prompt: `Solve: x + y = 8 and x − y = 2. What is x?`,
          expression: `(x+y) + (x−y) = 8 + 2`,
          answer: 5,
          distractors: [3, 8, 2],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 5, y: 3, label: '(5,3)' }] },
          nextStepPrompt: `2x = 10 → x = ?`,
          hint: `x = 5.`,
        })
      ),
    ],
    generateProblem: () => {
      const x = randInt(4, 9);
      const y = randInt(2, x - 1);
      const sum = x + y;
      const diff = x - y;
      return makeProblem({
        standardCode: '8.EE.C.8',
        prompt: `Two lines intersect where x + y = ${sum} and x − y = ${diff}. Find x.`,
        expression: `x + y = ${sum}, x − y = ${diff}`,
        answer: x,
        distractors: [y, sum, diff],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x, y, label: `(${x},${y})` }] },
        nextStepPrompt: `Add both equations: 2x = ${sum + diff}.`,
        hint: `x = ${x}.`,
        diagnoseMisconception: () => 'solved-only-one-equation',
      });
    },
  },
];

// =============================================================================
// 8.F — Functions (6 nodes)
// =============================================================================
const fNodes: CurriculumNode[] = [
  {
    id: '8.f.1-function-rule',
    title: 'Functions: Inputs & Unique Outputs',
    shortLabel: 'Function Rules',
    standardCode: '8.F.A.1',
    description: 'Understand that a function assigns each input exactly one output.',
    tutorTip: 'Plug input x into the rule y = mx + b to compute output y.',
    detours: [
      makeDetour(
        '8.f.1-detour-eval',
        'swapped-input-and-output',
        'Detour: Plug Input x Into the Rule',
        'Swapped input x and output y',
        'Multiply x by m, then add b.',
        '8.F.A.1',
        () => {
          const x = randInt(3, 6);
          const y = 3 * x + 2;
          return {
            prompt: `For f(x) = 3x + 2, what is the output when x = ${x}?`,
            expression: `f(${x}) = 3(${x}) + 2 = ?`,
            answer: y,
            distractors: [x, 3 * x, y + 3],
            minChoice: 1,
            visualModel: 'coordinate-plane',
            visualData: { points: [{ x, y }] },
            nextStepPrompt: `3(${x}) + 2 = ?`,
            hint: `${y}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const m = randInt(2, 5);
      const b = randInt(3, 9);
      const x = randInt(3, 7);
      const y = m * x + b;
      return makeProblem({
        standardCode: '8.F.A.1',
        prompt: `A function follows y = ${m}x + ${b}. Find output y when x = ${x}.`,
        expression: `y = ${m}(${x}) + ${b} = ?`,
        answer: y,
        distractors: [m * x, m + x + b, y + m],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x, y }] },
        nextStepPrompt: `Multiply ${m} × ${x} and add ${b}.`,
        hint: `y = ${y}.`,
        diagnoseMisconception: () => 'swapped-input-and-output',
      });
    },
  },
  {
    id: '8.f.2-compare-functions',
    title: 'Compare Rates of Change',
    shortLabel: 'Compare Rates',
    standardCode: '8.F.A.2',
    description: 'Compare properties of two functions represented in different ways.',
    tutorTip: 'Compare slopes (rates of change), not starting y-intercepts!',
    detours: [
      makeDetour(
        '8.f.2-detour-rate',
        'compared-y-intercept-instead-of-slope',
        'Detour: Compare Slopes (Rates of Change)',
        'Compared y-intercept instead of slope',
        'Compute (y2 − y1) ÷ (x2 − x1) to find the rate of change.',
        '8.F.A.2',
        () => ({
          prompt: `Function A: y = 4x + 1. Function B passes through (0, 5) and (2, 15). Greater rate of change?`,
          expression: `(15 − 5) ÷ 2 vs 4`,
          answer: 5,
          distractors: [4, 15, 1],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 0, y: 5 }, { x: 2, y: 15 }] },
          nextStepPrompt: `Slope of B = 10 ÷ 2 = 5.`,
          hint: `5.`,
        })
      ),
    ],
    generateProblem: () => {
      const slopeA = randInt(3, 5);
      const slopeB = slopeA + randInt(2, 4);
      const y0 = 2;
      const y2 = y0 + 2 * slopeB;
      return makeProblem({
        standardCode: '8.F.A.2',
        prompt: `Function A: y = ${slopeA}x + 10. Function B passes through (0, ${y0}) and (2, ${y2}). Function B's rate of change?`,
        expression: `(${y2} − ${y0}) ÷ (2 − 0) = ?`,
        answer: slopeB,
        distractors: [slopeA, y2 - y0, slopeB + 2],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 0, y: y0 }, { x: 2, y: y2 }] },
        nextStepPrompt: `Divide (${y2} − ${y0}) by 2.`,
        hint: `${slopeB}.`,
        diagnoseMisconception: () => 'compared-y-intercept-instead-of-slope',
      });
    },
  },
  {
    id: '8.f.3-linear-vs-nonlinear',
    title: 'Linear y = mx + b vs. Nonlinear',
    shortLabel: 'Linear Tables',
    standardCode: '8.F.A.3',
    description: 'Interpret y = mx + b as defining a linear function with constant rate of change.',
    tutorTip: 'In a linear table, y changes by the exact same amount for each +1 step in x.',
    detours: [
      makeDetour(
        '8.f.3-detour-lin',
        'assumed-table-was-nonlinear',
        'Detour: Constant Δy for Equal Δx = Linear',
        'Used wrong step when extending a linear table',
        'Find the constant difference between consecutive y-values.',
        '8.F.A.3',
        () => {
          const step = randInt(3, 6);
          return {
            prompt: `Linear table: (1, 5), (2, ${5 + step}), (3, ${5 + 2 * step}), (4, ?). Missing y?`,
            expression: `${5 + 2 * step} + ${step} = ?`,
            answer: 5 + 3 * step,
            distractors: [5 + 2 * step + 1, 5 + 4 * step, 5 + 2 * step],
            minChoice: 1,
            visualModel: 'coordinate-plane',
            visualData: { points: [{ x: 1, y: 5 }, { x: 2, y: 5 + step }, { x: 3, y: 5 + 2 * step }] },
            nextStepPrompt: `Add constant rate +${step}.`,
            hint: `${5 + 3 * step}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const m = randInt(3, 7);
      const b = randInt(2, 8);
      const y1 = m + b;
      const y2 = 2 * m + b;
      const y3 = 3 * m + b;
      const y4 = 4 * m + b;
      return makeProblem({
        standardCode: '8.F.A.3',
        prompt: `In the linear table (1, ${y1}), (2, ${y2}), (3, ${y3}), (4, ?), what is the 4th output?`,
        expression: `${y3} + ${m} = ?`,
        answer: y4,
        distractors: [y3 + 1, y4 + m, y3 + b],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 1, y: y1 }, { x: 2, y: y2 }, { x: 3, y: y3 }] },
        nextStepPrompt: `Add +${m} to ${y3}.`,
        hint: `${y4}.`,
        diagnoseMisconception: () => 'assumed-table-was-nonlinear',
      });
    },
  },
  {
    id: '8.f.4-model-linear',
    title: 'Initial Value & Rate of Change',
    shortLabel: 'Model Linear',
    standardCode: '8.F.B.4',
    description: 'Determine the rate of change and initial value of a linear function.',
    tutorTip: 'Total = Initial Value + (Rate × Time).',
    detours: [
      makeDetour(
        '8.f.4-detour-init',
        'swapped-initial-value-and-rate',
        'Detour: Initial Value = Starting Amount',
        'Multiplied the initial value by x instead of the rate',
        'Keep initial value fixed (once) and multiply only the rate by x.',
        '8.F.B.4',
        () => ({
          prompt: `A gym charges a \$25 sign-up fee plus \$10 per month. Cost after 4 months?`,
          expression: `25 + 10(4) = ?`,
          answer: 65,
          distractors: [110, 40, 35],
          minChoice: 10,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Fee', parts: 1, partValue: '25' }, tapeB: { label: '4 mo', parts: 4, partValue: '10' } },
          nextStepPrompt: `25 + 40 = ?`,
          hint: `\$65.`,
        })
      ),
    ],
    generateProblem: () => {
      const init = randInt(15, 35);
      const rate = randInt(5, 12);
      const x = randInt(3, 6);
      const total = init + rate * x;
      return makeProblem({
        standardCode: '8.F.B.4',
        prompt: `A tank starts with ${init} gallons and fills at ${rate} gal/min. Gallons after ${x} minutes?`,
        expression: `${init} + ${rate}(${x}) = ?`,
        answer: total,
        distractors: [init * x + rate, rate * x, total + rate],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Start', parts: 1, partValue: String(init) }, tapeB: { label: `${x} min`, parts: x, partValue: String(rate) } },
        nextStepPrompt: `Compute ${init} + (${rate} × ${x}).`,
        hint: `${total} gal.`,
        diagnoseMisconception: () => 'swapped-initial-value-and-rate',
      });
    },
  },
  {
    id: '8.f.4-y-intercept',
    title: 'Find y-Intercept from Slope & Point',
    shortLabel: 'Find b',
    standardCode: '8.F.B.4',
    description: 'Find the initial value b in y = mx + b given slope and a point.',
    tutorTip: 'Plug m, x, and y into y = mx + b, then solve b = y − mx.',
    detours: [
      makeDetour(
        '8.f.4-detour-b',
        'forgot-to-subtract-mx',
        'Detour: b = y − mx',
        'Subtracted m instead of mx from y',
        'Multiply m × x first before subtracting from y.',
        '8.F.B.4',
        () => ({
          prompt: `A line has slope m = 3 and passes through (4, 17). What is b?`,
          expression: `17 = 3(4) + b`,
          answer: 5,
          distractors: [14, 12, 8],
          minChoice: 0,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 0, y: 5 }, { x: 4, y: 17 }] },
          nextStepPrompt: `17 − 12 = ?`,
          hint: `b = 5.`,
        })
      ),
    ],
    generateProblem: () => {
      const m = randInt(2, 5);
      const x = randInt(3, 6);
      const b = randInt(4, 12);
      const y = m * x + b;
      return makeProblem({
        standardCode: '8.F.B.4',
        prompt: `A linear function has slope ${m} and passes through (${x}, ${y}). Find y-intercept b.`,
        expression: `b = ${y} − ${m}(${x}) = ?`,
        answer: b,
        distractors: [y - m, m * x, b + 4],
        minChoice: 0,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 0, y: b }, { x, y }] },
        nextStepPrompt: `Compute ${y} − (${m} × ${x}).`,
        hint: `b = ${b}.`,
        diagnoseMisconception: () => 'forgot-to-subtract-mx',
      });
    },
  },
  {
    id: '8.f.5-qualitative-graphs',
    title: 'Qualitative Function Graphs',
    shortLabel: 'Graph Intervals',
    standardCode: '8.F.B.5',
    description: 'Describe qualitatively the functional relationship between two quantities.',
    tutorTip: 'A horizontal segment means zero change (slope = 0); steeper segment = faster rate!',
    detours: [
      makeDetour(
        '8.f.5-detour-flat',
        'confused-horizontal-line-with-zero',
        'Detour: Horizontal Segment = Rate 0',
        'Thought a horizontal segment at y = 120 had slope 120',
        'When y stays constant, Δy = 0 so slope = 0.',
        '8.F.B.5',
        () => ({
          prompt: `On a distance-time graph, a runner stays at 120 m from t = 3 s to t = 7 s. Speed (slope) during those 4 s?`,
          expression: `(120 − 120) ÷ (7 − 3) = ?`,
          answer: 0,
          distractors: [120, 4, 30],
          minChoice: 0,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 3, y: 120 }, { x: 7, y: 120 }] },
          nextStepPrompt: `Distance didn't change.`,
          hint: `0 m/s.`,
        })
      ),
    ],
    generateProblem: () => {
      const t1 = randInt(2, 4);
      const t2 = t1 + randInt(3, 5);
      const d1 = randInt(10, 20);
      const speed = randInt(4, 8);
      const d2 = d1 + speed * (t2 - t1);
      return makeProblem({
        standardCode: '8.F.B.5',
        prompt: `On a distance-time graph, a cyclist goes from (${t1} s, ${d1} m) to (${t2} s, ${d2} m). Speed in m/s?`,
        expression: `(${d2} − ${d1}) ÷ (${t2} − ${t1}) = ?`,
        answer: speed,
        distractors: [d2 - d1, t2 - t1, speed + 2],
        minChoice: 0,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: t1, y: d1 }, { x: t2, y: d2 }] },
        nextStepPrompt: `Compute (${d2} − ${d1}) ÷ (${t2} − ${t1}).`,
        hint: `${speed} m/s.`,
        diagnoseMisconception: () => 'confused-horizontal-line-with-zero',
      });
    },
  },
];

// =============================================================================
// 8.G — Geometry (6 nodes)
// =============================================================================
const gNodes: CurriculumNode[] = [
  {
    id: '8.g.1-rigid-transformations',
    title: 'Translations, Reflections & Rotations',
    shortLabel: 'Rigid Motions',
    standardCode: '8.G.A.1',
    description: 'Verify properties of rigid motions: lines, angles, and lengths are preserved.',
    tutorTip: 'Translations, reflections, and rotations NEVER change side lengths or angle measures!',
    detours: [
      makeDetour(
        '8.g.1-detour-rigid',
        'thought-rotation-changes-size',
        'Detour: Rigid Motions Preserve Lengths',
        'Thought rotation or reflection changed side lengths',
        'Congruent images keep identical side lengths and angles.',
        '8.G.A.1',
        () => {
          const side = randInt(5, 9);
          return {
            prompt: `A triangle with side ${side} cm is rotated 90° and reflected. Length of the corresponding side?`,
            expression: `rigid_motion(${side} cm) = ?`,
            answer: side,
            distractors: [side * 2, side + 90, side - 2],
            minChoice: 1,
            visualModel: 'shape-composer',
            visualData: { subtype: 'shapes', shapeNames: ['triangle'] },
            nextStepPrompt: `Length stays unchanged.`,
            hint: `${side} cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const ang = randInt(35, 75);
      return makeProblem({
        standardCode: '8.G.A.1',
        prompt: `Triangle ABC has ∠A = ${ang}°. After translating 5 units right and reflecting over the x-axis, what is ∠A'?`,
        expression: `∠A' = ?°`,
        answer: ang,
        distractors: [180 - ang, 90 - ang, ang + 5],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['triangle'] },
        nextStepPrompt: `Rigid motions preserve angle measures.`,
        hint: `${ang}°.`,
        diagnoseMisconception: () => 'thought-rotation-changes-size',
      });
    },
  },
  {
    id: '8.g.3-coordinate-transforms',
    title: 'Coordinate Transformations & Dilations',
    shortLabel: 'Dilations',
    standardCode: '8.G.A.3',
    description: 'Describe the effect of dilations, translations, rotations, and reflections using coordinates.',
    tutorTip: 'Dilation by scale factor k multiplies BOTH x and y by k: (kx, ky).',
    detours: [
      makeDetour(
        '8.g.3-detour-dil',
        'added-scale-factor-instead-of-multiplying',
        'Detour: Dilation Multiplies Coordinates by k',
        'Added k instead of multiplying coordinates by k',
        'Multiply (x, y) by k.',
        '8.G.A.3',
        () => ({
          prompt: `Point (3, 4) is dilated from the origin by scale factor k = 3. New y-coordinate?`,
          expression: `3 × (3, 4) → (9, ?)`,
          answer: 12,
          distractors: [7, 9, 4],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 3, y: 4 }, { x: 9, y: 12 }] },
          nextStepPrompt: `Multiply 4 × 3.`,
          hint: `12.`,
        })
      ),
    ],
    generateProblem: () => {
      const x = randInt(2, 5);
      const y = randInt(2, 5);
      const k = randInt(2, 4);
      return makeProblem({
        standardCode: '8.G.A.3',
        prompt: `Dilate (${x}, ${y}) about the origin by scale factor ${k}. New x-coordinate?`,
        expression: `${k}(${x}, ${y}) → (?, ${k * y})`,
        answer: x * k,
        distractors: [x + k, y * k, x],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x, y }, { x: x * k, y: y * k }] },
        nextStepPrompt: `Multiply ${x} × ${k}.`,
        hint: `${x * k}.`,
        diagnoseMisconception: () => 'added-scale-factor-instead-of-multiplying',
      });
    },
  },
  {
    id: '8.g.5-parallel-transversal',
    title: 'Parallel Lines, Transversals & Exterior Angles',
    shortLabel: 'Exterior Angles',
    standardCode: '8.G.A.5',
    description: 'Establish facts about angle sums and exterior angles of triangles.',
    tutorTip: 'Exterior angle of a triangle = sum of the two remote interior angles!',
    detours: [
      makeDetour(
        '8.g.5-detour-ext',
        'forgot-exterior-angle-theorem',
        'Detour: Exterior Angle = Sum of Remote Interiors',
        'Subtracted from 180° instead of summing remote interior angles',
        'Add the two non-adjacent interior angles.',
        '8.G.A.5',
        () => {
          const a = randInt(40, 65);
          const b = randInt(45, 70);
          return {
            prompt: `A triangle's two remote interior angles measure ${a}° and ${b}°. Exterior angle?`,
            expression: `${a}° + ${b}° = ?`,
            answer: a + b,
            distractors: [180 - (a + b), Math.abs(b - a), 180 - a],
            minChoice: 10,
            visualModel: 'number-bond',
            visualData: { whole: a + b, partA: a, partB: b },
            nextStepPrompt: `Add ${a} + ${b}.`,
            hint: `${a + b}°.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(35, 65);
      const b = randInt(40, 75);
      const ext = a + b;
      return makeProblem({
        standardCode: '8.G.A.5',
        prompt: `In a triangle, two interior angles are ${a}° and ${b}°. Exterior angle at the third vertex?`,
        expression: `${a}° + ${b}° = ?`,
        answer: ext,
        distractors: [180 - ext, Math.abs(b - a), ext + 10],
        minChoice: 10,
        visualModel: 'number-bond',
        visualData: { whole: ext, partA: a, partB: b },
        nextStepPrompt: `Sum the two remote interior angles.`,
        hint: `${ext}°.`,
        diagnoseMisconception: () => 'forgot-exterior-angle-theorem',
      });
    },
  },
  {
    id: '8.g.7-pythagorean-hypotenuse',
    title: 'Pythagorean Theorem: Find Hypotenuse',
    shortLabel: 'Pythagorean c',
    standardCode: '8.G.B.7',
    description: 'Apply a² + b² = c² to find the hypotenuse of a right triangle.',
    tutorTip: 'Add a² + b², then take the SQUARE ROOT to get c!',
    detours: [
      makeDetour(
        '8.g.7-detour-hyp',
        'forgot-to-take-square-root',
        'Detour: Don’t Forget √(a² + b²)',
        'Stopped at c² without taking the square root',
        'Take √ of the sum of squares.',
        '8.G.B.7',
        () => ({
          prompt: `A right triangle has legs 3 and 4. Find the hypotenuse c.`,
          expression: `√(3² + 4²) = ?`,
          answer: 5,
          distractors: [25, 7, 12],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 5, cols: 5 },
          nextStepPrompt: `9 + 16 = 25 → √25 = ?`,
          hint: `5.`,
        })
      ),
    ],
    generateProblem: () => {
      const triples = [
        { a: 3, b: 4, c: 5 },
        { a: 6, b: 8, c: 10 },
        { a: 5, b: 12, c: 13 },
        { a: 9, b: 12, c: 15 },
      ];
      const t = pickRandom(triples);
      return makeProblem({
        standardCode: '8.G.B.7',
        prompt: `A right triangle has legs ${t.a} cm and ${t.b} cm. Find the hypotenuse c.`,
        expression: `${t.a}² + ${t.b}² = c²`,
        answer: t.c,
        distractors: [t.c * t.c, t.a + t.b, t.c + 2],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: t.c, cols: t.c },
        nextStepPrompt: `Compute √(${t.a}² + ${t.b}²).`,
        hint: `c = ${t.c} cm.`,
        diagnoseMisconception: () => 'forgot-to-take-square-root',
      });
    },
  },
  {
    id: '8.g.7-pythagorean-leg',
    title: 'Pythagorean Theorem: Find Missing Leg',
    shortLabel: 'Pythagorean Leg',
    standardCode: '8.G.B.7',
    description: 'Apply the Pythagorean Theorem to solve for an unknown leg.',
    tutorTip: 'To find a missing leg, SUBTRACT: b² = c² − a², then take √!',
    detours: [
      makeDetour(
        '8.g.7-detour-leg',
        'added-instead-of-subtracted-c2-minus-a2',
        'Detour: Subtract Leg² from Hypotenuse²',
        'Added squares or subtracted without squaring when finding a leg',
        'Compute c² − a², then take the square root.',
        '8.G.B.7',
        () => ({
          prompt: `Hypotenuse = 10, leg = 6. Find missing leg b (6² + b² = 10²).`,
          expression: `√(10² − 6²) = ?`,
          answer: 8,
          distractors: [4, 64, 16],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 8, cols: 8 },
          nextStepPrompt: `100 − 36 = 64 → √64 = ?`,
          hint: `8.`,
        })
      ),
    ],
    generateProblem: () => {
      const triples = [
        { a: 3, b: 4, c: 5 },
        { a: 6, b: 8, c: 10 },
        { a: 5, b: 12, c: 13 },
        { a: 8, b: 15, c: 17 },
      ];
      const t = pickRandom(triples);
      return makeProblem({
        standardCode: '8.G.B.7',
        prompt: `A ${t.c}-ft ladder leans against a wall, base ${t.a} ft from the wall. How high up does it reach?`,
        expression: `${t.a}² + b² = ${t.c}²`,
        answer: t.b,
        distractors: [t.c - t.a, t.b * t.b, t.b + 2],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: t.b, cols: t.b },
        nextStepPrompt: `Compute √(${t.c}² − ${t.a}²).`,
        hint: `${t.b} ft.`,
        diagnoseMisconception: () => 'added-instead-of-subtracted-c2-minus-a2',
      });
    },
  },
  {
    id: '8.g.9-cylinders-cones-spheres',
    title: 'Volume of Cylinders, Cones & Spheres',
    shortLabel: '3D Curved Vol',
    standardCode: '8.G.C.9',
    description: 'Know and use volume formulas for cones, cylinders, and spheres.',
    tutorTip: 'Cylinder V = πr²h; Cone V = (1/3)πr²h.',
    detours: [
      makeDetour(
        '8.g.9-detour-cone',
        'forgot-one-third-in-cone-volume',
        'Detour: Cone Volume = 1/3 Cylinder',
        'Forgot the 1/3 factor for cone volume',
        'Divide the matching cylinder volume by 3.',
        '8.G.C.9',
        () => ({
          prompt: `A cylinder has volume 60π. A cone with the same radius and height has volume ?π.`,
          expression: `(1/3) × 60π = ?π`,
          answer: 20,
          distractors: [60, 30, 180],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '60π', parts: 3, partValue: '20π' } },
          nextStepPrompt: `Divide 60 ÷ 3.`,
          hint: `20π.`,
        })
      ),
    ],
    generateProblem: () => {
      const r = randInt(2, 4);
      const h = randInt(3, 7);
      const coeff = r * r * h;
      return makeProblem({
        standardCode: '8.G.C.9',
        prompt: `A cylinder has r = ${r} cm and h = ${h} cm. In V = πr²h = ?π cu cm, what number multiplies π?`,
        expression: `V = π(${r})²(${h}) = ?π`,
        answer: coeff,
        distractors: [2 * r * h, r * h, coeff + r],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Volume', parts: h, partValue: String(r * r) } },
        nextStepPrompt: `Compute (${r} × ${r}) × ${h}.`,
        hint: `${coeff}π.`,
        diagnoseMisconception: () => 'forgot-one-third-in-cone-volume',
      });
    },
  },
];

// =============================================================================
// 8.SP — Statistics & Probability (6 nodes)
// =============================================================================
const spNodes: CurriculumNode[] = [
  {
    id: '8.sp.1-scatter-association',
    title: 'Scatter Plots & Association',
    shortLabel: 'Scatter Plots',
    standardCode: '8.SP.A.1',
    description: 'Construct and interpret scatter plots for bivariate data.',
    tutorTip: 'Positive association means y increases as x increases.',
    detours: [
      makeDetour(
        '8.sp.1-detour-assoc',
        'confused-positive-negative-association',
        'Detour: Positive = Both Increase',
        'Used wrong sign for positive linear trend',
        'Find the positive change in y for each +1 in x.',
        '8.SP.A.1',
        () => ({
          prompt: `As study hours x rise (1,2,3,4), scores y rise (70,76,82,88). Points gained per hour?`,
          expression: `76 − 70 = ?`,
          answer: 6,
          distractors: [-6, 12, 70],
          minChoice: -10,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 1, y: 70 }, { x: 2, y: 76 }, { x: 3, y: 82 }, { x: 4, y: 88 }] },
          nextStepPrompt: `Subtract 76 − 70.`,
          hint: `+6 points/hr.`,
        })
      ),
    ],
    generateProblem: () => {
      const rate = randInt(4, 9);
      const start = 50;
      return makeProblem({
        standardCode: '8.SP.A.1',
        prompt: `A scatter plot follows points near (1, ${start + rate}), (2, ${start + 2 * rate}), (3, ${start + 3 * rate}). Change in y per +1 in x?`,
        expression: `Δy / Δx = ?`,
        answer: rate,
        distractors: [start, rate * 2, rate + 3],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 1, y: start + rate }, { x: 2, y: start + 2 * rate }, { x: 3, y: start + 3 * rate }] },
        nextStepPrompt: `Subtract consecutive y-values.`,
        hint: `+${rate}.`,
        diagnoseMisconception: () => 'confused-positive-negative-association',
      });
    },
  },
  {
    id: '8.sp.2-line-of-best-fit',
    title: 'Line of Best Fit',
    shortLabel: 'Best Fit Line',
    standardCode: '8.SP.A.2',
    description: 'Fit a straight line to scatter plots and use it to predict values.',
    tutorTip: 'Plug x into the line of best fit y = mx + b to predict y.',
    detours: [
      makeDetour(
        '8.sp.2-detour-fit',
        'connected-only-first-last-outlier',
        'Detour: Slope of Best-Fit Line',
        'Computed slope incorrectly from two points on the best-fit line',
        'Compute (y2 − y1) ÷ (x2 − x1).',
        '8.SP.A.2',
        () => ({
          prompt: `A line of best fit passes through (0, 10) and (4, 30). Slope?`,
          expression: `(30 − 10) ÷ (4 − 0) = ?`,
          answer: 5,
          distractors: [20, 4, 10],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 0, y: 10 }, { x: 4, y: 30 }] },
          nextStepPrompt: `20 ÷ 4 = ?`,
          hint: `5.`,
        })
      ),
    ],
    generateProblem: () => {
      const m = randInt(2, 6);
      const b = randInt(5, 15);
      const x = 5;
      const y = m * x + b;
      return makeProblem({
        standardCode: '8.SP.A.2',
        prompt: `A line of best fit has equation y = ${m}x + ${b}. Predict y when x = ${x}.`,
        expression: `y = ${m}(${x}) + ${b} = ?`,
        answer: y,
        distractors: [m * x, m + x + b, y + m],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 0, y: b }, { x, y }] },
        nextStepPrompt: `Substitute x = ${x}.`,
        hint: `${y}.`,
        diagnoseMisconception: () => 'connected-only-first-last-outlier',
      });
    },
  },
  {
    id: '8.sp.3-interpret-slope-intercept',
    title: 'Interpret Slope & Intercept in Data Models',
    shortLabel: 'Model Slope',
    standardCode: '8.SP.A.3',
    description: 'Use the equation of a linear model to solve problems.',
    tutorTip: 'Watch the minus sign on negative rates of change!',
    detours: [
      makeDetour(
        '8.sp.3-detour-neg',
        'ignored-negative-slope-meaning',
        'Detour: Negative Slope Means Decreasing',
        'Added instead of subtracting for a negative slope',
        'Subtract the decrease over t hours from the starting value.',
        '8.SP.A.3',
        () => ({
          prompt: `A candle's height is h = 24 − 3t after t hours. Height after 5 hours?`,
          expression: `24 − 3(5) = ?`,
          answer: 9,
          distractors: [39, 15, 21],
          minChoice: 0,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '24 cm', parts: 2, partValue: '9 | 15' } },
          nextStepPrompt: `24 − 15 = ?`,
          hint: `9 cm.`,
        })
      ),
    ],
    generateProblem: () => {
      const start = randInt(30, 50);
      const drop = randInt(2, 4);
      const t = randInt(4, 7);
      const ans = start - drop * t;
      return makeProblem({
        standardCode: '8.SP.A.3',
        prompt: `Battery % is modeled by B = ${start} − ${drop}h after h hours. What is B when h = ${t}?`,
        expression: `B = ${start} − ${drop}(${t}) = ?`,
        answer: ans,
        distractors: [start + drop * t, drop * t, ans + drop],
        minChoice: 0,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${start}%`, parts: 2, partValue: `${ans} | ${drop * t}` } },
        nextStepPrompt: `Subtract ${drop * t} from ${start}.`,
        hint: `${ans}%.`,
        diagnoseMisconception: () => 'ignored-negative-slope-meaning',
      });
    },
  },
  {
    id: '8.sp.3-residuals-predictions',
    title: 'Predict & Find Residuals',
    shortLabel: 'Residuals',
    standardCode: '8.SP.A.3',
    description: 'Compare observed data values against linear model predictions.',
    tutorTip: 'Residual = Observed − Predicted (AP: Actual − Predicted).',
    detours: [
      makeDetour(
        '8.sp.3-detour-res',
        'subtracted-predicted-minus-observed-flipped',
        'Detour: Residual = Actual − Predicted',
        'Flipped subtraction order when computing residual',
        'Subtract the predicted value from the actual observed value.',
        '8.SP.A.3',
        () => ({
          prompt: `Model predicts 42, actual observed value is 47. Residual (actual − predicted)?`,
          expression: `47 − 42 = ?`,
          answer: 5,
          distractors: [-5, 89, 42],
          minChoice: -20,
          visualModel: 'number-line',
          visualData: { min: 40, max: 50, start: 42, target: 47 },
          nextStepPrompt: `47 − 42 = ?`,
          hint: `+5.`,
        })
      ),
    ],
    generateProblem: () => {
      const pred = randInt(40, 70);
      const diff = randInt(3, 9);
      const obs = pred + diff;
      return makeProblem({
        standardCode: '8.SP.A.3',
        prompt: `A linear model predicts y = ${pred}, while actual data is ${obs}. Residual (actual − predicted)?`,
        expression: `${obs} − ${pred} = ?`,
        answer: diff,
        distractors: [-diff, pred, obs],
        minChoice: -20,
        visualModel: 'number-line',
        visualData: { min: pred - 2, max: obs + 2, start: pred, target: obs },
        nextStepPrompt: `Compute ${obs} − ${pred}.`,
        hint: `+${diff}.`,
        diagnoseMisconception: () => 'subtracted-predicted-minus-observed-flipped',
      });
    },
  },
  {
    id: '8.sp.4-two-way-tables',
    title: 'Two-Way Frequency Tables',
    shortLabel: 'Two-Way Tables',
    standardCode: '8.SP.A.4',
    description: 'Construct and interpret two-way tables summarizing categorical data.',
    tutorTip: 'Each row total equals the sum of the cells in that row.',
    detours: [
      makeDetour(
        '8.sp.4-detour-row',
        'misread-row-vs-column-total',
        'Detour: Row Total = Sum Across Row',
        'Confused row total with cell difference',
        'Add the two categories in the row to get the row total.',
        '8.SP.A.4',
        () => ({
          prompt: `In a two-way table, 18 eighth graders play sports and 12 do not. Row total?`,
          expression: `18 + 12 = ?`,
          answer: 30,
          distractors: [6, 18, 12],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Sports', parts: 1, partValue: '18' }, tapeB: { label: 'No Sports', parts: 1, partValue: '12' } },
          nextStepPrompt: `Add 18 + 12.`,
          hint: `30.`,
        })
      ),
    ],
    generateProblem: () => {
      const total = randInt(45, 70);
      const yes = randInt(20, 35);
      const no = total - yes;
      return makeProblem({
        standardCode: '8.SP.A.4',
        prompt: `In a two-way survey row, ${total} students responded in total and ${yes} chose "Bus". How many chose "Walk/Car"?`,
        expression: `${total} − ${yes} = ?`,
        answer: no,
        distractors: [total + yes, yes, no + 5],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Bus', parts: 1, partValue: String(yes) }, tapeB: { label: 'Walk/Car', parts: 1, partValue: '?' } },
        nextStepPrompt: `Subtract ${yes} from ${total}.`,
        hint: `${no}.`,
        diagnoseMisconception: () => 'misread-row-vs-column-total',
      });
    },
  },
  {
    id: '8.sp.4-relative-frequencies',
    title: 'Relative Frequencies in Two-Way Tables',
    shortLabel: 'Rel Frequency %',
    standardCode: '8.SP.A.4',
    description: 'Use relative frequencies for rows or columns to describe association.',
    tutorTip: 'Divide the cell count by its ROW total, then convert to %!',
    detours: [
      makeDetour(
        '8.sp.4-detour-rel',
        'divided-by-grand-total-instead-of-row',
        'Detour: Divide by the Row Total',
        'Used wrong denominator for row relative frequency',
        'Convert part/rowTotal into a percentage out of 100.',
        '8.SP.A.4',
        () => ({
          prompt: `Out of 20 pet owners, 15 own a dog. Percent of pet owners with a dog?`,
          expression: `15/20 = ?%`,
          answer: 75,
          distractors: [15, 25, 60],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `15/20 = 75/100.`,
          hint: `75%.`,
        })
      ),
    ],
    generateProblem: () => {
      const rowTotal = pickRandom([20, 25, 50]);
      const mult = 100 / rowTotal;
      const part = randInt(6, rowTotal - 4);
      const pct = part * mult;
      return makeProblem({
        standardCode: '8.SP.A.4',
        prompt: `${part} out of ${rowTotal} students in the "Band" row also play a sport. Row relative frequency as a percent?`,
        expression: `(${part}/${rowTotal}) × 100% = ?%`,
        answer: pct,
        distractors: [part, 100 - pct, pct + 10],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: pct / 5, denominator: 20, shape: 'rectangle' },
        nextStepPrompt: `Scale ${part}/${rowTotal} up to /100.`,
        hint: `${pct}%.`,
        diagnoseMisconception: () => 'divided-by-grand-total-instead-of-row',
      });
    },
  },
];

export const grade8Curriculum: GradeCurriculum = {
  grade: '8',
  label: 'Grade 8',
  shortLabel: 'G8',
  isActive: true,
  statusNote: 'Full MDE Grade 8 curriculum: 5 domains, 31 progressive lessons with detours.',
  domains: [
    {
      id: '8.NS',
      code: '8.NS',
      name: 'The Number System',
      description: 'Rational vs. irrational numbers, repeating decimals, square/cube roots, and approximations.',
      nodes: nsNodes,
    },
    {
      id: '8.EE',
      code: '8.EE',
      name: 'Expressions & Equations',
      description: 'Exponent laws, root equations, scientific notation, slope, linear equations, and systems.',
      nodes: eeNodes,
    },
    {
      id: '8.F',
      code: '8.F',
      name: 'Functions',
      description: 'Inputs/outputs, comparing rates of change, linear y = mx + b models, and qualitative graphs.',
      nodes: fNodes,
    },
    {
      id: '8.G',
      code: '8.G',
      name: 'Geometry',
      description: 'Rigid motions, coordinate dilations, exterior angles, Pythagorean theorem, and 3D volumes.',
      nodes: gNodes,
    },
    {
      id: '8.SP',
      code: '8.SP',
      name: 'Statistics & Probability',
      description: 'Scatter plots, lines of best fit, residuals, and two-way frequency tables.',
      nodes: spNodes,
    },
  ],
};
