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
        label: 'Split Parts',
        explanation: spec.splitExp ?? 'Break into simpler terms or percent parts.',
        transformedExpression: spec.splitExpr ?? spec.expression,
      },
      MAKE_10: {
        label: 'Benchmark 100% / 0',
        explanation: spec.make10Exp ?? 'Use 100% or 0 as a reference anchor.',
        transformedExpression: spec.make10Expr ?? spec.expression,
      },
      FRIENDLY_CHUNKS: {
        label: 'Friendly Chunks',
        explanation: spec.chunksExp ?? 'Apply inverse operations or unit rates.',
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
// 7.RP — Ratios & Proportional Relationships (6 nodes)
// =============================================================================
const rpNodes: CurriculumNode[] = [
  {
    id: '7.rp.1-complex-unit-rates',
    title: 'Unit Rates with Fractions',
    shortLabel: 'Complex Rates',
    standardCode: '7.RP.A.1',
    description: 'Compute unit rates associated with ratios of fractions.',
    tutorTip: 'To find the rate per 1 whole unit, scale up the fractional time or divide by the fraction!',
    detours: [
      makeDetour(
        '7.rp.1-detour-frac',
        'multiplied-instead-of-dividing-by-fraction',
        'Detour: Scale Up to 1 Whole Hour',
        'Multiplied by the fraction instead of dividing by it',
        'Two 1/2-hour intervals make 1 full hour, so double the distance.',
        '7.RP.A.1',
        () => {
          const miles = randInt(2, 5);
          return {
            prompt: `A hiker walks ${miles} miles in 1/2 hour. Miles per 1 full hour?`,
            expression: `${miles} ÷ (1/2) = ?`,
            answer: miles * 2,
            distractors: [miles, miles + 2, Math.max(1, Math.floor(miles / 2))],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: '1 hour', parts: 2, partValue: String(miles) } },
            nextStepPrompt: `Multiply ${miles} × 2.`,
            hint: `${miles * 2} mph.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const den = pickRandom([2, 3, 4]);
      const pages = randInt(3, 8);
      const rate = pages * den;
      return makeProblem({
        standardCode: '7.RP.A.1',
        prompt: `A printer prints ${pages} pages in 1/${den} minute. Pages per 1 minute?`,
        expression: `${pages} ÷ (1/${den}) = ?`,
        answer: rate,
        distractors: [pages, pages + den, Math.max(1, Math.floor(pages / den))],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: '1 min', parts: den, partValue: String(pages) } },
        nextStepPrompt: `Multiply ${pages} × ${den}.`,
        hint: `${rate} pages/min.`,
        diagnoseMisconception: () => 'multiplied-instead-of-dividing-by-fraction',
      });
    },
  },
  {
    id: '7.rp.2-constant-of-proportionality',
    title: 'Constant of Proportionality (k = y/x)',
    shortLabel: 'Find k = y/x',
    standardCode: '7.RP.A.2b',
    description: 'Identify the constant of proportionality in tables, graphs, and equations y = kx.',
    tutorTip: 'Divide y by x (k = y/x), never x by y.',
    detours: [
      makeDetour(
        '7.rp.2-detour-k',
        'inverted-k-to-x-over-y',
        'Detour: k = y ÷ x',
        'Inverted k as x/y or subtracted x from y',
        'Compute y ÷ x for a point on the proportional line.',
        '7.RP.A.2b',
        () => {
          const k = randInt(3, 7);
          const x = 4;
          const y = k * x;
          return {
            prompt: `A proportional line passes through (${x}, ${y}). Find k = y/x.`,
            expression: `k = ${y} ÷ ${x} = ?`,
            answer: k,
            distractors: [y - x, k + 2, x],
            minChoice: 1,
            visualModel: 'coordinate-plane',
            visualData: { points: [{ x, y }] },
            nextStepPrompt: `Divide ${y} ÷ ${x}.`,
            hint: `k = ${k}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const k = randInt(4, 9);
      const x = randInt(3, 6);
      const y = k * x;
      return makeProblem({
        standardCode: '7.RP.A.2b',
        prompt: `A proportional table contains (${x}, ${y}) and (${x + 2}, ${k * (x + 2)}). What is k?`,
        expression: `k = ${y} ÷ ${x} = ?`,
        answer: k,
        distractors: [y - x, x, k + 3],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x, y }, { x: x + 2, y: k * (x + 2) }] },
        nextStepPrompt: `Compute k = y ÷ x.`,
        hint: `k = ${k}.`,
        diagnoseMisconception: () => 'inverted-k-to-x-over-y',
      });
    },
  },
  {
    id: '7.rp.2-proportional-equations',
    title: 'Proportional Equations y = kx',
    shortLabel: 'y = kx',
    standardCode: '7.RP.A.2c',
    description: 'Represent proportional relationships by equations of the form y = kx.',
    tutorTip: 'Plug x into y = kx and multiply.',
    detours: [
      makeDetour(
        '7.rp.2-detour-eq',
        'added-k-instead-of-multiplying',
        'Detour: Multiply x by k',
        'Added k + x instead of multiplying k × x',
        'Evaluate y = kx by multiplying.',
        '7.RP.A.2c',
        () => {
          const k = randInt(3, 6);
          const x = randInt(5, 8);
          return {
            prompt: `Using y = ${k}x, find y when x = ${x}.`,
            expression: `y = ${k}(${x}) = ?`,
            answer: k * x,
            distractors: [k + x, k * x + k, k * x - k],
            minChoice: 1,
            visualModel: 'coordinate-plane',
            visualData: { points: [{ x, y: k * x }] },
            nextStepPrompt: `Multiply ${k} × ${x}.`,
            hint: `y = ${k * x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const k = randInt(5, 12);
      const x = randInt(4, 9);
      const y = k * x;
      return makeProblem({
        standardCode: '7.RP.A.2c',
        prompt: `Cost y for x tickets is y = ${k}x. How much do ${x} tickets cost?`,
        expression: `y = ${k}(${x}) = ?`,
        answer: y,
        distractors: [k + x, y + k, Math.max(1, y - k)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${x} tickets`, parts: x, partValue: String(k) } },
        nextStepPrompt: `Multiply ${k} × ${x}.`,
        hint: `\$${y}.`,
        diagnoseMisconception: () => 'added-k-instead-of-multiplying',
      });
    },
  },
  {
    id: '7.rp.3-percent-increase',
    title: 'Percent Markup & Increase',
    shortLabel: 'Markup %',
    standardCode: '7.RP.A.3',
    description: 'Solve multistep percent markup and tax problems.',
    tutorTip: 'Final price = Original price + Markup amount.',
    detours: [
      makeDetour(
        '7.rp.3-detour-markup',
        'forgot-to-add-original-price',
        'Detour: Final Price = Original + Markup',
        'Stopped after finding the markup amount instead of adding to original',
        'Add the percent increase onto the 100% original price.',
        '7.RP.A.3',
        () => ({
          prompt: `A \$40 shirt has a 20% markup (\$8). What is the NEW selling price?`,
          expression: `40 + 8 = ?`,
          answer: 48,
          distractors: [8, 32, 60],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Original', parts: 1, partValue: '40' }, tapeB: { label: '+20%', parts: 1, partValue: '8' } },
          nextStepPrompt: `Add \$40 + \$8.`,
          hint: `\$48.`,
        })
      ),
    ],
    generateProblem: () => {
      const orig = pickRandom([40, 50, 60, 80]);
      const pct = pickRandom([10, 20, 25]);
      const inc = (orig * pct) / 100;
      const finalPrice = orig + inc;
      return makeProblem({
        standardCode: '7.RP.A.3',
        prompt: `A \$${orig} skateboard is marked up by ${pct}%. What is the new price?`,
        expression: `${orig} + ${pct}% of ${orig} = ?`,
        answer: finalPrice,
        distractors: [inc, orig + pct, orig - inc],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Original', parts: 1, partValue: String(orig) }, tapeB: { label: 'Markup', parts: 1, partValue: String(inc) } },
        nextStepPrompt: `Find ${pct}% of ${orig} (= ${inc}) and add to ${orig}.`,
        hint: `\$${finalPrice}.`,
        diagnoseMisconception: () => 'forgot-to-add-original-price',
      });
    },
  },
  {
    id: '7.rp.3-percent-discount',
    title: 'Percent Discount & Markdown',
    shortLabel: 'Discount %',
    standardCode: '7.RP.A.3',
    description: 'Solve multi-step percent discount and markdown problems.',
    tutorTip: 'Sale price = Original price − Discount amount.',
    detours: [
      makeDetour(
        '7.rp.3-detour-disc',
        'gave-discount-instead-of-sale-price',
        'Detour: Subtract Discount from Original',
        'Reported the discount amount instead of the sale price',
        'Subtract the discount from the 100% original price.',
        '7.RP.A.3',
        () => ({
          prompt: `A \$60 backpack is 25% off (save \$15). What is the SALE price?`,
          expression: `60 − 15 = ?`,
          answer: 45,
          distractors: [15, 75, 35],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Sale', parts: 1, partValue: '45' }, tapeB: { label: 'Save', parts: 1, partValue: '15' } },
          nextStepPrompt: `Subtract \$15 from \$60.`,
          hint: `\$45.`,
        })
      ),
    ],
    generateProblem: () => {
      const orig = pickRandom([40, 60, 80, 100]);
      const pct = pickRandom([20, 25, 30]);
      const disc = (orig * pct) / 100;
      const sale = orig - disc;
      return makeProblem({
        standardCode: '7.RP.A.3',
        prompt: `A \$${orig} jacket is on sale for ${pct}% off. What is the sale price?`,
        expression: `${orig} − ${pct}% of ${orig} = ?`,
        answer: sale,
        distractors: [disc, orig - pct, orig + disc],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Sale', parts: 1, partValue: String(sale) }, tapeB: { label: 'Off', parts: 1, partValue: String(disc) } },
        nextStepPrompt: `Compute ${pct}% of ${orig} (= ${disc}), then subtract from ${orig}.`,
        hint: `\$${sale}.`,
        diagnoseMisconception: () => 'gave-discount-instead-of-sale-price',
      });
    },
  },
  {
    id: '7.rp.3-percent-error',
    title: 'Percent Error & Simple Interest',
    shortLabel: '% Error & Interest',
    standardCode: '7.RP.A.3',
    description: 'Calculate percent error and simple interest I = Prt.',
    tutorTip: 'Percent error always divides |estimate − actual| by the ACTUAL value!',
    detours: [
      makeDetour(
        '7.rp.3-detour-int',
        'forgot-time-factor-in-interest',
        'Detour: I = Principal × Rate × Time',
        'Forgot to multiply by time t in simple interest',
        'Multiply 1 year of interest by the number of years.',
        '7.RP.A.3',
        () => ({
          prompt: `Simple interest on \$200 at 5% per year for 3 years? (I = P·r·t)`,
          expression: `200 × 0.05 × 3 = ?`,
          answer: 30,
          distractors: [10, 230, 40],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '3 years', parts: 3, partValue: '10' } },
          nextStepPrompt: `\$10 per year × 3 years.`,
          hint: `\$30.`,
        })
      ),
    ],
    generateProblem: () => {
      const actual = pickRandom([40, 50, 80, 100]);
      const errPct = pickRandom([10, 15, 20]);
      const diff = (actual * errPct) / 100;
      const estimate = actual + diff;
      return makeProblem({
        standardCode: '7.RP.A.3',
        prompt: `You estimated ${estimate} marbles, and actual was ${actual}. Percent error?`,
        expression: `|${estimate}−${actual}| ÷ ${actual} × 100% = ?%`,
        answer: errPct,
        distractors: [diff, errPct + 5, Math.max(1, errPct - 5)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Actual', parts: 1, partValue: String(actual) }, tapeB: { label: 'Error', parts: 1, partValue: String(diff) } },
        nextStepPrompt: `Divide ${diff} by actual (${actual}).`,
        hint: `${errPct}%.`,
        diagnoseMisconception: () => 'forgot-time-factor-in-interest',
      });
    },
  },
];

// =============================================================================
// 7.NS — The Number System (6 nodes)
// =============================================================================
const nsNodes: CurriculumNode[] = [
  {
    id: '7.ns.1-add-integers',
    title: 'Add Positive & Negative Integers',
    shortLabel: 'Add Integers',
    standardCode: '7.NS.A.1',
    description: 'Understand p + q as moving |q| units from p on the number line.',
    tutorTip: 'Adding a positive moves RIGHT on the number line.',
    detours: [
      makeDetour(
        '7.ns.1-detour-add',
        'wrong-sign-on-integer-sum',
        'Detour: Larger Absolute Value Wins Sign',
        'Used wrong sign when adding opposite-sign integers',
        'Move right from the negative start toward 0.',
        '7.NS.A.1',
        () => ({
          prompt: `Evaluate -9 + 4.`,
          expression: `-9 + 4 = ?`,
          answer: -5,
          distractors: [5, -13, 13],
          minChoice: -20,
          visualModel: 'number-line',
          visualData: { min: -10, max: 2, start: -9, target: -5 },
          nextStepPrompt: `Start at -9 and move 4 units right.`,
          hint: `-5.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = -randInt(5, 12);
      const b = randInt(2, Math.abs(a) - 1);
      const ans = a + b;
      return makeProblem({
        standardCode: '7.NS.A.1',
        prompt: `Evaluate ${a} + ${b}.`,
        expression: `${a} + ${b} = ?`,
        answer: ans,
        distractors: [Math.abs(ans), a - b, ans - 2],
        minChoice: -30,
        visualModel: 'number-line',
        visualData: { min: a - 2, max: 2, start: a, target: ans },
        nextStepPrompt: `Start at ${a} and move ${b} right.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'wrong-sign-on-integer-sum',
      });
    },
  },
  {
    id: '7.ns.1-sub-integers',
    title: 'Subtract Integers (Add the Opposite)',
    shortLabel: 'Sub Integers',
    standardCode: '7.NS.A.1c',
    description: 'Understand p − q = p + (-q).',
    tutorTip: 'Subtracting a negative is the same as ADDING a positive!',
    detours: [
      makeDetour(
        '7.ns.1-detour-sub-neg',
        'subtracted-negative-wrong-way',
        'Detour: Subtracting a Negative = Adding',
        'Subtracted b instead of adding b in a − (-b)',
        'Rewrite p − (-q) as p + q.',
        '7.NS.A.1c',
        () => {
          const a = randInt(3, 8);
          const b = randInt(2, 6);
          return {
            prompt: `Evaluate ${a} − (-${b}).`,
            expression: `${a} − (-${b}) = ?`,
            answer: a + b,
            distractors: [a - b, -(a + b), b - a],
            minChoice: -20,
            visualModel: 'number-line',
            visualData: { min: -2, max: a + b + 2, start: a, target: a + b },
            nextStepPrompt: `Rewrite as ${a} + ${b}.`,
            hint: `${a + b}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(2, 9);
      const b = randInt(3, 8);
      const ans = a + b;
      return makeProblem({
        standardCode: '7.NS.A.1c',
        prompt: `Evaluate ${a} − (-${b}).`,
        expression: `${a} − (-${b}) = ?`,
        answer: ans,
        distractors: [a - b, -(a + b), ans - 2],
        minChoice: -20,
        visualModel: 'number-line',
        visualData: { min: -2, max: ans + 2, start: a, target: ans },
        nextStepPrompt: `Subtracting -${b} adds +${b}.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'subtracted-negative-wrong-way',
      });
    },
  },
  {
    id: '7.ns.2-mult-div-integers',
    title: 'Multiply & Divide Signed Numbers',
    shortLabel: '×/÷ Signed',
    standardCode: '7.NS.A.2',
    description: 'Understand rules for multiplying and dividing signed numbers.',
    tutorTip: 'Same signs multiply to POSITIVE; different signs multiply to NEGATIVE.',
    detours: [
      makeDetour(
        '7.ns.2-detour-neg-neg',
        'negative-times-negative-made-negative',
        'Detour: Negative × Negative = Positive',
        'Made the product of two negatives negative',
        'Two negative factors cancel to a positive product.',
        '7.NS.A.2',
        () => {
          const a = randInt(3, 7);
          const b = randInt(2, 6);
          return {
            prompt: `Evaluate (-${a}) × (-${b}).`,
            expression: `(-${a})(-${b}) = ?`,
            answer: a * b,
            distractors: [-(a * b), -(a + b), a + b],
            minChoice: -50,
            visualModel: 'balance-scale',
            visualData: { a, b, target: a * b },
            nextStepPrompt: `Negative × Negative = Positive.`,
            hint: `+${a * b}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(3, 8);
      const b = randInt(3, 7);
      const bothNeg = randInt(0, 1) === 0;
      const ans = bothNeg ? a * b : -(a * b);
      return makeProblem({
        standardCode: '7.NS.A.2',
        prompt: bothNeg ? `Evaluate (-${a}) × (-${b}).` : `Evaluate (-${a}) × ${b}.`,
        expression: bothNeg ? `(-${a})(-${b}) = ?` : `(-${a})(${b}) = ?`,
        answer: ans,
        distractors: [-ans, a + b, -(a + b)],
        minChoice: -100,
        visualModel: 'balance-scale',
        visualData: { a, b, target: Math.abs(ans) },
        nextStepPrompt: bothNeg ? `Same signs → positive.` : `Different signs → negative.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'negative-times-negative-made-negative',
      });
    },
  },
  {
    id: '7.ns.2-rational-decimals',
    title: 'Convert Rationals to Decimals',
    shortLabel: 'Frac → Decimal',
    standardCode: '7.NS.A.2d',
    description: 'Convert a rational number to a decimal using division.',
    tutorTip: 'Scale denominator to 100 or divide numerator ÷ denominator.',
    detours: [
      makeDetour(
        '7.ns.2-detour-dec',
        'swapped-num-denom-in-division',
        'Detour: Divide Numerator by Denominator',
        'Put numerator and denominator digits side by side instead of dividing',
        'Divide 3 ÷ 4 = 0.75 (75 hundredths).',
        '7.NS.A.2d',
        () => ({
          prompt: `Convert 3/4 to hundredths (0.XX) — how many hundredths is 3/4?`,
          expression: `3/4 = ?/100`,
          answer: 75,
          distractors: [34, 43, 25],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `3 ÷ 4 = 0.75.`,
          hint: `75 hundredths.`,
        })
      ),
    ],
    generateProblem: () => {
      const cases = [
        { n: 1, d: 4, hundredths: 25 },
        { n: 3, d: 4, hundredths: 75 },
        { n: 2, d: 5, hundredths: 40 },
        { n: 3, d: 5, hundredths: 60 },
        { n: 4, d: 5, hundredths: 80 },
      ];
      const c = pickRandom(cases);
      return makeProblem({
        standardCode: '7.NS.A.2d',
        prompt: `Write ${c.n}/${c.d} as 0.XX — how many hundredths is ${c.n}/${c.d}?`,
        expression: `${c.n}/${c.d} = ?/100`,
        answer: c.hundredths,
        distractors: [c.n * 10 + c.d, 100 - c.hundredths, c.hundredths + 10],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: c.n, denominator: c.d, shape: 'rectangle' },
        nextStepPrompt: `Scale /${c.d} up to /100.`,
        hint: `${c.hundredths} hundredths.`,
        diagnoseMisconception: () => 'swapped-num-denom-in-division',
      });
    },
  },
  {
    id: '7.ns.3-rational-word-problems',
    title: 'Multi-Step Rational Operations',
    shortLabel: 'Rational Ops',
    standardCode: '7.NS.A.3',
    description: 'Solve real-world problems involving the four operations with rational numbers.',
    tutorTip: 'Follow order of operations carefully with negative numbers!',
    detours: [
      makeDetour(
        '7.ns.3-detour-order',
        'ignored-negative-order-of-ops',
        'Detour: Multiply Before Adding',
        'Added before multiplying in a signed expression',
        'Compute 3 × (-2) = -6 before adding -4.',
        '7.NS.A.3',
        () => ({
          prompt: `Evaluate -4 + 3 × (-2).`,
          expression: `-4 + 3(-2) = ?`,
          answer: -10,
          distractors: [2, -2, 10],
          minChoice: -20,
          visualModel: 'number-line',
          visualData: { min: -12, max: 2, start: -4, target: -10 },
          nextStepPrompt: `Multiply 3 × (-2) = -6 first.`,
          hint: `-4 + (-6) = -10.`,
        })
      ),
    ],
    generateProblem: () => {
      const start = randInt(15, 30);
      const dropPerMin = randInt(3, 6);
      const mins = randInt(3, 5);
      const finalElev = -(start + dropPerMin * mins);
      return makeProblem({
        standardCode: '7.NS.A.3',
        prompt: `A submarine at -${start} m descends ${dropPerMin} m/min for ${mins} minutes. New elevation?`,
        expression: `-${start} + (-${dropPerMin})(${mins}) = ?`,
        answer: finalElev,
        distractors: [start - dropPerMin * mins, -(start - dropPerMin * mins), -(start + dropPerMin)],
        minChoice: -100,
        visualModel: 'number-line',
        visualData: { min: finalElev - 5, max: 0, start: -start, target: finalElev },
        nextStepPrompt: `Multiply (-${dropPerMin})×${mins}, then add to -${start}.`,
        hint: `${finalElev} m.`,
        diagnoseMisconception: () => 'ignored-negative-order-of-ops',
      });
    },
  },
  {
    id: '7.ns.3-temperature-elevation',
    title: 'Distance Between Signed Values',
    shortLabel: 'Signed Distance',
    standardCode: '7.NS.A.3',
    description: 'Find the distance between positive and negative elevations or temperatures.',
    tutorTip: 'Subtracting a negative temperature/elevation adds the two distances from 0!',
    detours: [
      makeDetour(
        '7.ns.3-detour-diff',
        'subtracted-magnitudes-instead-of-adding',
        'Detour: Distance Across Zero Adds Magnitudes',
        'Subtracted magnitudes instead of finding full distance across 0',
        'Count from -8°F up to 0°F, then 0°F up to 12°F.',
        '7.NS.A.3',
        () => ({
          prompt: `Low temperature was -8°F and high was 12°F. How many degrees did it rise?`,
          expression: `12 − (-8) = ?`,
          answer: 20,
          distractors: [4, -4, 12],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: -10, max: 14, start: -8, target: 12 },
          nextStepPrompt: `12 + 8 = ?`,
          hint: `20°F.`,
        })
      ),
    ],
    generateProblem: () => {
      const low = -randInt(4, 15);
      const high = randInt(5, 18);
      const diff = (high - low) * 10;
      return makeProblem({
        standardCode: '7.NS.A.3',
        prompt: `Valley is at ${low * 10} ft and ridge is at +${high * 10} ft. Vertical distance between them?`,
        expression: `${high * 10} − (${low * 10}) = ?`,
        answer: diff,
        distractors: [(high + low) * 10, high * 10, Math.abs(low) * 10],
        minChoice: 10,
        visualModel: 'number-line',
        visualData: { min: low * 10, max: high * 10, start: low * 10, target: high * 10 },
        nextStepPrompt: `Add |${low * 10}| + ${high * 10}.`,
        hint: `${diff} ft.`,
        diagnoseMisconception: () => 'subtracted-magnitudes-instead-of-adding',
      });
    },
  },
];

// =============================================================================
// 7.EE — Expressions & Equations (6 nodes)
// =============================================================================
const eeNodes: CurriculumNode[] = [
  {
    id: '7.ee.1-combine-like-terms',
    title: 'Combine Like Terms',
    shortLabel: 'Like Terms',
    standardCode: '7.EE.A.1',
    description: 'Add, subtract, factor, and expand linear expressions.',
    tutorTip: 'Only combine x-terms with x-terms and constants with constants!',
    detours: [
      makeDetour(
        '7.ee.1-detour-like',
        'combined-x-with-constant',
        'Detour: Keep x-Terms Separate from Constants',
        'Added constants into the x-coefficient',
        'Group x-tiles separately from unit tiles.',
        '7.EE.A.1',
        () => {
          const a = randInt(3, 6);
          const b = randInt(2, 5);
          return {
            prompt: `Simplify ${a}x + 4 + ${b}x − 1 = ?x + 3. Coefficient of x?`,
            expression: `(${a}x + ${b}x) + (4 − 1)`,
            answer: a + b,
            distractors: [a + b + 3, a - b, a * b],
            minChoice: 1,
            visualModel: 'algebra-tiles',
            visualData: { algebraTerms: [{ coeff: a + b, label: 'x' }, { coeff: 3, label: '1' }] },
            nextStepPrompt: `Add ${a} + ${b}.`,
            hint: `${a + b}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(4, 9);
      const b = randInt(2, 5);
      const c1 = randInt(5, 10);
      const c2 = randInt(1, 4);
      const xCoeff = a + b;
      return makeProblem({
        standardCode: '7.EE.A.1',
        prompt: `Simplify (${a}x + ${c1}) + (${b}x − ${c2}). Coefficient of x?`,
        expression: `(${a}x + ${c1}) + (${b}x − ${c2})`,
        answer: xCoeff,
        distractors: [a - b, c1 - c2, xCoeff + c1 - c2],
        minChoice: 1,
        visualModel: 'algebra-tiles',
        visualData: { algebraTerms: [{ coeff: xCoeff, label: 'x' }, { coeff: c1 - c2, label: '1' }] },
        nextStepPrompt: `Combine ${a}x + ${b}x.`,
        hint: `${xCoeff}.`,
        diagnoseMisconception: () => 'combined-x-with-constant',
      });
    },
  },
  {
    id: '7.ee.1-expand-linear',
    title: 'Expand Linear Expressions with Negatives',
    shortLabel: 'Neg Distribute',
    standardCode: '7.EE.A.1',
    description: 'Expand linear expressions using the distributive property with negative factors.',
    tutorTip: 'Negative × Negative = Positive!',
    detours: [
      makeDetour(
        '7.ee.1-detour-neg',
        'forgot-negative-distribution',
        'Detour: Distribute the Negative Sign',
        'Forgot to distribute the negative sign to the second term',
        'Multiply -k by every term inside the parentheses.',
        '7.EE.A.1',
        () => {
          const k = randInt(2, 4);
          const c = randInt(2, 5);
          const ans = -(k * c);
          return {
            prompt: `Expand -${k}(x + ${c}) = -${k}x + ?. Constant term?`,
            expression: `-${k}(x + ${c}) = -${k}x + ?`,
            answer: ans,
            distractors: [k * c, -c, c],
            minChoice: -30,
            visualModel: 'balance-scale',
            visualData: { a: k, b: c, target: Math.abs(ans) },
            nextStepPrompt: `Multiply (-${k}) × (+${c}).`,
            hint: `${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const k = randInt(2, 5);
      const b = randInt(2, 6);
      const ans = k * b;
      return makeProblem({
        standardCode: '7.EE.A.1',
        prompt: `Expand -${k}(x − ${b}) = -${k}x + ?. Positive constant term?`,
        expression: `-${k}(x − ${b}) = -${k}x + ?`,
        answer: ans,
        distractors: [-ans, b, k + b],
        minChoice: -50,
        visualModel: 'balance-scale',
        visualData: { a: k, b, target: ans },
        nextStepPrompt: `Multiply (-${k}) × (-${b}).`,
        hint: `+${ans}.`,
        diagnoseMisconception: () => 'forgot-negative-distribution',
      });
    },
  },
  {
    id: '7.ee.4-two-step-equations',
    title: 'Solve Two-Step Equations (px + q = r)',
    shortLabel: '2-Step Eq',
    standardCode: '7.EE.B.4a',
    description: 'Solve equations of the form px + q = r fluently.',
    tutorTip: 'Undo +/− first, then undo ×/÷!',
    detours: [
      makeDetour(
        '7.ee.4-detour-order',
        'divided-before-undoing-constant',
        'Detour: Undo Addition/Subtraction First',
        'Divided by p before subtracting q',
        'Subtract q from both sides first, then divide by p.',
        '7.EE.B.4a',
        () => {
          const p = randInt(2, 5);
          const x = randInt(3, 7);
          const q = randInt(4, 9);
          const r = p * x + q;
          return {
            prompt: `Solve ${p}x + ${q} = ${r}`,
            expression: `${p}x + ${q} = ${r}`,
            answer: x,
            distractors: [r - q, x + 2, Math.max(1, x - 2)],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a: p, b: q, target: r },
            nextStepPrompt: `Subtract ${q} from ${r}, then divide by ${p}.`,
            hint: `x = ${x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const p = randInt(3, 7);
      const x = randInt(4, 11);
      const q = randInt(5, 15);
      const r = p * x + q;
      return makeProblem({
        standardCode: '7.EE.B.4a',
        prompt: `Solve for x: ${p}x + ${q} = ${r}`,
        expression: `${p}x + ${q} = ${r}`,
        answer: x,
        distractors: [r - q, x + 3, Math.max(1, x - 2)],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a: p, b: q, target: r },
        nextStepPrompt: `Subtract ${q}, then divide by ${p}.`,
        hint: `x = ${x}.`,
        diagnoseMisconception: () => 'divided-before-undoing-constant',
      });
    },
  },
  {
    id: '7.ee.4-distributive-equations',
    title: 'Solve Equations p(x + q) = r',
    shortLabel: 'p(x + q) = r',
    standardCode: '7.EE.B.4a',
    description: 'Solve equations of the form p(x + q) = r fluently.',
    tutorTip: 'Divide both sides by p first (or distribute p inside)!',
    detours: [
      makeDetour(
        '7.ee.4-detour-paren',
        'forgot-to-divide-r-by-p',
        'Detour: Divide Both Sides by p First',
        'Subtracted q directly from r without dividing by p',
        'Divide r by p to get x + q = r/p.',
        '7.EE.B.4a',
        () => {
          const p = randInt(2, 4);
          const q = randInt(3, 6);
          const x = randInt(2, 6);
          const r = p * (x + q);
          return {
            prompt: `Solve ${p}(x + ${q}) = ${r}`,
            expression: `${p}(x + ${q}) = ${r}`,
            answer: x,
            distractors: [r - q, x + q, x + 2],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a: p, b: q, target: r },
            nextStepPrompt: `Divide ${r} by ${p} first.`,
            hint: `x = ${x}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const p = randInt(3, 6);
      const q = randInt(2, 8);
      const x = randInt(3, 9);
      const r = p * (x + q);
      return makeProblem({
        standardCode: '7.EE.B.4a',
        prompt: `Solve for x: ${p}(x + ${q}) = ${r}`,
        expression: `${p}(x + ${q}) = ${r}`,
        answer: x,
        distractors: [x + q, r - q, x + 2],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a: p, b: q, target: r },
        nextStepPrompt: `Divide ${r} ÷ ${p} = ${r / p}, then subtract ${q}.`,
        hint: `x = ${x}.`,
        diagnoseMisconception: () => 'forgot-to-divide-r-by-p',
      });
    },
  },
  {
    id: '7.ee.4-two-step-inequalities',
    title: 'Solve Two-Step Inequalities',
    shortLabel: '2-Step Ineq',
    standardCode: '7.EE.B.4b',
    description: 'Solve word problems leading to two-step inequalities.',
    tutorTip: 'When staying within a budget (≤), round DOWN to whole items.',
    detours: [
      makeDetour(
        '7.ee.4-detour-ineq',
        'rounded-up-instead-of-down-budget',
        'Detour: Stay Within Budget (≤)',
        'Rounded up and exceeded the budget',
        'Divide remaining budget by unit cost and take the whole-number floor.',
        '7.EE.B.4b',
        () => ({
          prompt: `Entry is \$10 plus \$5 per ride. With \$38, max whole rides?`,
          expression: `5r + 10 ≤ 38`,
          answer: 5,
          distractors: [6, 7, 4],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 0, max: 8, start: 5 },
          nextStepPrompt: `5r ≤ 28 → r ≤ 5.6.`,
          hint: `At most 5 whole rides.`,
        })
      ),
    ],
    generateProblem: () => {
      const fee = randInt(6, 12);
      const rate = randInt(4, 7);
      const ans = randInt(4, 8);
      const rem = randInt(1, rate - 1);
      const budget = fee + rate * ans + rem;
      return makeProblem({
        standardCode: '7.EE.B.4b',
        prompt: `You have \$${budget}. Shipping is \$${fee} and shirts are \$${rate} each (${rate}s + ${fee} ≤ ${budget}). Max whole shirts?`,
        expression: `${rate}s + ${fee} ≤ ${budget}`,
        answer: ans,
        distractors: [ans + 1, Math.floor(budget / rate), ans - 1],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: 0, max: ans + 3, start: ans },
        nextStepPrompt: `Subtract \$${fee}, divide by \$${rate}, and round down.`,
        hint: `${ans} shirts.`,
        diagnoseMisconception: () => 'rounded-up-instead-of-down-budget',
      });
    },
  },
  {
    id: '7.ee.2-percent-expressions',
    title: 'Rewriting Expressions in Context',
    shortLabel: 'Percent Expr',
    standardCode: '7.EE.A.2',
    description: 'Understand how rewriting p + 0.08p = 1.08p models percent change.',
    tutorTip: 'Original 100% + tax% = total% of the base price.',
    detours: [
      makeDetour(
        '7.ee.2-detour-pct',
        'forgot-100-percent-base',
        'Detour: p + 0.08p = 1.08p',
        'Reported only the tax instead of original + tax',
        'Add the tax amount onto the original price.',
        '7.EE.A.2',
        () => ({
          prompt: `A price p increases by 8%: p + 0.08p = 1.08p. When p = \$100, what is total cost?`,
          expression: `1.08(100) = ?`,
          answer: 108,
          distractors: [8, 92, 180],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Base', parts: 1, partValue: '100' }, tapeB: { label: 'Tax', parts: 1, partValue: '8' } },
          nextStepPrompt: `100 + 8 = ?`,
          hint: `\$108.`,
        })
      ),
    ],
    generateProblem: () => {
      const base = pickRandom([50, 100, 200]);
      const taxPct = pickRandom([6, 8, 10]);
      const tax = (base * taxPct) / 100;
      const total = base + tax;
      return makeProblem({
        standardCode: '7.EE.A.2',
        prompt: `With ${taxPct}% tax, total cost is p + 0.${taxPct < 10 ? '0' + taxPct : taxPct}p. Total cost when p = \$${base}?`,
        expression: `${base} + ${taxPct}% of ${base} = ?`,
        answer: total,
        distractors: [tax, base - tax, total + 10],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Price', parts: 1, partValue: String(base) }, tapeB: { label: 'Tax', parts: 1, partValue: String(tax) } },
        nextStepPrompt: `Add ${base} + ${tax}.`,
        hint: `\$${total}.`,
        diagnoseMisconception: () => 'forgot-100-percent-base',
      });
    },
  },
];

// =============================================================================
// 7.G — Geometry (6 nodes)
// =============================================================================
const gNodes: CurriculumNode[] = [
  {
    id: '7.g.1-scale-drawings',
    title: 'Scale Drawings & Scale Factor',
    shortLabel: 'Scale Drawings',
    standardCode: '7.G.A.1',
    description: 'Solve problems involving scale drawings of geometric figures.',
    tutorTip: 'Multiply drawing lengths by the scale factor (and area by k²!).',
    detours: [
      makeDetour(
        '7.g.1-detour-area',
        'forgot-to-square-scale-factor-for-area',
        'Detour: Area Scales by k²',
        'Multiplied area by k instead of k²',
        'Scale BOTH length and width by k before multiplying.',
        '7.G.A.1',
        () => ({
          prompt: `A 2×3 cm rectangle is scaled by factor 3 (to 6×9 cm). New area?`,
          expression: `(2×3) × (3×3) = 6 × 9 = ?`,
          answer: 54,
          distractors: [18, 6, 30],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 6, cols: 9 },
          nextStepPrompt: `Multiply 6 × 9.`,
          hint: `54 sq cm.`,
        })
      ),
    ],
    generateProblem: () => {
      const scale = randInt(3, 6);
      const mapLen = randInt(4, 9);
      const actual = mapLen * scale;
      return makeProblem({
        standardCode: '7.G.A.1',
        prompt: `On a blueprint, 1 cm = ${scale} m. A hallway is ${mapLen} cm on the drawing. Actual length?`,
        expression: `${mapLen} × ${scale} = ? m`,
        answer: actual,
        distractors: [mapLen + scale, actual + scale, Math.max(1, actual - scale)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${mapLen} cm`, parts: mapLen, partValue: `${scale} m` } },
        nextStepPrompt: `Multiply ${mapLen} × ${scale}.`,
        hint: `${actual} m.`,
        diagnoseMisconception: () => 'forgot-to-square-scale-factor-for-area',
      });
    },
  },
  {
    id: '7.g.2-triangle-conditions',
    title: 'Triangle Inequality & Angle Sums',
    shortLabel: 'Triangle Rules',
    standardCode: '7.G.A.2',
    description: 'Determine when side lengths or angle measures form a triangle.',
    tutorTip: 'Three angles of any triangle sum to 180°.',
    detours: [
      makeDetour(
        '7.g.2-detour-ineq',
        'ignored-triangle-inequality',
        'Detour: Two Sides Must Exceed 3rd Side',
        'Thought two sides could equal the 3rd side',
        'The third side must be strictly less than a + b.',
        '7.G.A.2',
        () => ({
          prompt: `Two sides of a triangle are 4 cm and 7 cm. Greatest whole-number length for the 3rd side?`,
          expression: `c < 4 + 7 = 11`,
          answer: 10,
          distractors: [11, 12, 3],
          minChoice: 1,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['triangle'] },
          nextStepPrompt: `Must be strictly less than 11.`,
          hint: `10 cm.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = randInt(40, 70);
      const b = randInt(40, 75);
      const c = 180 - (a + b);
      return makeProblem({
        standardCode: '7.G.A.2',
        prompt: `A triangle has angles ${a}° and ${b}°. What must the third angle measure?`,
        expression: `180° − (${a}° + ${b}°) = ?`,
        answer: c,
        distractors: [90 - a > 0 ? 90 - a : c + 15, 360 - (a + b), c + 10],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['triangle'] },
        nextStepPrompt: `Subtract ${a + b}° from 180°.`,
        hint: `${c}°.`,
        diagnoseMisconception: () => 'ignored-triangle-inequality',
      });
    },
  },
  {
    id: '7.g.3-cross-sections',
    title: '2D Cross-Sections of 3D Solids',
    shortLabel: 'Cross-Sections',
    standardCode: '7.G.A.3',
    description: 'Describe the 2D figures resulting from slicing 3D figures.',
    tutorTip: 'Slicing parallel to the base gives a polygon matching the base!',
    detours: [
      makeDetour(
        '7.g.3-detour-slice',
        'confused-prism-cross-section',
        'Detour: Slice Parallel to Base Matches Base',
        'Misidentified the polygon produced by a parallel slice',
        'Match the cross-section side count to the base polygon.',
        '7.G.A.3',
        () => ({
          prompt: `A pentagonal prism is sliced parallel to its base. Sides in cross-section?`,
          expression: `sides(pentagon) = ?`,
          answer: 5,
          distractors: [4, 3, 6],
          minChoice: 3,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['pentagon'] },
          nextStepPrompt: `Pentagon = 5 sides.`,
          hint: `5 sides.`,
        })
      ),
    ],
    generateProblem: () => {
      const solids = [
        { name: 'triangular prism', sides: 3 },
        { name: 'rectangular prism', sides: 4 },
        { name: 'hexagonal pyramid', sides: 6 },
      ];
      const s = pickRandom(solids);
      return makeProblem({
        standardCode: '7.G.A.3',
        prompt: `A ${s.name} is sliced parallel to its base. How many sides does the 2D cross-section have?`,
        expression: `cross-section(${s.name}) = ? sides`,
        answer: s.sides,
        distractors: [3, 4, 5, 6].filter((v) => v !== s.sides).slice(0, 3),
        minChoice: 3,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: [s.name] },
        nextStepPrompt: `Parallel slice matches the base shape.`,
        hint: `${s.sides} sides.`,
        diagnoseMisconception: () => 'confused-prism-cross-section',
      });
    },
  },
  {
    id: '7.g.4-circles',
    title: 'Circumference & Area of Circles',
    shortLabel: 'Circles C & A',
    standardCode: '7.G.B.4',
    description: 'Know and use C = πd and A = πr².',
    tutorTip: 'Area uses r² (r × r), while Circumference uses 2r (= d)!',
    detours: [
      makeDetour(
        '7.g.4-detour-rad-diam',
        'confused-radius-and-diameter',
        'Detour: Area Uses r², Circumference Uses 2r',
        'Confused 2r with r² when working with circles',
        'Square the radius (r × r) for area.',
        '7.G.B.4',
        () => {
          const r = randInt(3, 7);
          return {
            prompt: `A circle has radius ${r} cm. In A = ?π sq cm, what number multiplies π?`,
            expression: `A = π(${r})² = ?π`,
            answer: r * r,
            distractors: [2 * r, r, 4 * r],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: r, cols: r },
            nextStepPrompt: `Compute ${r} × ${r}.`,
            hint: `${r * r}π.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const r = randInt(3, 8);
      const askArea = randInt(0, 1) === 0;
      if (askArea) {
        return makeProblem({
          standardCode: '7.G.B.4',
          prompt: `A circle has radius r = ${r} m. In A = ?π sq m, what number multiplies π?`,
          expression: `A = π·${r}² = ?π`,
          answer: r * r,
          distractors: [2 * r, r, r * r + r],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: r, cols: r },
          nextStepPrompt: `Square the radius: ${r} × ${r}.`,
          hint: `${r * r}π.`,
          diagnoseMisconception: () => 'confused-radius-and-diameter',
        });
      }
      return makeProblem({
        standardCode: '7.G.B.4',
        prompt: `A circle has radius r = ${r} cm. In C = ?π cm, what number multiplies π?`,
        expression: `C = 2π(${r}) = ?π`,
        answer: 2 * r,
        distractors: [r * r, r, 2 * r + 2],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Diameter', parts: 2, partValue: String(r) } },
        nextStepPrompt: `Double the radius: 2 × ${r}.`,
        hint: `${2 * r}π.`,
        diagnoseMisconception: () => 'confused-radius-and-diameter',
      });
    },
  },
  {
    id: '7.g.5-angle-equations',
    title: 'Supplementary, Complementary & Vertical Angles',
    shortLabel: 'Angle Equations',
    standardCode: '7.G.B.5',
    description: 'Use supplementary (180°) and complementary (90°) angles to solve equations.',
    tutorTip: 'Supplementary angles sum to 180°; complementary angles sum to 90°.',
    detours: [
      makeDetour(
        '7.g.5-detour-supp',
        'confused-complementary-supplementary',
        'Detour: Supplementary = 180°',
        'Used 90° instead of 180° for supplementary angles',
        'Subtract the known angle from 180°.',
        '7.G.B.5',
        () => {
          const a = randInt(40, 110);
          const b = 180 - a;
          return {
            prompt: `Two angles are SUPPLEMENTARY (sum to 180°). One is ${a}°. Find the other.`,
            expression: `180° − ${a}° = ?`,
            answer: b,
            distractors: [Math.abs(90 - a), a, 360 - a],
            minChoice: 1,
            visualModel: 'number-bond',
            visualData: { whole: 180, partA: a, partB: b },
            nextStepPrompt: `Subtract ${a}° from 180°.`,
            hint: `${b}°.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const x = randInt(15, 35);
      const extra = randInt(10, 30);
      const a = 2 * x + extra;
      const ans = 180 - a;
      return makeProblem({
        standardCode: '7.G.B.5',
        prompt: `Two supplementary angles measure ${a}° and ?°. Find the unknown angle.`,
        expression: `${a}° + ? = 180°`,
        answer: ans,
        distractors: [Math.abs(90 - a), ans + 20, a],
        minChoice: 1,
        visualModel: 'number-bond',
        visualData: { whole: 180, partA: a, partB: ans },
        nextStepPrompt: `Subtract ${a}° from 180°.`,
        hint: `${ans}°.`,
        diagnoseMisconception: () => 'confused-complementary-supplementary',
      });
    },
  },
  {
    id: '7.g.6-prism-volume-sa',
    title: 'Volume & Surface Area of Prisms',
    shortLabel: 'Prism Volume',
    standardCode: '7.G.B.6',
    description: 'Solve real-world problems involving area, volume, and surface area of prisms.',
    tutorTip: 'For a triangular prism, first find triangle base area (½bh), then multiply by prism length!',
    detours: [
      makeDetour(
        '7.g.6-detour-tri-prism',
        'forgot-half-in-triangular-prism',
        'Detour: Triangular Prism Base = ½bh',
        'Forgot the 1/2 in the triangle base area of a triangular prism',
        'Compute Base Area = ½ × b × h, then multiply by length.',
        '7.G.B.6',
        () => ({
          prompt: `A triangular prism has triangle base area 6 sq units and length 5 units. Volume?`,
          expression: `6 × 5 = ?`,
          answer: 30,
          distractors: [60, 11, 36],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Volume', parts: 5, partValue: '6' } },
          nextStepPrompt: `Multiply Base Area (6) × Length (5).`,
          hint: `30 cu units.`,
        })
      ),
    ],
    generateProblem: () => {
      const b = randInt(4, 8);
      const triH = randInt(2, 4) * 2;
      const baseArea = (b * triH) / 2;
      const len = randInt(4, 8);
      const vol = baseArea * len;
      return makeProblem({
        standardCode: '7.G.B.6',
        prompt: `A tent shaped like a triangular prism has triangle base (b = ${b} ft, h = ${triH} ft) and length ${len} ft. Volume?`,
        expression: `(1/2 × ${b} × ${triH}) × ${len} = ?`,
        answer: vol,
        distractors: [b * triH * len, baseArea + len, vol + baseArea],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Volume', parts: len, partValue: String(baseArea) } },
        nextStepPrompt: `Base area = ${baseArea}, then × ${len}.`,
        hint: `${vol} cu ft.`,
        diagnoseMisconception: () => 'forgot-half-in-triangular-prism',
      });
    },
  },
];

// =============================================================================
// 7.SP — Statistics & Probability (6 nodes)
// =============================================================================
const spNodes: CurriculumNode[] = [
  {
    id: '7.sp.1-random-sampling',
    title: 'Representative Random Sampling',
    shortLabel: 'Random Sample',
    standardCode: '7.SP.A.1',
    description: 'Use random samples to draw valid inferences about a population.',
    tutorTip: 'Scale the sample count up by (Population ÷ Sample Size).',
    detours: [
      makeDetour(
        '7.sp.1-detour-prop',
        'forgot-to-scale-sample-to-population',
        'Detour: Scale Sample Ratio to Population',
        'Reported raw sample count instead of scaling to the full population',
        'Multiply the sample hit count by Population ÷ Sample Size.',
        '7.SP.A.1',
        () => ({
          prompt: `In a random sample of 20 students, 6 walk to school. Out of 200 students, how many are predicted to walk?`,
          expression: `(6/20) × 200 = ?`,
          answer: 60,
          distractors: [6, 12, 80],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '200 total', parts: 10, partValue: '6' } },
          nextStepPrompt: `200 is 10 × 20, so multiply 6 × 10.`,
          hint: `60 students.`,
        })
      ),
    ],
    generateProblem: () => {
      const sample = pickRandom([25, 50]);
      const mult = sample === 25 ? 8 : 6;
      const pop = sample * mult;
      const hits = randInt(6, 15);
      const pred = hits * mult;
      return makeProblem({
        standardCode: '7.SP.A.1',
        prompt: `In a random sample of ${sample} out of ${pop} voters, ${hits} support a park. Estimate total supporters out of ${pop}.`,
        expression: `(${hits}/${sample}) × ${pop} = ?`,
        answer: pred,
        distractors: [hits, pred + hits, Math.max(1, pred - hits)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${pop} voters`, parts: mult, partValue: String(hits) } },
        nextStepPrompt: `${pop} ÷ ${sample} = ${mult}. Multiply ${hits} × ${mult}.`,
        hint: `${pred}.`,
        diagnoseMisconception: () => 'forgot-to-scale-sample-to-population',
      });
    },
  },
  {
    id: '7.sp.2-population-inference',
    title: 'Multiple Samples & Variation',
    shortLabel: 'Multi-Sample',
    standardCode: '7.SP.A.2',
    description: 'Use data from multiple random samples to gauge variation in estimates.',
    tutorTip: 'Average the estimates from multiple random samples to reduce sampling error.',
    detours: [
      makeDetour(
        '7.sp.2-detour-avg',
        'picked-extreme-sample-instead-of-mean',
        'Detour: Average Multiple Sample Estimates',
        'Picked an extreme sample or summed without dividing',
        'Sum the 3 sample estimates and divide by 3.',
        '7.SP.A.2',
        () => ({
          prompt: `Three random samples estimate 110, 120, and 130 fish. Mean estimate?`,
          expression: `(110 + 120 + 130) ÷ 3 = ?`,
          answer: 120,
          distractors: [110, 130, 360],
          minChoice: 10,
          visualModel: 'number-line',
          visualData: { min: 100, max: 140, start: 120 },
          nextStepPrompt: `Divide 360 ÷ 3.`,
          hint: `120 fish.`,
        })
      ),
    ],
    generateProblem: () => {
      const center = randInt(40, 80);
      const samples = [center - 4, center, center + 4];
      return makeProblem({
        standardCode: '7.SP.A.2',
        prompt: `Three random samples yield means of ${samples.join(', ')}. Combined mean?`,
        expression: `(${samples.join('+')}) ÷ 3 = ?`,
        answer: center,
        distractors: [center * 3, center + 4, center - 4],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: center - 8, max: center + 8, start: center },
        nextStepPrompt: `Add the 3 means and divide by 3.`,
        hint: `${center}.`,
        diagnoseMisconception: () => 'picked-extreme-sample-instead-of-mean',
      });
    },
  },
  {
    id: '7.sp.3-compare-populations',
    title: 'Compare Two Populations via MAD',
    shortLabel: 'Compare MAD',
    standardCode: '7.SP.B.3',
    description: 'Measure difference in centers as a multiple of Mean Absolute Deviation (MAD).',
    tutorTip: 'Divide (Mean B − Mean A) by MAD.',
    detours: [
      makeDetour(
        '7.sp.3-detour-mad',
        'forgot-to-divide-difference-by-mad',
        'Detour: Difference in Means ÷ MAD',
        'Reported raw difference in means without dividing by MAD',
        'Divide the gap between means by the MAD.',
        '7.SP.B.3',
        () => ({
          prompt: `Team A mean = 72, Team B mean = 80, MAD = 4. How many MADs apart are their means?`,
          expression: `(80 − 72) ÷ 4 = ?`,
          answer: 2,
          distractors: [8, 4, 12],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 68, max: 84, start: 72, target: 80 },
          nextStepPrompt: `8 ÷ 4 = ?`,
          hint: `2 MADs.`,
        })
      ),
    ],
    generateProblem: () => {
      const mad = randInt(3, 6);
      const mult = randInt(2, 4);
      const meanA = randInt(50, 65);
      const meanB = meanA + mad * mult;
      return makeProblem({
        standardCode: '7.SP.B.3',
        prompt: `Class A mean = ${meanA}, Class B mean = ${meanB}, both MAD = ${mad}. Difference in means is how many MADs?`,
        expression: `(${meanB} − ${meanA}) ÷ ${mad} = ?`,
        answer: mult,
        distractors: [meanB - meanA, mad, mult + 1],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: meanA - mad, max: meanB + mad, start: meanA, target: meanB },
        nextStepPrompt: `Compute (${meanB} − ${meanA}) ÷ ${mad}.`,
        hint: `${mult} MADs.`,
        diagnoseMisconception: () => 'forgot-to-divide-difference-by-mad',
      });
    },
  },
  {
    id: '7.sp.5-probability-scale',
    title: 'Probability Scale (0% to 100%)',
    shortLabel: 'Probability %',
    standardCode: '7.SP.C.5',
    description: 'Understand probability as a number between 0 and 1 (0% to 100%).',
    tutorTip: 'An event and its complement ("NOT event") always sum to 100%.',
    detours: [
      makeDetour(
        '7.sp.5-detour-comp',
        'forgot-complement-equals-100',
        'Detour: P(Event) + P(Not Event) = 100%',
        'Used wrong complement percentage',
        'Subtract P(Event) from 100%.',
        '7.SP.C.5',
        () => ({
          prompt: `If the probability of rain is 35%, what is the probability of NO rain (in %)?`,
          expression: `100% − 35% = ?%`,
          answer: 65,
          distractors: [35, 50, 100],
          minChoice: 0,
          visualModel: 'fraction-bar',
          visualData: { numerator: 65, denominator: 100, shape: 'rectangle' },
          nextStepPrompt: `Subtract 35 from 100.`,
          hint: `65%.`,
        })
      ),
    ],
    generateProblem: () => {
      const p = randInt(2, 8) * 10;
      const comp = 100 - p;
      return makeProblem({
        standardCode: '7.SP.C.5',
        prompt: `A spinner has a ${p}% chance of landing on blue. Percent chance it does NOT land on blue?`,
        expression: `100% − ${p}% = ?%`,
        answer: comp,
        distractors: [p, 50, Math.max(10, comp - 10)],
        minChoice: 0,
        visualModel: 'fraction-bar',
        visualData: { numerator: comp / 10, denominator: 10, shape: 'rectangle' },
        nextStepPrompt: `Subtract ${p} from 100.`,
        hint: `${comp}%.`,
        diagnoseMisconception: () => 'forgot-complement-equals-100',
      });
    },
  },
  {
    id: '7.sp.6-observed-probability',
    title: 'Experimental vs. Theoretical Probability',
    shortLabel: 'Expected Count',
    standardCode: '7.SP.C.6',
    description: 'Predict approximate relative frequency from probability.',
    tutorTip: 'Expected count = Probability × Total Trials.',
    detours: [
      makeDetour(
        '7.sp.6-detour-pred',
        'reported-probability-instead-of-expected-count',
        'Detour: Expected Count = P × Trials',
        'Reported denominator or guessed instead of multiplying P × trials',
        'Multiply (1/6) × 60 to predict expected rolls.',
        '7.SP.C.6',
        () => ({
          prompt: `A fair 6-sided die is rolled 60 times. Expected number of 4s?`,
          expression: `(1/6) × 60 = ?`,
          answer: 10,
          distractors: [6, 15, 20],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: '60 rolls', parts: 6, partValue: '10' } },
          nextStepPrompt: `Divide 60 ÷ 6.`,
          hint: `10 times.`,
        })
      ),
    ],
    generateProblem: () => {
      const den = pickRandom([4, 5, 6]);
      const expected = randInt(5, 12);
      const trials = den * expected;
      return makeProblem({
        standardCode: '7.SP.C.6',
        prompt: `A spinner has ${den} equal sections. Spun ${trials} times, about how many times will it land on section 1?`,
        expression: `(1/${den}) × ${trials} = ?`,
        answer: expected,
        distractors: [den, trials - expected, expected + 4],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${trials} spins`, parts: den, partValue: '?' } },
        nextStepPrompt: `Divide ${trials} by ${den}.`,
        hint: `${expected} times.`,
        diagnoseMisconception: () => 'reported-probability-instead-of-expected-count',
      });
    },
  },
  {
    id: '7.sp.8-compound-events',
    title: 'Compound Events & Sample Spaces',
    shortLabel: 'Sample Spaces',
    standardCode: '7.SP.C.8',
    description: 'Find sample space sizes of compound events using lists, tables, and arrays.',
    tutorTip: 'Multiply the number of outcomes for Event A by Event B!',
    detours: [
      makeDetour(
        '7.sp.8-detour-space',
        'added-outcomes-instead-of-multiplying',
        'Detour: Multiply Choices for Compound Events',
        'Added outcomes instead of multiplying for compound sample spaces',
        'Use an array grid of (Event A) × (Event B) outcomes.',
        '7.SP.C.8',
        () => ({
          prompt: `Flip a coin (2 outcomes) and roll a 6-sided die (6 outcomes). Total outcomes?`,
          expression: `2 × 6 = ?`,
          answer: 12,
          distractors: [8, 6, 10],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 2, cols: 6 },
          nextStepPrompt: `Multiply 2 × 6.`,
          hint: `12 outcomes.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = randInt(3, 5);
      const b = randInt(4, 6);
      const total = a * b;
      return makeProblem({
        standardCode: '7.SP.C.8',
        prompt: `Spinner A has ${a} sections and Spinner B has ${b} sections. Total compound outcomes?`,
        expression: `${a} × ${b} = ?`,
        answer: total,
        distractors: [a + b, total - a, total + b],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: a, cols: b },
        nextStepPrompt: `Multiply ${a} × ${b}.`,
        hint: `${total} outcomes.`,
        diagnoseMisconception: () => 'added-outcomes-instead-of-multiplying',
      });
    },
  },
];

export const grade7Curriculum: GradeCurriculum = {
  grade: '7',
  label: 'Grade 7',
  shortLabel: 'G7',
  isActive: true,
  statusNote: 'Full MDE Grade 7 curriculum: 5 domains, 30 progressive lessons with detours.',
  domains: [
    {
      id: '7.RP',
      code: '7.RP',
      name: 'Ratios & Proportional Relationships',
      description: 'Unit rates with fractions, constant of proportionality, y = kx, markups, discounts, and percent error.',
      nodes: rpNodes,
    },
    {
      id: '7.NS',
      code: '7.NS',
      name: 'The Number System',
      description: 'Adding, subtracting, multiplying, and dividing signed integers and rational numbers.',
      nodes: nsNodes,
    },
    {
      id: '7.EE',
      code: '7.EE',
      name: 'Expressions & Equations',
      description: 'Combining like terms, expanding linear expressions, two-step equations and inequalities.',
      nodes: eeNodes,
    },
    {
      id: '7.G',
      code: '7.G',
      name: 'Geometry',
      description: 'Scale drawings, triangle conditions, 3D cross-sections, circles, angle equations, and prism volume.',
      nodes: gNodes,
    },
    {
      id: '7.SP',
      code: '7.SP',
      name: 'Statistics & Probability',
      description: 'Random sampling, comparing populations via MAD, probability models, and compound sample spaces.',
      nodes: spNodes,
    },
  ],
};
