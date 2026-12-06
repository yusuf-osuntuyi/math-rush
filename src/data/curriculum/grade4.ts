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
        label: 'Split Parts',
        explanation: spec.splitExp ?? 'Decompose into place-value or fractional parts.',
        transformedExpression: spec.splitExpr ?? spec.expression,
      },
      MAKE_10: {
        label: 'Benchmark 10 / 100',
        explanation: spec.make10Exp ?? 'Use benchmark tens, hundreds, or 1/2.',
        transformedExpression: spec.make10Expr ?? spec.expression,
      },
      FRIENDLY_CHUNKS: {
        label: 'Friendly Chunks',
        explanation: spec.chunksExp ?? 'Use known facts and inverse relationships.',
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
// 4.OA — Operations & Algebraic Thinking (6 nodes)
// =============================================================================
const oaNodes: CurriculumNode[] = [
  {
    id: '4.oa.1-mult-comparison',
    title: 'Multiplicative Comparison',
    shortLabel: 'Times As Many',
    standardCode: '4.OA.A.1',
    description: 'Interpret multiplication equations as comparisons ("times as many as").',
    tutorTip: '"Times as many" means equal copies (multiplication), not adding more.',
    detours: [
      makeDetour(
        '4.oa.1-detour-add',
        'additive-comparison-error',
        'Detour: Times As Many = Multiply',
        'Added or subtracted instead of multiplying/dividing for "times as many"',
        'Compare two tape bars to see how many copies fit.',
        '4.OA.A.1',
        () => {
          const base = randInt(4, 8);
          const mult = randInt(3, 6);
          const ans = base * mult;
          return {
            prompt: `A red ribbon is ${base} cm. A blue ribbon is ${mult} times as long. How long is the blue ribbon?`,
            expression: `${mult} × ${base} = ?`,
            answer: ans,
            distractors: [base + mult, ans - base, ans + base],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Blue', parts: mult, partValue: String(base) }, tapeB: { label: 'Red', parts: 1, partValue: String(base) } },
            nextStepPrompt: `Multiply ${mult} copies of ${base}.`,
            hint: `${mult} × ${base} = ${ans} cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const base = randInt(4, 9);
      const mult = randInt(3, 8);
      const ans = base * mult;
      return makeProblem({
        standardCode: '4.OA.A.1',
        prompt: `${ans} is how many times as many as ${base}?`,
        expression: `? × ${base} = ${ans}`,
        answer: mult,
        distractors: [ans - base, mult + 1, Math.max(1, mult - 1)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: String(ans), parts: mult, partValue: String(base) } },
        nextStepPrompt: `Divide ${ans} by ${base}.`,
        hint: `${mult} × ${base} = ${ans}.`,
        diagnoseMisconception: () => 'additive-comparison-error',
      });
    },
  },
  {
    id: '4.oa.2-mult-comp-word',
    title: 'Comparison Word Problems',
    shortLabel: 'Compare Stories',
    standardCode: '4.OA.A.2',
    description: 'Multiply or divide to solve word problems involving multiplicative comparison.',
    tutorTip: 'When the larger amount is given, divide by the multiplier to find the base amount.',
    detours: [
      makeDetour(
        '4.oa.2-detour-div',
        'multiplied-instead-of-divided',
        'Detour: Find the Smaller Base Bar',
        'Multiplied instead of dividing when finding the smaller quantity',
        'Draw a tape diagram with the larger bar split into equal parts.',
        '4.OA.A.2',
        () => {
          const small = randInt(4, 9);
          const mult = randInt(3, 6);
          const big = small * mult;
          return {
            prompt: `A jacket costs \$${big}, which is ${mult} times as much as a hat. How much does the hat cost?`,
            expression: `${big} ÷ ${mult} = ?`,
            answer: small,
            distractors: [big - mult, big * mult, small + 2],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `Jacket \$${big}`, parts: mult, partValue: '?' } },
            nextStepPrompt: `Divide ${big} by ${mult}.`,
            hint: `${big} ÷ ${mult} = \$${small}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const small = randInt(5, 12);
      const mult = randInt(3, 7);
      const big = small * mult;
      return makeProblem({
        standardCode: '4.OA.A.2',
        prompt: `Maya read ${big} pages, which is ${mult} times as many pages as Leo read. How many pages did Leo read?`,
        expression: `${big} ÷ ${mult} = ?`,
        answer: small,
        distractors: [big - mult, small + 2, Math.max(1, small - 2)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `Maya ${big}`, parts: mult, partValue: '?' } },
        nextStepPrompt: `Split ${big} into ${mult} equal parts.`,
        hint: `${big} ÷ ${mult} = ${small} pages.`,
        diagnoseMisconception: () => 'multiplied-instead-of-divided',
      });
    },
  },
  {
    id: '4.oa.3-multistep-remainders',
    title: 'Multi-Step & Remainders',
    shortLabel: 'Remainders',
    standardCode: '4.OA.A.3',
    description: 'Solve multi-step word problems and interpret remainders in context.',
    tutorTip: 'Decide if the remainder means: ignore it (full boxes) or round up (everyone needs a seat).',
    detours: [
      makeDetour(
        '4.oa.3-detour-rem',
        'ignored-remainder',
        'Detour: Round Up for Seats',
        'Ignored the remainder when every person needed a van',
        'Check whether leftover items require an extra group.',
        '4.OA.A.3',
        () => {
          const cap = 6;
          const full = randInt(4, 6);
          const rem = randInt(1, 5);
          const kids = full * cap + rem;
          return {
            prompt: `${kids} students ride vans that hold ${cap} students each. How many vans are needed so EVERYONE has a seat?`,
            expression: `${kids} ÷ ${cap} = ${full} R ${rem}`,
            answer: full + 1,
            distractors: [full, rem, full + 2],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `${kids} kids`, parts: full, partValue: String(cap) } },
            nextStepPrompt: `Add 1 more van for the ${rem} remaining students.`,
            hint: `${full} full vans + 1 van for the ${rem} extra students = ${full + 1} vans.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const cap = pickRandom([4, 6, 8]);
      const full = randInt(4, 8);
      const rem = randInt(1, cap - 1);
      const total = full * cap + rem;
      return makeProblem({
        standardCode: '4.OA.A.3',
        prompt: `${total} muffins are packed into boxes of ${cap}. How many FULL boxes can be filled?`,
        expression: `${total} ÷ ${cap} = ?`,
        answer: full,
        distractors: [full + 1, rem, Math.max(1, full - 1)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${total} muffins`, parts: full, partValue: String(cap) } },
        nextStepPrompt: `Count only full boxes of ${cap}.`,
        hint: `${total} = ${full} × ${cap} + ${rem}, so ${full} full boxes.`,
        diagnoseMisconception: () => 'ignored-remainder',
      });
    },
  },
  {
    id: '4.oa.4-factors-multiples',
    title: 'Factor Pairs & Multiples',
    shortLabel: 'Factor Pairs',
    standardCode: '4.OA.B.4',
    description: 'Find all factor pairs for whole numbers 1–100 and recognize multiples.',
    tutorTip: 'Factors multiply together to make the target number.',
    detours: [
      makeDetour(
        '4.oa.4-detour-factor',
        'confused-factor-multiple',
        'Detour: Factors Divide Evenly',
        'Confused factors with multiples or subtracted',
        'Use an array to pair two factors that multiply to N.',
        '4.OA.B.4',
        () => {
          const f1 = randInt(3, 6);
          const f2 = randInt(4, 8);
          const n = f1 * f2;
          return {
            prompt: `${f1} is a factor of ${n}. What is its partner factor?`,
            expression: `${f1} × ? = ${n}`,
            answer: f2,
            distractors: [n - f1, n * f1, f2 + 1],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: f1, cols: f2 },
            nextStepPrompt: `Divide ${n} ÷ ${f1}.`,
            hint: `${f1} × ${f2} = ${n}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const f1 = randInt(3, 8);
      const f2 = randInt(4, 9);
      const n = f1 * f2;
      return makeProblem({
        standardCode: '4.OA.B.4',
        prompt: `Find the missing factor in the factor pair for ${n}: (${f1}, ?)`,
        expression: `${f1} × ? = ${n}`,
        answer: f2,
        distractors: [n - f1, f2 + 1, Math.max(1, f2 - 1)],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: f1, cols: f2 },
        nextStepPrompt: `What times ${f1} equals ${n}?`,
        hint: `${n} ÷ ${f1} = ${f2}.`,
        diagnoseMisconception: () => 'confused-factor-multiple',
      });
    },
  },
  {
    id: '4.oa.4-prime-composite',
    title: 'Prime vs. Composite Numbers',
    shortLabel: 'Prime & Comp',
    standardCode: '4.OA.B.4',
    description: 'Determine whether a given whole number in 1–100 is prime or composite.',
    tutorTip: 'Not all odd numbers are prime! Always check divisibility by 3, 5, and 7.',
    detours: [
      makeDetour(
        '4.oa.4-detour-prime',
        'assumed-odd-means-prime',
        'Detour: Odd Numbers Can Be Composite',
        'Assumed an odd composite number was prime',
        'Build an array for 15 = 3 × 5 to see odd composites.',
        '4.OA.B.4',
        () => ({
          prompt: `15 is odd, but it is COMPOSITE because 15 = 3 × ?`,
          expression: `15 = 3 × ?`,
          answer: 5,
          distractors: [3, 1, 7],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 3, cols: 5 },
          nextStepPrompt: `Divide 15 by 3.`,
          hint: `3 × 5 = 15, so 15 is composite.`,
        })
      ),
    ],
    generateProblem: () => {
      const primes = [11, 13, 17, 19, 23, 29];
      const comps = [
        { n: 12, r: 3, c: 4 },
        { n: 15, r: 3, c: 5 },
        { n: 21, r: 3, c: 7 },
        { n: 25, r: 5, c: 5 },
      ];
      const p = pickRandom(primes);
      const c = pickRandom(comps);
      return makeProblem({
        standardCode: '4.OA.B.4',
        prompt: `Which number is PRIME (only factors 1 and itself): ${p} or ${c.n}?`,
        expression: `prime(${p}, ${c.n}) = ?`,
        answer: p,
        distractors: [c.n, c.n + 1, p + 1],
        minChoice: 2,
        visualModel: 'array-grid',
        visualData: { rows: c.r, cols: c.c },
        nextStepPrompt: `Check if ${c.n} splits into equal rows (${c.r} × ${c.c}).`,
        hint: `${c.n} = ${c.r} × ${c.c} is composite, so ${p} is prime.`,
        diagnoseMisconception: () => 'assumed-odd-means-prime',
      });
    },
  },
  {
    id: '4.oa.5-patterns',
    title: 'Generate & Analyze Patterns',
    shortLabel: 'Patterns',
    standardCode: '4.OA.C.5',
    description: 'Generate a number or shape pattern following a given rule.',
    tutorTip: 'Find the constant jump between neighboring terms.',
    detours: [
      makeDetour(
        '4.oa.5-detour-rule',
        'misidentified-pattern-step',
        'Detour: Find the Constant Jump',
        'Added the wrong step to extend the pattern',
        'Track the jump size on a number line.',
        '4.OA.C.5',
        () => {
          const start = randInt(3, 9);
          const step = randInt(4, 7);
          const t3 = start + 2 * step;
          const t4 = start + 3 * step;
          return {
            prompt: `Rule: Add ${step}. Pattern: ${start}, ${start + step}, ${t3}, ?`,
            expression: `${t3} + ${step} = ?`,
            answer: t4,
            distractors: [t3 + 1, t4 + step, t3 + step - 1],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: start, max: t4 + step, start: t3, target: t4 },
            nextStepPrompt: `Add ${step} to ${t3}.`,
            hint: `${t3} + ${step} = ${t4}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const start = randInt(2, 8);
      const step = randInt(4, 9);
      const seq = [0, 1, 2, 3].map((i) => start + i * step);
      const ans = start + 4 * step;
      return makeProblem({
        standardCode: '4.OA.C.5',
        prompt: `What is the next number in the pattern: ${seq.join(', ')}, ?`,
        expression: `${seq[3]} + ${step} = ?`,
        answer: ans,
        distractors: [ans - step + 1, ans + step, seq[3] + 1],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: start, max: ans + step, start: seq[3], target: ans },
        nextStepPrompt: `Find the jump between terms (+${step}).`,
        hint: `Add ${step} to ${seq[3]} to get ${ans}.`,
        diagnoseMisconception: () => 'misidentified-pattern-step',
      });
    },
  },
];

// =============================================================================
// 4.NBT — Number & Operations in Base Ten (6 nodes)
// =============================================================================
const nbtNodes: CurriculumNode[] = [
  {
    id: '4.nbt.1-ten-times-place',
    title: '10× Place Value Relationships',
    shortLabel: '10× Place Value',
    standardCode: '4.NBT.A.1',
    description: 'Recognize that a digit in one place represents 10 times what it represents to its right.',
    tutorTip: 'Every step left in place value multiplies by 10.',
    detours: [
      makeDetour(
        '4.nbt.1-detour-10x',
        'ignored-place-value-shift',
        'Detour: One Place Left = ×10',
        'Confused ×10 with ×100 or ×1',
        'Compare adjacent place values using base-10 blocks.',
        '4.NBT.A.1',
        () => {
          const d = randInt(2, 8);
          return {
            prompt: `How many times greater is ${d}00 than ${d}0?`,
            expression: `${d}00 ÷ ${d}0 = ?`,
            answer: 10,
            distractors: [100, 1, 2],
            minChoice: 1,
            visualModel: 'base-10',
            visualData: { hundreds: d, tens: 0, ones: 0 },
            nextStepPrompt: `One place left is 10 times greater.`,
            hint: `${d}0 × 10 = ${d}00.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const d = randInt(3, 9);
      const val = d * 100;
      const small = d * 10;
      return makeProblem({
        standardCode: '4.NBT.A.1',
        prompt: `How many times greater is ${val} than ${small}?`,
        expression: `${val} ÷ ${small} = ?`,
        answer: 10,
        distractors: [100, 1, 20],
        minChoice: 1,
        visualModel: 'base-10',
        visualData: { hundreds: d, tens: 0, ones: 0 },
        nextStepPrompt: `Count place-value shifts between ${small} and ${val}.`,
        hint: `Each place to the left is 10× larger.`,
        diagnoseMisconception: () => 'ignored-place-value-shift',
      });
    },
  },
  {
    id: '4.nbt.3-round-multidigit',
    title: 'Round Multi-Digit Whole Numbers',
    shortLabel: 'Round Multi-Digit',
    standardCode: '4.NBT.A.3',
    description: 'Use place value understanding to round multi-digit whole numbers to any place.',
    tutorTip: 'Compare to the X,500 midpoint when rounding to the nearest thousand.',
    detours: [
      makeDetour(
        '4.nbt.3-detour-round',
        'rounded-wrong-place',
        'Detour: Check the Digit to the Right',
        'Rounded in the wrong direction or to the wrong place',
        'Use the midpoint between two thousands on a number line.',
        '4.NBT.A.3',
        () => {
          const k = randInt(2, 7) * 1000;
          const h = pickRandom([320, 540, 780]);
          const n = k + h;
          const ans = h >= 500 ? k + 1000 : k;
          return {
            prompt: `Round ${n} to the nearest 1,000.`,
            expression: `round₁₀₀₀(${n}) = ?`,
            answer: ans,
            distractors: [h >= 500 ? k : k + 1000, Math.round(n / 100) * 100, ans + 1000],
            visualModel: 'number-line',
            visualData: { min: k, max: k + 1000, start: n, target: ans },
            nextStepPrompt: `Compare ${n} to ${k + 500}.`,
            hint: `500 or more rounds up to ${k + 1000}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const k = randInt(2, 8) * 1000;
      const rem = randInt(150, 890);
      const n = k + rem;
      const ans = rem >= 500 ? k + 1000 : k;
      const wrong = rem >= 500 ? k : k + 1000;
      return makeProblem({
        standardCode: '4.NBT.A.3',
        prompt: `Round ${n} to the nearest thousand.`,
        expression: `round₁₀₀₀(${n}) = ?`,
        answer: ans,
        distractors: [wrong, Math.round(n / 100) * 100, ans + 1000],
        visualModel: 'number-line',
        visualData: { min: k, max: k + 1000, start: n, target: ans },
        nextStepPrompt: `Look at the hundreds place of ${n}.`,
        hint: `${n} rounds to ${ans}.`,
        diagnoseMisconception: () => 'rounded-wrong-place',
      });
    },
  },
  {
    id: '4.nbt.4-add-sub-fluent',
    title: 'Multi-Digit Add & Subtract',
    shortLabel: 'Add & Sub 10k',
    standardCode: '4.NBT.B.4',
    description: 'Fluently add and subtract multi-digit whole numbers using the standard algorithm.',
    tutorTip: 'Keep place values aligned and regroup carefully across zeros.',
    detours: [
      makeDetour(
        '4.nbt.4-detour-regroup',
        'regrouping-place-error',
        'Detour: Align Place Values Carefully',
        'Regrouping error in multi-digit addition/subtraction',
        'Add place by place with base-10 representation.',
        '4.NBT.B.4',
        () => {
          const a = randInt(1250, 2450);
          const b = randInt(1120, 1850);
          const ans = a + b;
          return {
            prompt: `${a} + ${b} = ?`,
            expression: `${a} + ${b} = ?`,
            answer: ans,
            distractors: [ans - 100, ans + 100, ans - 10],
            minChoice: 100,
            visualModel: 'base-10',
            visualData: { hundreds: Math.floor((ans % 1000) / 100), tens: Math.floor((ans % 100) / 10), ones: ans % 10 },
            nextStepPrompt: `Add from ones up to thousands.`,
            hint: `${a} + ${b} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const b = randInt(1125, 2450);
      const diff = randInt(1235, 3150);
      const a = b + diff;
      return makeProblem({
        standardCode: '4.NBT.B.4',
        prompt: `Subtract ${a} − ${b}.`,
        expression: `${a} − ${b} = ?`,
        answer: diff,
        distractors: [diff + 100, Math.max(100, diff - 100), diff + 10],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: b, max: a, start: b, target: a },
        nextStepPrompt: `Subtract place by place or count up from ${b} to ${a}.`,
        hint: `${a} − ${b} = ${diff}.`,
        diagnoseMisconception: () => 'regrouping-place-error',
      });
    },
  },
  {
    id: '4.nbt.5-mult-area-model',
    title: 'Area Model Multiplication (1 × 2 Digit)',
    shortLabel: 'Area Model ×',
    standardCode: '4.NBT.B.5',
    description: 'Multiply a whole number up to four digits by a 1-digit number using area models.',
    tutorTip: 'Split the 2-digit number into tens + ones and multiply each by the 1-digit factor!',
    detours: [
      makeDetour(
        '4.nbt.5-detour-area1',
        'forgot-tens-zero',
        'Detour: Multiply the Tens Value',
        'Multiplied by the tens digit instead of its tens value (e.g. 3 instead of 30)',
        'Keep the 0 on the tens partial product!',
        '4.NBT.B.5',
        () => {
          const a = randInt(3, 7);
          const tens = randInt(2, 5) * 10;
          const ones = randInt(2, 8);
          const b = tens + ones;
          const ans = a * b;
          return {
            prompt: `Use an area model to find ${a} × ${b} = (${a} × ${tens}) + (${a} × ${ones}).`,
            expression: `${a} × ${b} = ?`,
            answer: ans,
            distractors: [a * (tens / 10) + a * ones, ans - a, ans + 10],
            minChoice: 10,
            visualModel: 'array-grid',
            visualData: { rows: a, cols: 10 },
            nextStepPrompt: `${a} × ${tens} = ${a * tens}, plus ${a * ones}.`,
            hint: `${a * tens} + ${a * ones} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(3, 8);
      const tens = randInt(2, 6) * 10;
      const ones = randInt(2, 9);
      const b = tens + ones;
      const ans = a * b;
      return makeProblem({
        standardCode: '4.NBT.B.5',
        prompt: `Multiply ${a} × ${b}.`,
        expression: `${a} × ${b} = ?`,
        answer: ans,
        distractors: [a * (tens / 10) + a * ones, ans + a, ans - 10],
        minChoice: 10,
        visualModel: 'array-grid',
        visualData: { rows: a, cols: 10 },
        nextStepPrompt: `Split ${b} into ${tens} + ${ones}.`,
        hint: `(${a} × ${tens}) + (${a} × ${ones}) = ${a * tens} + ${a * ones} = ${ans}.`,
        splitExpr: `(${a} × ${tens}) + (${a} × ${ones})`,
        diagnoseMisconception: () => 'forgot-tens-zero',
      });
    },
  },
  {
    id: '4.nbt.5-two-by-two',
    title: 'Multiply Two 2-Digit Numbers',
    shortLabel: '2-Digit × 2-Digit',
    standardCode: '4.NBT.B.5',
    description: 'Multiply two two-digit numbers using partial products and area models.',
    tutorTip: 'Use all 4 partial products: tens×tens, tens×ones, ones×tens, ones×ones.',
    detours: [
      makeDetour(
        '4.nbt.5-detour-2x2',
        'missed-partial-products',
        'Detour: Four Partial Products',
        'Only multiplied tens×tens and ones×ones, skipping cross terms',
        'Include all four boxes of the 2×2 area model.',
        '4.NBT.B.5',
        () => {
          const a = randInt(12, 16);
          const b = randInt(12, 15);
          const ans = a * b;
          return {
            prompt: `${a} × ${b} = ?`,
            expression: `${a} × ${b} = ?`,
            answer: ans,
            distractors: [100 + (a - 10) * (b - 10), ans - 10, ans + 10],
            minChoice: 10,
            visualModel: 'array-grid',
            visualData: { rows: a, cols: b },
            nextStepPrompt: `Compute all 4 boxes and add.`,
            hint: `10×${b} + ${a - 10}×${b} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const t1 = randInt(1, 3) * 10;
      const o1 = randInt(2, 6);
      const t2 = randInt(1, 2) * 10;
      const o2 = randInt(2, 6);
      const a = t1 + o1;
      const b = t2 + o2;
      const ans = a * b;
      return makeProblem({
        standardCode: '4.NBT.B.5',
        prompt: `Multiply ${a} × ${b} using partial products.`,
        expression: `${a} × ${b} = ?`,
        answer: ans,
        distractors: [t1 * t2 + o1 * o2, ans - 20, ans + 20],
        minChoice: 10,
        visualModel: 'array-grid',
        visualData: { rows: 10, cols: 10 },
        nextStepPrompt: `Compute (${t1} × ${b}) + (${o1} × ${b}).`,
        hint: `${t1 * b} + ${o1 * b} = ${ans}.`,
        splitExpr: `(${t1} × ${b}) + (${o1} × ${b})`,
        diagnoseMisconception: () => 'missed-partial-products',
      });
    },
  },
  {
    id: '4.nbt.6-quotients',
    title: 'Multi-Digit Division & Quotients',
    shortLabel: 'Multi-Digit ÷',
    standardCode: '4.NBT.B.6',
    description: 'Find whole-number quotients with up to four-digit dividends and 1-digit divisors.',
    tutorTip: 'Pull out friendly chunks like 10× or 20× the divisor!',
    detours: [
      makeDetour(
        '4.nbt.6-detour-div',
        'partial-quotient-error',
        'Detour: Friendly Multiples of the Divisor',
        'Made a partial-quotient division error',
        'Break the dividend into 10× the divisor plus the remaining part.',
        '4.NBT.B.6',
        () => {
          const d = randInt(3, 6);
          const q = randInt(12, 24);
          const total = d * q;
          return {
            prompt: `${total} ÷ ${d} = ?`,
            expression: `${total} ÷ ${d} = ?`,
            answer: q,
            distractors: [q + 10, Math.max(1, q - 2), total - d],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: String(total), parts: d, partValue: '?' } },
            nextStepPrompt: `Pull out ${d * 10} first.`,
            hint: `${total} ÷ ${d} = ${q}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const d = randInt(4, 8);
      const q = randInt(21, 45);
      const total = d * q;
      return makeProblem({
        standardCode: '4.NBT.B.6',
        prompt: `Divide ${total} ÷ ${d}.`,
        expression: `${total} ÷ ${d} = ?`,
        answer: q,
        distractors: [q + 10, Math.max(1, q - 10), q + 2],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: String(total), parts: d, partValue: '?' } },
        nextStepPrompt: `Split ${total} into ${d * 20} + ${total - d * 20}.`,
        hint: `20 + ${(total - d * 20) / d} = ${q}.`,
        diagnoseMisconception: () => 'partial-quotient-error',
      });
    },
  },
];

// =============================================================================
// 4.NF — Fractions (6 nodes)
// =============================================================================
const nfNodes: CurriculumNode[] = [
  {
    id: '4.nf.1-equiv-fractions',
    title: 'Equivalent Fractions (× n/n)',
    shortLabel: 'Equivalent ×n/n',
    standardCode: '4.NF.A.1',
    description: 'Explain why a/b is equivalent to (n×a)/(n×b) using visual models.',
    tutorTip: 'Multiply both numerator and denominator by the SAME factor.',
    detours: [
      makeDetour(
        '4.nf.1-detour-equiv',
        'added-same-to-num-denom',
        'Detour: Multiply Top & Bottom by Same Number',
        'Added instead of multiplying numerator and denominator',
        'Keep the fraction value equal by multiplying top and bottom by n.',
        '4.NF.A.1',
        () => {
          const n = randInt(2, 4);
          return {
            prompt: `2/3 = ?/${3 * n}. Multiply numerator and denominator by ${n}.`,
            expression: `2/3 = ?/${3 * n}`,
            answer: 2 * n,
            distractors: [2 + n, 2 * n + 1, 3 * n],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: 2 * n, denominator: 3 * n, shape: 'rectangle' },
            nextStepPrompt: `Multiply 2 × ${n}.`,
            hint: `2 × ${n} = ${2 * n}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const num = pickRandom([2, 3]);
      const den = num === 2 ? pickRandom([3, 5]) : pickRandom([4, 5]);
      const mult = randInt(2, 4);
      const ans = num * mult;
      return makeProblem({
        standardCode: '4.NF.A.1',
        prompt: `Find the missing numerator: ${num}/${den} = ?/${den * mult}`,
        expression: `${num}/${den} = ?/${den * mult}`,
        answer: ans,
        distractors: [num + mult, ans + 1, Math.max(1, ans - 1)],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: ans, denominator: den * mult, shape: 'rectangle' },
        nextStepPrompt: `Since ${den} × ${mult} = ${den * mult}, multiply ${num} × ${mult}.`,
        hint: `${num} × ${mult} = ${ans}.`,
        diagnoseMisconception: () => 'added-same-to-num-denom',
      });
    },
  },
  {
    id: '4.nf.2-compare-benchmarks',
    title: 'Compare Fractions (Different Denoms)',
    shortLabel: 'Compare ≠ Denom',
    standardCode: '4.NF.A.2',
    description: 'Compare two fractions with different numerators and denominators.',
    tutorTip: 'Compare to 1/2 or convert to a common denominator.',
    detours: [
      makeDetour(
        '4.nf.2-detour-bench',
        'compared-numerators-only',
        'Detour: Compare Piece Sizes',
        'Ignored the denominator when comparing fractions',
        'Compare 3/4 and 3/8 using fraction bars.',
        '4.NF.A.2',
        () => ({
          prompt: `Compare 3/4 and 3/8. Which denominator gives the LARGER fraction?`,
          expression: `3/4 vs 3/8`,
          answer: 4,
          distractors: [8, 3, 12],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `Fourths are bigger than eighths.`,
          hint: `3/4 > 3/8, so denominator 4 gives the larger fraction.`,
        })
      ),
    ],
    generateProblem: () => {
      const pairs = [
        { n1: 3, d1: 4, n2: 5, d2: 8, winnerNum: 3 },
        { n1: 2, d1: 3, n2: 3, d2: 6, winnerNum: 2 },
        { n1: 5, d1: 6, n2: 2, d2: 3, winnerNum: 5 },
      ];
      const p = pickRandom(pairs);
      const loserNum = p.n1 === p.winnerNum ? p.n2 : p.n1;
      return makeProblem({
        standardCode: '4.NF.A.2',
        prompt: `Compare ${p.n1}/${p.d1} and ${p.n2}/${p.d2}. What is the NUMERATOR of the GREATER fraction?`,
        expression: `${p.n1}/${p.d1} vs ${p.n2}/${p.d2}`,
        answer: p.winnerNum,
        distractors: [loserNum, p.d1, p.winnerNum + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: p.n1, denominator: p.d1, shape: 'rectangle' },
        nextStepPrompt: `Use a common denominator to compare.`,
        hint: `The greater fraction has numerator ${p.winnerNum}.`,
        diagnoseMisconception: () => 'compared-numerators-only',
      });
    },
  },
  {
    id: '4.nf.3-add-sub-same-denom',
    title: 'Add & Subtract Like Denominators',
    shortLabel: '+/− Like Denom',
    standardCode: '4.NF.B.3',
    description: 'Add and subtract fractions with like denominators.',
    tutorTip: 'Keep the denominator the same; add or subtract ONLY the numerators!',
    detours: [
      makeDetour(
        '4.nf.3-detour-add-denoms',
        'added-denominators',
        'Detour: Keep the Denominator the Same',
        'Added the denominators together instead of keeping the common denominator',
        'Count how many same-sized unit pieces you have.',
        '4.NF.B.3',
        () => {
          const d = pickRandom([5, 6, 8]);
          const a = randInt(1, 2);
          const b = randInt(2, d - a);
          return {
            prompt: `${a}/${d} + ${b}/${d} = ?/${d}. What is the numerator?`,
            expression: `${a}/${d} + ${b}/${d} = ?/${d}`,
            answer: a + b,
            distractors: [a + b + d, 2 * d, a * b],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: a + b, denominator: d, shape: 'rectangle' },
            nextStepPrompt: `Add ${a} + ${b}; keep /${d}.`,
            hint: `${a}/${d} + ${b}/${d} = ${a + b}/${d}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const d = pickRandom([6, 8, 10, 12]);
      const a = randInt(2, Math.floor(d / 2));
      const b = randInt(1, d - a);
      const ans = a + b;
      return makeProblem({
        standardCode: '4.NF.B.3',
        prompt: `${a}/${d} + ${b}/${d} = ?/${d}. Enter the missing numerator.`,
        expression: `${a}/${d} + ${b}/${d} = ?/${d}`,
        answer: ans,
        distractors: [2 * d, ans + 1, Math.max(1, a - b)],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: ans, denominator: d, shape: 'rectangle' },
        nextStepPrompt: `Add numerators ${a} + ${b}.`,
        hint: `${a} + ${b} = ${ans}.`,
        diagnoseMisconception: () => 'added-denominators',
      });
    },
  },
  {
    id: '4.nf.4-mult-fraction-whole',
    title: 'Multiply a Fraction by a Whole Number',
    shortLabel: 'Whole × Fraction',
    standardCode: '4.NF.B.4',
    description: 'Understand a/b as a × (1/b) and multiply a fraction by a whole number.',
    tutorTip: 'Multiplying by a whole number counts groups of numerator pieces; the denominator stays the same.',
    detours: [
      makeDetour(
        '4.nf.4-detour-mult',
        'multiplied-denom-by-whole',
        'Detour: Only Multiply the Numerator',
        'Multiplied both numerator and denominator by the whole number',
        'Treat w × (n/d) as w groups of n unit pieces.',
        '4.NF.B.4',
        () => {
          const w = randInt(2, 4);
          const n = 2;
          const d = pickRandom([5, 7, 9]);
          return {
            prompt: `${w} × (${n}/${d}) = ?/${d}. What is the numerator?`,
            expression: `${w} × ${n}/${d} = ?/${d}`,
            answer: w * n,
            distractors: [w * d, w + n, w * n + 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: Math.min(d, w * n), denominator: d, shape: 'rectangle' },
            nextStepPrompt: `Multiply ${w} × ${n}.`,
            hint: `${w} × ${n} = ${w * n}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const w = randInt(3, 5);
      const n = randInt(2, 3);
      const d = pickRandom([8, 10, 12]);
      const ans = w * n;
      return makeProblem({
        standardCode: '4.NF.B.4',
        prompt: `${w} × (${n}/${d}) = ?/${d}. Enter the numerator.`,
        expression: `${w} × ${n}/${d} = ?/${d}`,
        answer: ans,
        distractors: [w + n, w * d, ans + 2],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: Math.min(d, ans), denominator: d, shape: 'rectangle' },
        nextStepPrompt: `Multiply ${w} × ${n}.`,
        hint: `(${w} × ${n})/${d} = ${ans}/${d}.`,
        diagnoseMisconception: () => 'multiplied-denom-by-whole',
      });
    },
  },
  {
    id: '4.nf.5-tenths-hundredths',
    title: 'Tenths & Hundredths Equivalence',
    shortLabel: '10ths + 100ths',
    standardCode: '4.NF.C.5',
    description: 'Express a fraction with denominator 10 as an equivalent fraction with denominator 100 and add.',
    tutorTip: 'Convert tenths to hundredths first (×10) before adding!',
    detours: [
      makeDetour(
        '4.nf.5-detour-10-100',
        'forgot-scale-tenths-to-hundredths',
        'Detour: Convert Tenths to Hundredths First',
        'Added tenths numerator directly to hundredths numerator',
        'Scale a/10 to (10a)/100 before adding.',
        '4.NF.C.5',
        () => {
          const t = randInt(2, 5);
          const h = randInt(12, 35);
          const ans = t * 10 + h;
          return {
            prompt: `${t}/10 + ${h}/100 = ?/100. What is the numerator?`,
            expression: `${t}/10 + ${h}/100 = ?/100`,
            answer: ans,
            distractors: [t + h, t * 10, ans + 10],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: t, denominator: 10, shape: 'rectangle' },
            nextStepPrompt: `Rewrite ${t}/10 as ${t * 10}/100 first.`,
            hint: `${t * 10} + ${h} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const t = randInt(2, 6);
      const h = randInt(11, 34);
      const ans = t * 10 + h;
      return makeProblem({
        standardCode: '4.NF.C.5',
        prompt: `Add ${t}/10 + ${h}/100 = ?/100. Enter the numerator.`,
        expression: `${t}/10 + ${h}/100 = ?/100`,
        answer: ans,
        distractors: [t + h, ans - 10, ans + 10],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: t, denominator: 10, shape: 'rectangle' },
        nextStepPrompt: `Change ${t}/10 to ${t * 10}/100, then add ${h}.`,
        hint: `${t * 10} + ${h} = ${ans}.`,
        diagnoseMisconception: () => 'forgot-scale-tenths-to-hundredths',
      });
    },
  },
  {
    id: '4.nf.6-decimal-notation',
    title: 'Decimal Notation for Tenths & Hundredths',
    shortLabel: 'Decimals 0.XX',
    standardCode: '4.NF.C.6',
    description: 'Use decimal notation for fractions with denominators 10 or 100.',
    tutorTip: '0.3 = 30/100 while 0.03 = 3/100.',
    detours: [
      makeDetour(
        '4.nf.6-detour-dec',
        'confused-tenths-and-hundredths',
        'Detour: 0.3 = 30/100',
        'Confused tenths with hundredths in decimal notation',
        'Locate tenths and hundredths on a 0–100 hundredths line.',
        '4.NF.C.6',
        () => {
          const c = randInt(2, 8) * 10;
          return {
            prompt: `0.${c / 10} equals how many hundredths (?/100)?`,
            expression: `0.${c / 10} = ?/100`,
            answer: c,
            distractors: [c / 10, c * 10, c + 10],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: 0, max: 100, start: c },
            nextStepPrompt: `${c / 10} tenths = ${c} hundredths.`,
            hint: `${c}/100.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const h = randInt(15, 85);
      return makeProblem({
        standardCode: '4.NF.C.6',
        prompt: `How many hundredths are in 0.${h}?`,
        expression: `0.${h} = ?/100`,
        answer: h,
        distractors: [Math.floor(h / 10), h + 10, Math.max(1, h - 10)],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: 0, max: 100, start: h },
        nextStepPrompt: `Read the two decimal places as hundredths.`,
        hint: `0.${h} = ${h}/100.`,
        diagnoseMisconception: () => 'confused-tenths-and-hundredths',
      });
    },
  },
];

// =============================================================================
// 4.MD — Measurement & Data (6 nodes)
// =============================================================================
const mdNodes: CurriculumNode[] = [
  {
    id: '4.md.1-unit-conversions',
    title: 'Measurement Unit Conversions',
    shortLabel: 'Unit Convert',
    standardCode: '4.MD.A.1',
    description: 'Convert larger measurement units to smaller units (ft/in, hr/min, kg/g).',
    tutorTip: 'Bigger unit → smaller unit means MULTIPLY by the conversion factor.',
    detours: [
      makeDetour(
        '4.md.1-detour-conv',
        'wrong-conversion-factor',
        'Detour: Multiply by the Unit Factor',
        'Used base-10 instead of 12 inches/ft or 60 min/hr',
        'Multiply each larger unit by its exact conversion factor.',
        '4.MD.A.1',
        () => {
          const ft = randInt(3, 6);
          const ans = ft * 12;
          return {
            prompt: `1 foot = 12 inches. How many inches are in ${ft} feet?`,
            expression: `${ft} ft = ? in`,
            answer: ans,
            distractors: [ft + 12, ft * 10, ans - 12],
            minChoice: 12,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `${ft} ft`, parts: ft, partValue: '12 in' } },
            nextStepPrompt: `Multiply ${ft} × 12.`,
            hint: `${ft} × 12 = ${ans} inches.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const hrs = randInt(2, 6);
      const ans = hrs * 60;
      return makeProblem({
        standardCode: '4.MD.A.1',
        prompt: `How many minutes are in ${hrs} hours? (1 hr = 60 min)`,
        expression: `${hrs} hr = ? min`,
        answer: ans,
        distractors: [hrs * 100, hrs + 60, ans - 60],
        minChoice: 10,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${hrs} hr`, parts: hrs, partValue: '60 min' } },
        nextStepPrompt: `Multiply ${hrs} × 60.`,
        hint: `${hrs} × 60 = ${ans} min.`,
        diagnoseMisconception: () => 'wrong-conversion-factor',
      });
    },
  },
  {
    id: '4.md.2-conversion-word',
    title: 'Conversion Word Problems',
    shortLabel: 'Convert Stories',
    standardCode: '4.MD.A.2',
    description: 'Solve word problems involving distances, time, volumes, and masses.',
    tutorTip: 'Convert everything to the smaller unit before adding!',
    detours: [
      makeDetour(
        '4.md.2-detour-word',
        'mixed-units-before-converting',
        'Detour: Convert to Same Unit First',
        'Added mixed units without converting',
        'Convert kg to grams (×1,000) before adding extra grams.',
        '4.MD.A.2',
        () => {
          const kg = randInt(2, 4);
          const extraG = 250;
          const ans = kg * 1000 + extraG;
          return {
            prompt: `A watermelon weighs ${kg} kg and ${extraG} g. Total grams? (1 kg = 1,000 g)`,
            expression: `${kg} kg + ${extraG} g = ? g`,
            answer: ans,
            distractors: [kg * 100 + extraG, kg + extraG, ans + 1000],
            minChoice: 100,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `${kg} kg`, parts: kg, partValue: '1000' }, tapeB: { label: 'Extra', parts: 1, partValue: String(extraG) } },
            nextStepPrompt: `Convert ${kg} kg to ${kg * 1000} g, then add ${extraG}.`,
            hint: `${kg * 1000} + ${extraG} = ${ans} g.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const meters = randInt(3, 7);
      const extraCm = pickRandom([25, 50, 75]);
      const ans = meters * 100 + extraCm;
      return makeProblem({
        standardCode: '4.MD.A.2',
        prompt: `A rope is ${meters} meters and ${extraCm} cm long. Total centimeters?`,
        expression: `${meters} m ${extraCm} cm = ? cm`,
        answer: ans,
        distractors: [meters * 10 + extraCm, meters + extraCm, ans + 100],
        minChoice: 10,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${meters} m`, parts: meters, partValue: '100' }, tapeB: { label: 'Extra', parts: 1, partValue: String(extraCm) } },
        nextStepPrompt: `1 m = 100 cm. Convert ${meters} m first.`,
        hint: `${meters * 100} + ${extraCm} = ${ans} cm.`,
        diagnoseMisconception: () => 'mixed-units-before-converting',
      });
    },
  },
  {
    id: '4.md.3-area-perimeter-formula',
    title: 'Area & Perimeter Formulas',
    shortLabel: 'Missing Side',
    standardCode: '4.MD.A.3',
    description: 'Apply area and perimeter formulas for rectangles to find unknown side lengths.',
    tutorTip: 'Area = Length × Width, so unknown Length = Area ÷ Width.',
    detours: [
      makeDetour(
        '4.md.3-detour-missing',
        'divided-by-wrong-dimension',
        'Detour: Area ÷ Width = Length',
        'Subtracted width from area instead of dividing',
        'Use division to undo multiplication in A = l × w.',
        '4.MD.A.3',
        () => {
          const w = randInt(4, 7);
          const l = randInt(6, 10);
          const area = l * w;
          return {
            prompt: `A rectangular rug has area ${area} sq ft and width ${w} ft. What is its length?`,
            expression: `${area} ÷ ${w} = ?`,
            answer: l,
            distractors: [area - w, l + w, l + 2],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: w, cols: l },
            nextStepPrompt: `Divide ${area} ÷ ${w}.`,
            hint: `${area} ÷ ${w} = ${l} ft.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const w = randInt(4, 8);
      const l = randInt(7, 12);
      const area = l * w;
      return makeProblem({
        standardCode: '4.MD.A.3',
        prompt: `A garden has area ${area} sq m and width ${w} m. What is its length?`,
        expression: `L × ${w} = ${area}`,
        answer: l,
        distractors: [area - w, l + 2, Math.max(1, l - 2)],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Divide Area (${area}) by Width (${w}).`,
        hint: `${area} ÷ ${w} = ${l} m.`,
        diagnoseMisconception: () => 'divided-by-wrong-dimension',
      });
    },
  },
  {
    id: '4.md.4-fraction-line-plots',
    title: 'Line Plots with 1/2, 1/4, 1/8',
    shortLabel: 'Eighths Plots',
    standardCode: '4.MD.B.4',
    description: 'Solve problems involving addition and subtraction of fractions from line plot measurements.',
    tutorTip: 'With matching /8 denominators, subtract the numerators.',
    detours: [
      makeDetour(
        '4.md.4-detour-plot',
        'subtracted-wrong-eighths',
        'Detour: Subtract Numerators in Eighths',
        'Added or changed denominator when finding line-plot difference',
        'Keep /8 and subtract the numerators.',
        '4.MD.B.4',
        () => ({
          prompt: `Longest beetle is 7/8 in and shortest is 3/8 in. Difference in eighths (?/8)?`,
          expression: `7/8 − 3/8 = ?/8`,
          answer: 4,
          distractors: [10, 8, 5],
          minChoice: 1,
          visualModel: 'measurement-ruler',
          visualData: { subtype: 'ruler', unit: 'in', lengthValue: 7 / 8 },
          nextStepPrompt: `Subtract 7 − 3.`,
          hint: `7/8 − 3/8 = 4/8.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = randInt(5, 7);
      const b = randInt(1, 3);
      const diff = a - b;
      return makeProblem({
        standardCode: '4.MD.B.4',
        prompt: `Two ribbons on a line plot measure ${a}/8 in and ${b}/8 in. How many 1/8-inch units longer is the first ribbon?`,
        expression: `${a}/8 − ${b}/8 = ?/8`,
        answer: diff,
        distractors: [a + b, 8, diff + 1],
        minChoice: 1,
        visualModel: 'measurement-ruler',
        visualData: { subtype: 'ruler', unit: 'in', lengthValue: a / 8 },
        nextStepPrompt: `Subtract ${a} − ${b} eighths.`,
        hint: `${diff}/8 in.`,
        diagnoseMisconception: () => 'subtracted-wrong-eighths',
      });
    },
  },
  {
    id: '4.md.5-circle-angles',
    title: 'Angles & 360° of a Circle',
    shortLabel: '360° Angles',
    standardCode: '4.MD.C.5',
    description: 'Recognize angles as fractions of a 360° circle and measure in degrees.',
    tutorTip: 'A full turn around a circle is 360°.',
    detours: [
      makeDetour(
        '4.md.5-detour-circle',
        'used-180-instead-of-360',
        'Detour: Full Turn = 360°',
        'Used 180° instead of 360° for a full circle',
        'Divide 360° by the denominator.',
        '4.MD.C.5',
        () => ({
          prompt: `A full circle is 360°. How many degrees is 1/4 of a circle (a right angle)?`,
          expression: `1/4 × 360° = ?`,
          answer: 90,
          distractors: [45, 180, 36],
          minChoice: 10,
          visualModel: 'fraction-bar',
          visualData: { numerator: 1, denominator: 4, shape: 'circle' },
          nextStepPrompt: `Divide 360 ÷ 4.`,
          hint: `360° ÷ 4 = 90°.`,
        })
      ),
    ],
    generateProblem: () => {
      const turns = [
        { num: 1, den: 4, deg: 90 },
        { num: 1, den: 2, deg: 180 },
        { num: 3, den: 4, deg: 270 },
        { num: 1, den: 6, deg: 60 },
      ];
      const t = pickRandom(turns);
      return makeProblem({
        standardCode: '4.MD.C.5',
        prompt: `An angle turns through ${t.num}/${t.den} of a full 360° circle. Measure in degrees?`,
        expression: `${t.num}/${t.den} × 360° = ?`,
        answer: t.deg,
        distractors: [t.deg / 2, 360 - t.deg, 100],
        minChoice: 10,
        visualModel: 'fraction-bar',
        visualData: { numerator: t.num, denominator: t.den, shape: 'circle' },
        nextStepPrompt: `Find ${t.num}/${t.den} of 360°.`,
        hint: `${t.deg}°.`,
        diagnoseMisconception: () => 'used-180-instead-of-360',
      });
    },
  },
  {
    id: '4.md.7-additive-angles',
    title: 'Additive Angle Measures',
    shortLabel: 'Add Angles',
    standardCode: '4.MD.C.7',
    description: 'Recognize angle measure as additive and solve for unknown angles.',
    tutorTip: 'Total angle = Part A + Part B (90° for right, 180° for straight).',
    detours: [
      makeDetour(
        '4.md.7-detour-add-ang',
        'subtracted-from-100',
        'Detour: Right = 90°, Straight = 180°',
        'Subtracted from 100° instead of 90° or 180°',
        'Use a number bond with whole = 90 or 180.',
        '4.MD.C.7',
        () => {
          const part = randInt(25, 65);
          const ans = 90 - part;
          return {
            prompt: `A 90° right angle is split into two angles. One is ${part}°. What is the other?`,
            expression: `90° − ${part}° = ?`,
            answer: ans,
            distractors: [100 - part, 180 - part, part],
            minChoice: 1,
            visualModel: 'number-bond',
            visualData: { whole: 90, partA: part, partB: ans },
            nextStepPrompt: `Subtract ${part}° from 90°.`,
            hint: `90 − ${part} = ${ans}°.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const total = pickRandom([90, 180]);
      const part = randInt(25, total - 25);
      const ans = total - part;
      return makeProblem({
        standardCode: '4.MD.C.7',
        prompt: `Two adjacent angles form a ${total}° angle. If one measures ${part}°, what is the other?`,
        expression: `${part}° + ? = ${total}°`,
        answer: ans,
        distractors: [100 - part > 0 ? 100 - part : ans + 10, ans + 15, Math.max(5, ans - 15)],
        minChoice: 1,
        visualModel: 'number-bond',
        visualData: { whole: total, partA: part, partB: ans },
        nextStepPrompt: `Subtract ${part} from ${total}.`,
        hint: `${total} − ${part} = ${ans}°.`,
        diagnoseMisconception: () => 'subtracted-from-100',
      });
    },
  },
];

// =============================================================================
// 4.G — Geometry (6 nodes)
// =============================================================================
const gNodes: CurriculumNode[] = [
  {
    id: '4.g.1-points-lines-angles',
    title: 'Points, Lines, Rays & Angles',
    shortLabel: 'Angle Types',
    standardCode: '4.G.A.1',
    description: 'Draw and identify points, lines, segments, rays, and acute/right/obtuse angles.',
    tutorTip: 'Compare angles to 90°: acute < 90°, right = 90°, obtuse > 90°.',
    detours: [
      makeDetour(
        '4.g.1-detour-angle-type',
        'confused-acute-obtuse',
        'Detour: Acute < 90° < Obtuse',
        'Confused acute and obtuse angle benchmarks',
        'Compare the given angle to a 90° right angle.',
        '4.G.A.1',
        () => {
          const deg = randInt(100, 145);
          return {
            prompt: `How many degrees MORE than a 90° right angle is a ${deg}° obtuse angle?`,
            expression: `${deg}° − 90° = ?`,
            answer: deg - 90,
            distractors: [180 - deg, deg, 90],
            minChoice: 1,
            visualModel: 'number-bond',
            visualData: { whole: deg, partA: 90, partB: deg - 90 },
            nextStepPrompt: `Subtract 90° from ${deg}°.`,
            hint: `${deg} − 90 = ${deg - 90}°.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const acute = randInt(30, 75);
      const diff = 90 - acute;
      return makeProblem({
        standardCode: '4.G.A.1',
        prompt: `An acute angle measures ${acute}°. How many degrees less than a 90° right angle is it?`,
        expression: `90° − ${acute}° = ?`,
        answer: diff,
        distractors: [180 - acute, acute, diff + 10],
        minChoice: 1,
        visualModel: 'number-bond',
        visualData: { whole: 90, partA: acute, partB: diff },
        nextStepPrompt: `Subtract ${acute}° from 90°.`,
        hint: `90 − ${acute} = ${diff}°.`,
        diagnoseMisconception: () => 'confused-acute-obtuse',
      });
    },
  },
  {
    id: '4.g.1-parallel-perp',
    title: 'Parallel & Perpendicular Lines',
    shortLabel: 'Parallel & Perp',
    standardCode: '4.G.A.1',
    description: 'Identify parallel and perpendicular lines in two-dimensional figures.',
    tutorTip: 'Parallel lines never meet; perpendicular lines meet at 90°.',
    detours: [
      makeDetour(
        '4.g.1-detour-perp',
        'confused-parallel-perpendicular',
        'Detour: Perpendicular Lines Form 90°',
        'Confused parallel with perpendicular angle measure',
        'Remember that perpendicular lines form a right (90°) corner.',
        '4.G.A.1',
        () => ({
          prompt: `Perpendicular lines intersect at what angle measure (in degrees)?`,
          expression: `perpendicular angle = ?°`,
          answer: 90,
          distractors: [180, 45, 60],
          minChoice: 10,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['square'] },
          nextStepPrompt: `A square corner is 90°.`,
          hint: `90°.`,
        })
      ),
    ],
    generateProblem: () => {
      const shapes = [
        { name: 'rectangle', parallelPairs: 2 },
        { name: 'trapezoid (one pair parallel)', parallelPairs: 1 },
        { name: 'regular hexagon', parallelPairs: 3 },
      ];
      const s = pickRandom(shapes);
      return makeProblem({
        standardCode: '4.G.A.1',
        prompt: `How many pairs of parallel sides does a ${s.name} have?`,
        expression: `parallel pairs(${s.name}) = ?`,
        answer: s.parallelPairs,
        distractors: [0, 4, s.parallelPairs + 1],
        minChoice: 0,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: [s.name] },
        nextStepPrompt: `Count pairs of opposite sides that never cross.`,
        hint: `${s.parallelPairs} pair(s).`,
        diagnoseMisconception: () => 'confused-parallel-perpendicular',
      });
    },
  },
  {
    id: '4.g.2-classify-2d',
    title: 'Classify 2D Shapes by Lines & Angles',
    shortLabel: 'Classify 2D',
    standardCode: '4.G.A.2',
    description: 'Classify two-dimensional figures based on parallel/perpendicular lines and angles.',
    tutorTip: 'Parallelograms have 2 pairs of parallel sides.',
    detours: [
      makeDetour(
        '4.g.2-detour-class',
        'missed-angle-sum-property',
        'Detour: Right Angles in a Square',
        'Miscounted perpendicular intersections in a square',
        'Count all 4 right-angle corners of a square.',
        '4.G.A.2',
        () => ({
          prompt: `How many pairs of perpendicular sides meet at the 4 corners of a square?`,
          expression: `square right corners = ?`,
          answer: 4,
          distractors: [2, 1, 8],
          minChoice: 1,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['square'] },
          nextStepPrompt: `Count the 4 square corners.`,
          hint: `4.`,
        })
      ),
    ],
    generateProblem: () => {
      const count = randInt(2, 4);
      const ans = count * 2;
      return makeProblem({
        standardCode: '4.G.A.2',
        prompt: `Each parallelogram has 2 pairs of parallel sides. How many pairs of parallel sides are in ${count} parallelograms total?`,
        expression: `${count} × 2 = ?`,
        answer: ans,
        distractors: [count * 4, count + 2, ans + 2],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['parallelogram'] },
        nextStepPrompt: `Multiply ${count} × 2.`,
        hint: `${count} × 2 = ${ans} pairs.`,
        diagnoseMisconception: () => 'missed-angle-sum-property',
      });
    },
  },
  {
    id: '4.g.2-right-triangles',
    title: 'Right Triangles',
    shortLabel: 'Right Triangles',
    standardCode: '4.G.A.2',
    description: 'Recognize right triangles as a category and find acute angles.',
    tutorTip: 'In a right triangle, the two acute angles always add up to 90°!',
    detours: [
      makeDetour(
        '4.g.2-detour-rtri',
        'thought-triangle-has-two-right-angles',
        'Detour: At Most One Right Angle',
        'Thought a triangle could have more than one 90° angle',
        'Since 90° + 90° = 180°, there would be 0° left for a third angle!',
        '4.G.A.2',
        () => ({
          prompt: `How many right (90°) angles can a single triangle have?`,
          expression: `max right angles = ?`,
          answer: 1,
          distractors: [2, 3, 0],
          minChoice: 0,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['right triangle'] },
          nextStepPrompt: `Triangle angles sum to 180°.`,
          hint: `At most 1 right angle.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = randInt(25, 65);
      const b = 90 - a;
      return makeProblem({
        standardCode: '4.G.A.2',
        prompt: `A right triangle has one 90° angle and one ${a}° angle. What is the third angle?`,
        expression: `90° − ${a}° = ?`,
        answer: b,
        distractors: [180 - a, a, b + 10],
        minChoice: 1,
        visualModel: 'number-bond',
        visualData: { whole: 90, partA: a, partB: b },
        nextStepPrompt: `Subtract ${a}° from 90°.`,
        hint: `90 − ${a} = ${b}°.`,
        diagnoseMisconception: () => 'thought-triangle-has-two-right-angles',
      });
    },
  },
  {
    id: '4.g.3-line-symmetry',
    title: 'Identify Line-Symmetric Figures',
    shortLabel: 'Line Symmetry',
    standardCode: '4.G.A.3',
    description: 'Recognize a line of symmetry for a 2D figure as a fold line creating matching halves.',
    tutorTip: 'A fold line only counts as symmetry if both halves match exactly!',
    detours: [
      makeDetour(
        '4.g.3-detour-sym',
        'counted-diagonals-of-rectangle',
        'Detour: Rectangle Has 2 Lines of Symmetry',
        'Counted diagonals of a non-square rectangle as symmetry lines',
        'Notice that folding a rectangle diagonally does not align corners.',
        '4.G.A.3',
        () => ({
          prompt: `How many lines of symmetry does a non-square rectangle have?`,
          expression: `symmetry(rectangle) = ?`,
          answer: 2,
          distractors: [4, 1, 0],
          minChoice: 0,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['rectangle'] },
          nextStepPrompt: `Only vertical and horizontal midlines fold evenly.`,
          hint: `2 lines of symmetry.`,
        })
      ),
    ],
    generateProblem: () => {
      const shapes = [
        { name: 'non-square rectangle', lines: 2 },
        { name: 'square', lines: 4 },
        { name: 'isosceles triangle (non-equilateral)', lines: 1 },
      ];
      const s = pickRandom(shapes);
      return makeProblem({
        standardCode: '4.G.A.3',
        prompt: `How many lines of symmetry does a ${s.name} have?`,
        expression: `symmetry(${s.name}) = ?`,
        answer: s.lines,
        distractors: [0, 3, s.lines + 2],
        minChoice: 0,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: [s.name] },
        nextStepPrompt: `Count fold lines that create identical halves.`,
        hint: `${s.lines} line(s) of symmetry.`,
        diagnoseMisconception: () => 'counted-diagonals-of-rectangle',
      });
    },
  },
  {
    id: '4.g.3-count-symmetry',
    title: 'Lines of Symmetry in Regular Polygons',
    shortLabel: 'Regular Symmetry',
    standardCode: '4.G.A.3',
    description: 'Draw and count lines of symmetry in regular polygons.',
    tutorTip: 'A regular polygon with n equal sides has n lines of symmetry!',
    detours: [
      makeDetour(
        '4.g.3-detour-reg',
        'underestimated-regular-symmetry',
        'Detour: Regular Polygon Symmetry = Sides',
        'Underestimated lines of symmetry in a regular polygon',
        'Match the number of symmetry lines to the number of equal sides.',
        '4.G.A.3',
        () => ({
          prompt: `A regular pentagon has 5 equal sides. How many lines of symmetry does it have?`,
          expression: `symmetry(pentagon) = ?`,
          answer: 5,
          distractors: [1, 2, 10],
          minChoice: 1,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['pentagon'] },
          nextStepPrompt: `Each vertex to opposite midpoint is a symmetry line.`,
          hint: `5 lines of symmetry.`,
        })
      ),
    ],
    generateProblem: () => {
      const polys = [
        { name: 'equilateral triangle', sides: 3 },
        { name: 'square', sides: 4 },
        { name: 'regular pentagon', sides: 5 },
        { name: 'regular hexagon', sides: 6 },
      ];
      const p = pickRandom(polys);
      return makeProblem({
        standardCode: '4.G.A.3',
        prompt: `How many lines of symmetry does a ${p.name} have?`,
        expression: `symmetry(${p.name}) = ?`,
        answer: p.sides,
        distractors: [1, 2, p.sides * 2],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: [p.name] },
        nextStepPrompt: `Match symmetry lines to equal sides.`,
        hint: `${p.sides} lines of symmetry.`,
        diagnoseMisconception: () => 'underestimated-regular-symmetry',
      });
    },
  },
];

export const grade4Curriculum: GradeCurriculum = {
  grade: '4',
  label: 'Grade 4',
  shortLabel: 'G4',
  isActive: true,
  statusNote: 'Full MDE Grade 4 curriculum: 5 domains, 30 progressive lessons with detours.',
  domains: [
    {
      id: '4.OA',
      code: '4.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Multiplicative comparisons, multi-step remainders, factors, primes, and number patterns.',
      nodes: oaNodes,
    },
    {
      id: '4.NBT',
      code: '4.NBT',
      name: 'Number & Operations in Base Ten',
      description: '10× place value, rounding, fluent add/subtract, area-model multiplication, and quotients.',
      nodes: nbtNodes,
    },
    {
      id: '4.NF',
      code: '4.NF',
      name: 'Fractions',
      description: 'Equivalent fractions, benchmark comparisons, like-denominator operations, and tenths/hundredths decimals.',
      nodes: nfNodes,
    },
    {
      id: '4.MD',
      code: '4.MD',
      name: 'Measurement & Data',
      description: 'Unit conversions, area/perimeter formulas, fractional line plots, and additive angle measures.',
      nodes: mdNodes,
    },
    {
      id: '4.G',
      code: '4.G',
      name: 'Geometry',
      description: 'Points, lines, rays, parallel/perpendicular lines, right triangles, and line symmetry.',
      nodes: gNodes,
    },
  ],
};
