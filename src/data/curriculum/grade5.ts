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
        label: 'Split & Group',
        explanation: spec.splitExp ?? 'Decompose into place-value or grouped parts.',
        transformedExpression: spec.splitExpr ?? spec.expression,
      },
      MAKE_10: {
        label: 'Powers of 10 / 100',
        explanation: spec.make10Exp ?? 'Use powers of 10 or benchmark wholes.',
        transformedExpression: spec.make10Expr ?? spec.expression,
      },
      FRIENDLY_CHUNKS: {
        label: 'Friendly Chunks',
        explanation: spec.chunksExp ?? 'Use known facts and step-by-step reasoning.',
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
// 5.OA — Operations & Algebraic Thinking (6 nodes)
// =============================================================================
const oaNodes: CurriculumNode[] = [
  {
    id: '5.oa.1-parentheses',
    title: 'Parentheses & Grouping Symbols',
    shortLabel: 'Parentheses',
    standardCode: '5.OA.A.1',
    description: 'Use parentheses, brackets, or braces in numerical expressions and evaluate them.',
    tutorTip: 'Always evaluate what is inside parentheses FIRST!',
    detours: [
      makeDetour(
        '5.oa.1-detour-parens',
        'ignored-parentheses',
        'Detour: Evaluate Inside Parentheses First',
        'Ignored parentheses and multiplied before adding',
        'Compute the grouped sum inside parentheses before multiplying.',
        '5.OA.A.1',
        () => {
          const a = randInt(3, 6);
          const b = randInt(2, 5);
          const c = randInt(2, 4);
          const ans = (a + b) * c;
          return {
            prompt: `Evaluate (${a} + ${b}) × ${c}`,
            expression: `(${a} + ${b}) × ${c} = ?`,
            answer: ans,
            distractors: [a + b * c, ans - c, a * c + b],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Groups', parts: c, partValue: `${a}+${b}` } },
            nextStepPrompt: `First add ${a} + ${b} = ${a + b}, then × ${c}.`,
            hint: `${a + b} × ${c} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(4, 9);
      const b = randInt(2, 6);
      const c = randInt(2, 5);
      const ans = c * (a + b);
      return makeProblem({
        standardCode: '5.OA.A.1',
        prompt: `Evaluate ${c} × (${a} + ${b})`,
        expression: `${c} × (${a} + ${b}) = ?`,
        answer: ans,
        distractors: [c * a + b, ans - b, ans + c],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Total', parts: c, partValue: String(a + b) } },
        nextStepPrompt: `Compute (${a} + ${b}) first, then multiply by ${c}.`,
        hint: `${c} × ${a + b} = ${ans}.`,
        diagnoseMisconception: () => 'ignored-parentheses',
      });
    },
  },
  {
    id: '5.oa.1-order-of-operations',
    title: 'Order of Operations',
    shortLabel: 'Order of Ops',
    standardCode: '5.OA.A.1',
    description: 'Evaluate multi-operation expressions with multiplication before addition.',
    tutorTip: 'Multiply/divide before adding/subtracting!',
    detours: [
      makeDetour(
        '5.oa.1-detour-left-right',
        'did-addition-before-mult',
        'Detour: Multiply Before Adding',
        'Added left-to-right before multiplying',
        'Do multiplication before addition when there are no parentheses.',
        '5.OA.A.1',
        () => {
          const a = randInt(3, 8);
          const b = randInt(2, 5);
          const c = randInt(3, 6);
          const ans = a + b * c;
          return {
            prompt: `Evaluate ${a} + ${b} × ${c}`,
            expression: `${a} + ${b} × ${c} = ?`,
            answer: ans,
            distractors: [(a + b) * c, a + b + c, ans + b],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a, b: b * c, target: ans },
            nextStepPrompt: `Compute ${b} × ${c} = ${b * c} first.`,
            hint: `${a} + ${b * c} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(5, 12);
      const b = randInt(3, 6);
      const c = randInt(2, 5);
      const ans = a + b * c;
      return makeProblem({
        standardCode: '5.OA.A.1',
        prompt: `Evaluate ${a} + ${b} × ${c}`,
        expression: `${a} + ${b} × ${c} = ?`,
        answer: ans,
        distractors: [(a + b) * c, a * b + c, ans - 2],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a, b: b * c, target: ans },
        nextStepPrompt: `Multiply ${b} × ${c} before adding ${a}.`,
        hint: `${a} + ${b * c} = ${ans}.`,
        diagnoseMisconception: () => 'did-addition-before-mult',
      });
    },
  },
  {
    id: '5.oa.2-write-expressions',
    title: 'Write & Interpret Expressions',
    shortLabel: 'Write Expr',
    standardCode: '5.OA.A.2',
    description: 'Write simple expressions that record calculations with numbers.',
    tutorTip: '"k times the sum of a and b" needs parentheses: k × (a + b).',
    detours: [
      makeDetour(
        '5.oa.2-detour-phrase',
        'translated-words-wrong-order',
        'Detour: Add First, Then Multiply',
        'Forgot parentheses when translating "times the sum of"',
        'Group the sum in parentheses before multiplying.',
        '5.OA.A.2',
        () => {
          const x = randInt(4, 9);
          const y = randInt(2, 6);
          const ans = 2 * (x + y);
          return {
            prompt: `Evaluate "double the sum of ${x} and ${y}".`,
            expression: `2 × (${x} + ${y}) = ?`,
            answer: ans,
            distractors: [2 * x + y, x + y, ans + 2],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Double Sum', parts: 2, partValue: String(x + y) } },
            nextStepPrompt: `Find ${x} + ${y}, then double it.`,
            hint: `2 × ${x + y} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(5, 10);
      const b = randInt(3, 7);
      const k = randInt(3, 5);
      const ans = k * (a + b);
      return makeProblem({
        standardCode: '5.OA.A.2',
        prompt: `What is the value of "${k} times the sum of ${a} and ${b}"?`,
        expression: `${k} × (${a} + ${b}) = ?`,
        answer: ans,
        distractors: [k * a + b, a + k * b, ans - k],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Expression', parts: k, partValue: String(a + b) } },
        nextStepPrompt: `Add ${a} + ${b}, then multiply by ${k}.`,
        hint: `${k} × ${a + b} = ${ans}.`,
        diagnoseMisconception: () => 'translated-words-wrong-order',
      });
    },
  },
  {
    id: '5.oa.2-double-half',
    title: 'Compare Expressions Without Calculating',
    shortLabel: 'Scaling Expr',
    standardCode: '5.OA.A.2',
    description: 'Interpret numerical expressions as scaling without always evaluating.',
    tutorTip: 'Look at the multiplier outside the parentheses to see the scale factor!',
    detours: [
      makeDetour(
        '5.oa.2-detour-scale',
        'missed-scaling-factor',
        'Detour: Factor Shows How Many Times Greater',
        'Evaluated or guessed instead of reading the scaling factor',
        'Compare k × (expression) to (expression).',
        '5.OA.A.2',
        () => {
          const scale = randInt(3, 6);
          return {
            prompt: `How many times as large is ${scale} × (245 + 89) compared to (245 + 89)?`,
            expression: `${scale} × (245+89) vs (245+89)`,
            answer: scale,
            distractors: [scale + 1, 245, 89],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Scaled', parts: scale, partValue: 'A' }, tapeB: { label: 'Base', parts: 1, partValue: 'A' } },
            nextStepPrompt: `Read the multiplier in front of (245 + 89).`,
            hint: `${scale} times as large.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const k = randInt(4, 9);
      const a = randInt(12, 30);
      const b = randInt(10, 25);
      return makeProblem({
        standardCode: '5.OA.A.2',
        prompt: `How many times as large is ${k} × (${a} + ${b}) as (${a} + ${b})?`,
        expression: `${k} × (${a}+${b}) ÷ (${a}+${b}) = ?`,
        answer: k,
        distractors: [a + b, k + 1, k * 2],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Scaled', parts: k, partValue: `${a}+${b}` } },
        nextStepPrompt: `Both share (${a} + ${b}). Look at the factor in front.`,
        hint: `It is ${k} times as large.`,
        diagnoseMisconception: () => 'missed-scaling-factor',
      });
    },
  },
  {
    id: '5.oa.3-two-patterns',
    title: 'Corresponding Terms in Two Patterns',
    shortLabel: 'Two Patterns',
    standardCode: '5.OA.B.3',
    description: 'Generate two numerical patterns using two given rules and identify relationships.',
    tutorTip: 'Compare corresponding terms at the exact same step position.',
    detours: [
      makeDetour(
        '5.oa.3-detour-pat',
        'off-by-one-term',
        'Detour: Match Term Positions',
        'Used wrong term position when comparing two patterns',
        'Compare Pattern X and Pattern Y at the same step.',
        '5.OA.B.3',
        () => ({
          prompt: `Pattern X (+3): 0, 3, 6, 9. Pattern Y (+6): 0, 6, 12, ?`,
          expression: `12 + 6 = ?`,
          answer: 18,
          distractors: [15, 24, 12],
          minChoice: 1,
          visualModel: 'number-line',
          visualData: { min: 0, max: 24, start: 12, target: 18 },
          nextStepPrompt: `Add 6 to 12 (or double 9).`,
          hint: `18.`,
        })
      ),
    ],
    generateProblem: () => {
      const stepA = randInt(2, 4);
      const mult = randInt(2, 3);
      const stepB = stepA * mult;
      const idx = 4;
      const termA = idx * stepA;
      const termB = idx * stepB;
      return makeProblem({
        standardCode: '5.OA.B.3',
        prompt: `Rule X: start at 0, add ${stepA}. Rule Y: start at 0, add ${stepB}. When Pattern X reaches ${termA}, what is Pattern Y?`,
        expression: `X=${termA} → Y=?`,
        answer: termB,
        distractors: [termA, termB - stepB, termB + stepA],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: 0, max: termB + stepB, start: termA, target: termB },
        nextStepPrompt: `Pattern Y is ${mult} times Pattern X.`,
        hint: `${mult} × ${termA} = ${termB}.`,
        diagnoseMisconception: () => 'off-by-one-term',
      });
    },
  },
  {
    id: '5.oa.3-ordered-pairs',
    title: 'Graph Pattern Ordered Pairs',
    shortLabel: 'Pattern Pairs',
    standardCode: '5.OA.B.3',
    description: 'Form ordered pairs from two patterns and graph them.',
    tutorTip: 'In (x, y), apply the multiplier rule to x to find y.',
    detours: [
      makeDetour(
        '5.oa.3-detour-coord',
        'swapped-x-and-y',
        'Detour: Ordered Pair is (X, Y)',
        'Confused x and y coordinates in an ordered pair',
        'Read x first, then compute y.',
        '5.OA.B.3',
        () => ({
          prompt: `If y = 3 × x and x = 3, what is the y-coordinate of (3, y)?`,
          expression: `y = 3 × 3`,
          answer: 9,
          distractors: [3, 6, 12],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 3, y: 9, label: '(3, 9)' }] },
          nextStepPrompt: `Multiply 3 × 3.`,
          hint: `y = 9.`,
        })
      ),
    ],
    generateProblem: () => {
      const k = randInt(2, 4);
      const x = randInt(2, 4);
      const y = k * x;
      return makeProblem({
        standardCode: '5.OA.B.3',
        prompt: `Ordered pairs follow y = ${k} × x: (1, ${k}), (2, ${2 * k}), (${x}, ?). Find y.`,
        expression: `(${x}, ?) with y = ${k}x`,
        answer: y,
        distractors: [x + k, y + k, Math.max(1, y - k)],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 1, y: k }, { x: 2, y: 2 * k }, { x, y, label: `(${x},?)` }] },
        nextStepPrompt: `Multiply x = ${x} by ${k}.`,
        hint: `${k} × ${x} = ${y}.`,
        diagnoseMisconception: () => 'swapped-x-and-y',
      });
    },
  },
];

// =============================================================================
// 5.NBT — Number & Operations in Base Ten (6 nodes)
// =============================================================================
const nbtNodes: CurriculumNode[] = [
  {
    id: '5.nbt.2-powers-of-10',
    title: 'Powers of 10 & Decimal Shifts',
    shortLabel: 'Powers of 10',
    standardCode: '5.NBT.A.2',
    description: 'Explain patterns in zeros when multiplying by powers of 10.',
    tutorTip: '10^n means 10 multiplied by itself n times (1 followed by n zeros).',
    detours: [
      makeDetour(
        '5.nbt.2-detour-pow10',
        'multiplied-by-exponent-instead',
        'Detour: 10² = 10 × 10 = 100',
        'Multiplied by 20 instead of 10² = 100',
        'Use base-10 blocks to see 10² is 100.',
        '5.NBT.A.2',
        () => {
          const n = randInt(3, 9);
          return {
            prompt: `${n} × 10² = ?`,
            expression: `${n} × 10² = ?`,
            answer: n * 100,
            distractors: [n * 20, n * 10, n * 1000],
            minChoice: 10,
            visualModel: 'base-10',
            visualData: { hundreds: n, tens: 0, ones: 0 },
            nextStepPrompt: `10² = 100, so multiply ${n} × 100.`,
            hint: `${n} × 100 = ${n * 100}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const n = randInt(4, 9);
      const exp = pickRandom([2, 3]);
      const pow = exp === 2 ? 100 : 1000;
      const ans = n * pow;
      return makeProblem({
        standardCode: '5.NBT.A.2',
        prompt: `Evaluate ${n} × 10^${exp}.`,
        expression: `${n} × 10^${exp} = ?`,
        answer: ans,
        distractors: [n * exp * 10, n * 10, ans / 10],
        minChoice: 10,
        visualModel: 'base-10',
        visualData: { hundreds: exp === 2 ? n : 0, tens: 0, ones: 0 },
        nextStepPrompt: `10^${exp} = ${pow}. Multiply ${n} × ${pow}.`,
        hint: `${n} × ${pow} = ${ans}.`,
        diagnoseMisconception: () => 'multiplied-by-exponent-instead',
      });
    },
  },
  {
    id: '5.nbt.4-round-decimals',
    title: 'Round Decimals (Tenths & Whole)',
    shortLabel: 'Round Decimals',
    standardCode: '5.NBT.A.4',
    description: 'Use place value understanding to round decimals to any place.',
    tutorTip: 'Look at the tenths digit: .50 or above rounds up!',
    detours: [
      makeDetour(
        '5.nbt.4-detour-dec',
        'rounded-wrong-decimal-direction',
        'Detour: Compare to .50 Midpoint',
        'Rounded decimal in the wrong direction',
        'Locate the decimal on a number line between two whole numbers.',
        '5.NBT.A.4',
        () => {
          const whole = randInt(3, 8);
          const dec = pickRandom([28, 64, 81]);
          const ans = dec >= 50 ? whole + 1 : whole;
          return {
            prompt: `Round ${whole}.${dec} to the nearest whole number.`,
            expression: `round(${whole}.${dec}) = ?`,
            answer: ans,
            distractors: [dec >= 50 ? whole : whole + 1, whole + 2, Math.max(0, whole - 1)],
            visualModel: 'number-line',
            visualData: { min: whole * 100, max: (whole + 1) * 100, start: whole * 100 + dec, target: ans * 100 },
            nextStepPrompt: `Compare ${whole}.${dec} to ${whole}.50.`,
            hint: `Rounds to ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const whole = randInt(4, 15);
      const tenths = randInt(1, 9);
      const hundredths = randInt(1, 9);
      const ans = tenths >= 5 ? whole + 1 : whole;
      const wrong = tenths >= 5 ? whole : whole + 1;
      return makeProblem({
        standardCode: '5.NBT.A.4',
        prompt: `Round ${whole}.${tenths}${hundredths} to the nearest whole number.`,
        expression: `round(${whole}.${tenths}${hundredths}) = ?`,
        answer: ans,
        distractors: [wrong, ans + 1, Math.max(0, ans - 1)],
        visualModel: 'number-line',
        visualData: { min: whole * 10, max: (whole + 1) * 10, start: whole * 10 + tenths, target: ans * 10 },
        nextStepPrompt: `Check tenths digit ${tenths}.`,
        hint: `${tenths} >= 5 rounds up to ${whole + 1}; otherwise ${whole}.`,
        diagnoseMisconception: () => 'rounded-wrong-decimal-direction',
      });
    },
  },
  {
    id: '5.nbt.5-mult-standard',
    title: 'Multi-Digit Multiplication',
    shortLabel: 'Multi-Digit ×',
    standardCode: '5.NBT.B.5',
    description: 'Fluently multiply multi-digit whole numbers using the standard algorithm.',
    tutorTip: 'Break the second factor into tens + ones and add both products.',
    detours: [
      makeDetour(
        '5.nbt.5-detour-place',
        'forgot-placeholder-zero',
        'Detour: Keep the Tens Placeholder Zero',
        'Forgot the placeholder zero when multiplying by the tens digit',
        'Multiply by the tens value (e.g. 10), not just 1.',
        '5.NBT.B.5',
        () => {
          const a = randInt(12, 18);
          const b = randInt(12, 16);
          const ans = a * b;
          return {
            prompt: `Multiply ${a} × ${b}.`,
            expression: `${a} × ${b} = ?`,
            answer: ans,
            distractors: [a * (b % 10) + a * Math.floor(b / 10), ans - 20, ans + 20],
            minChoice: 10,
            visualModel: 'array-grid',
            visualData: { rows: a, cols: b },
            nextStepPrompt: `(${a} × 10) + (${a} × ${b % 10}).`,
            hint: `${a * 10} + ${a * (b % 10)} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(23, 48);
      const b = randInt(12, 24);
      const ans = a * b;
      const tensPart = Math.floor(b / 10) * 10;
      const onesPart = b % 10;
      return makeProblem({
        standardCode: '5.NBT.B.5',
        prompt: `Multiply ${a} × ${b}.`,
        expression: `${a} × ${b} = ?`,
        answer: ans,
        distractors: [ans - 10, ans + 10, a * onesPart + a * Math.floor(b / 10)],
        minChoice: 10,
        visualModel: 'array-grid',
        visualData: { rows: 10, cols: 10 },
        nextStepPrompt: `Compute (${a} × ${tensPart}) + (${a} × ${onesPart}).`,
        hint: `${a * tensPart} + ${a * onesPart} = ${ans}.`,
        splitExpr: `(${a} × ${tensPart}) + (${a} × ${onesPart})`,
        diagnoseMisconception: () => 'forgot-placeholder-zero',
      });
    },
  },
  {
    id: '5.nbt.6-div-2digit',
    title: 'Divide by 2-Digit Divisors',
    shortLabel: '2-Digit ÷',
    standardCode: '5.NBT.B.6',
    description: 'Find whole-number quotients with up to four-digit dividends and two-digit divisors.',
    tutorTip: 'Subtract 10× the divisor first, then divide what remains!',
    detours: [
      makeDetour(
        '5.nbt.6-detour-est',
        'divisor-estimation-error',
        'Detour: Friendly Multiples of Divisor',
        'Estimated quotient incorrectly for a 2-digit divisor',
        'Pull out 10× the divisor as a friendly chunk.',
        '5.NBT.B.6',
        () => {
          const d = pickRandom([12, 15, 20]);
          const q = randInt(11, 18);
          const total = d * q;
          return {
            prompt: `Divide ${total} ÷ ${d}.`,
            expression: `${total} ÷ ${d} = ?`,
            answer: q,
            distractors: [q + 10, Math.max(1, q - 2), q + 2],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: String(total), parts: 2, partValue: `${d * 10} | ${total - d * 10}` } },
            nextStepPrompt: `Take out ${d * 10} (= 10 groups of ${d}) first.`,
            hint: `10 + ${(total - d * 10) / d} = ${q}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const d = pickRandom([12, 14, 15, 25]);
      const q = randInt(12, 24);
      const total = d * q;
      return makeProblem({
        standardCode: '5.NBT.B.6',
        prompt: `Divide ${total} ÷ ${d}.`,
        expression: `${total} ÷ ${d} = ?`,
        answer: q,
        distractors: [q + 10, Math.max(1, q - 5), q + 3],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: String(total), parts: 2, partValue: `${d * 10} | ${total - d * 10}` } },
        nextStepPrompt: `Think: ${d} × 10 = ${d * 10}. Subtract and continue.`,
        hint: `${total} ÷ ${d} = ${q}.`,
        diagnoseMisconception: () => 'divisor-estimation-error',
      });
    },
  },
  {
    id: '5.nbt.7-add-sub-decimals',
    title: 'Add & Subtract Decimals (Cents)',
    shortLabel: '+/− Decimals',
    standardCode: '5.NBT.B.7',
    description: 'Add and subtract decimals to hundredths using concrete models and place value.',
    tutorTip: 'Line up tenths with tenths and hundredths with hundredths!',
    detours: [
      makeDetour(
        '5.nbt.7-detour-align',
        'misaligned-decimal-points',
        'Detour: Align Place Values',
        'Misaligned tenths and hundredths when adding decimals',
        'Convert to tenths or cents so place values line up cleanly.',
        '5.NBT.B.7',
        () => {
          const a = randInt(12, 35);
          const b = randInt(11, 28);
          const ans = a + b;
          return {
            prompt: `How many tenths in total: ${a / 10} + ${b / 10}? (Answer in tenths)`,
            expression: `${a / 10} + ${b / 10} = ? tenths`,
            answer: ans,
            distractors: [ans + 10, Math.max(1, ans - 10), a],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: 0, max: 70, start: a, target: ans },
            nextStepPrompt: `Add ${a} tenths + ${b} tenths.`,
            hint: `${a} + ${b} = ${ans} tenths.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const aCents = randInt(125, 345);
      const bCents = randInt(110, 240);
      const totalCents = aCents + bCents;
      return makeProblem({
        standardCode: '5.NBT.B.7',
        prompt: `\$${(aCents / 100).toFixed(2)} + \$${(bCents / 100).toFixed(2)} = ? cents total`,
        expression: `${aCents}¢ + ${bCents}¢ = ?¢`,
        answer: totalCents,
        distractors: [totalCents - 100, totalCents + 10, totalCents - 10],
        minChoice: 10,
        visualModel: 'number-line',
        visualData: { min: aCents, max: totalCents + 50, start: aCents, target: totalCents },
        nextStepPrompt: `Add ${aCents}¢ + ${bCents}¢.`,
        hint: `${totalCents} cents (\$${(totalCents / 100).toFixed(2)}).`,
        diagnoseMisconception: () => 'misaligned-decimal-points',
      });
    },
  },
  {
    id: '5.nbt.7-mult-div-decimals',
    title: 'Multiply & Divide Decimals',
    shortLabel: '×/÷ Decimals',
    standardCode: '5.NBT.B.7',
    description: 'Multiply and divide decimals to hundredths using place value reasoning.',
    tutorTip: 'Multiply in cents/tenths, then keep track of the decimal place.',
    detours: [
      makeDetour(
        '5.nbt.7-detour-dec-mult',
        'wrong-decimal-scale',
        'Detour: Count Tenths or Cents',
        'Misplaced decimal point when multiplying a decimal',
        'Use repeated equal groups of tenths.',
        '5.NBT.B.7',
        () => {
          const w = randInt(3, 6);
          const t = randInt(2, 5);
          const ansTenths = w * t;
          return {
            prompt: `${w} × 0.${t} = ? tenths (e.g., 1.2 = 12 tenths)`,
            expression: `${w} × 0.${t} = ? tenths`,
            answer: ansTenths,
            distractors: [w + t, ansTenths * 10, Math.max(1, ansTenths - t)],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: w, cols: t },
            nextStepPrompt: `${w} groups of ${t} tenths.`,
            hint: `${w} × ${t} = ${ansTenths} tenths.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const w = randInt(4, 9);
      const priceCents = pickRandom([25, 50, 75, 120]);
      const ansCents = w * priceCents;
      return makeProblem({
        standardCode: '5.NBT.B.7',
        prompt: `${w} stickers each cost \$${(priceCents / 100).toFixed(2)}. Total cost in cents?`,
        expression: `${w} × ${priceCents}¢ = ?¢`,
        answer: ansCents,
        distractors: [ansCents / 10, ansCents + priceCents, ansCents - priceCents],
        minChoice: 10,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Total ¢', parts: w, partValue: String(priceCents) } },
        nextStepPrompt: `Multiply ${w} × ${priceCents} cents.`,
        hint: `${w} × ${priceCents} = ${ansCents} cents.`,
        diagnoseMisconception: () => 'wrong-decimal-scale',
      });
    },
  },
];

// =============================================================================
// 5.NF — Fractions (6 nodes)
// =============================================================================
const nfNodes: CurriculumNode[] = [
  {
    id: '5.nf.1-unlike-add',
    title: 'Add Unlike Denominators',
    shortLabel: '+ Unlike Denom',
    standardCode: '5.NF.A.1',
    description: 'Add fractions with unlike denominators using equivalent fractions.',
    tutorTip: 'Find a common denominator BEFORE adding numerators!',
    detours: [
      makeDetour(
        '5.nf.1-detour-add',
        'added-numerators-and-denoms',
        'Detour: Find a Common Denominator First',
        'Added numerators and denominators directly (e.g., 1/2 + 1/4 = 2/6)',
        'Rewrite 1/2 as 2/4 so both fractions share denominator 4.',
        '5.NF.A.1',
        () => ({
          prompt: `1/2 + 1/4 = ?/4. What is the numerator?`,
          expression: `1/2 + 1/4 = ?/4`,
          answer: 3,
          distractors: [2, 6, 4],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `Convert 1/2 to 2/4, then add 2/4 + 1/4.`,
          hint: `2 + 1 = 3 fourths.`,
        })
      ),
    ],
    generateProblem: () => {
      const cases = [
        { n1: 1, d1: 2, n2: 1, d2: 6, lcd: 6, ans: 4 },
        { n1: 1, d1: 3, n2: 1, d2: 6, lcd: 6, ans: 3 },
        { n1: 1, d1: 4, n2: 3, d2: 8, lcd: 8, ans: 5 },
        { n1: 2, d1: 3, n2: 1, d2: 6, lcd: 6, ans: 5 },
      ];
      const c = pickRandom(cases);
      return makeProblem({
        standardCode: '5.NF.A.1',
        prompt: `Add ${c.n1}/${c.d1} + ${c.n2}/${c.d2} = ?/${c.lcd}. Enter the numerator.`,
        expression: `${c.n1}/${c.d1} + ${c.n2}/${c.d2} = ?/${c.lcd}`,
        answer: c.ans,
        distractors: [c.n1 + c.n2, c.d1 + c.d2, c.ans + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: c.ans, denominator: c.lcd, shape: 'rectangle' },
        nextStepPrompt: `Convert ${c.n1}/${c.d1} to /${c.lcd}, then add.`,
        hint: `Numerator is ${c.ans}.`,
        diagnoseMisconception: () => 'added-numerators-and-denoms',
      });
    },
  },
  {
    id: '5.nf.1-unlike-sub',
    title: 'Subtract Unlike Denominators',
    shortLabel: '− Unlike Denom',
    standardCode: '5.NF.A.1',
    description: 'Subtract fractions with unlike denominators using equivalent fractions.',
    tutorTip: 'Convert to a common denominator, then subtract numerators.',
    detours: [
      makeDetour(
        '5.nf.1-detour-sub',
        'subtracted-denoms',
        'Detour: Common Denominator Before Subtracting',
        'Subtracted denominators directly instead of finding a common denominator',
        'Convert 3/4 to 6/8 before subtracting 1/8.',
        '5.NF.A.1',
        () => ({
          prompt: `3/4 − 1/8 = ?/8. What is the numerator?`,
          expression: `3/4 − 1/8 = ?/8`,
          answer: 5,
          distractors: [2, 4, 7],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 5, denominator: 8, shape: 'rectangle' },
          nextStepPrompt: `Rewrite 3/4 as 6/8, then subtract 1/8.`,
          hint: `6 − 1 = 5.`,
        })
      ),
    ],
    generateProblem: () => {
      const cases = [
        { n1: 3, d1: 4, n2: 1, d2: 8, lcd: 8, ans: 5 },
        { n1: 5, d1: 6, n2: 1, d2: 3, lcd: 6, ans: 3 },
        { n1: 2, d1: 3, n2: 1, d2: 6, lcd: 6, ans: 3 },
        { n1: 7, d1: 8, n2: 1, d2: 4, lcd: 8, ans: 5 },
      ];
      const c = pickRandom(cases);
      return makeProblem({
        standardCode: '5.NF.A.1',
        prompt: `Subtract ${c.n1}/${c.d1} − ${c.n2}/${c.d2} = ?/${c.lcd}. Enter the numerator.`,
        expression: `${c.n1}/${c.d1} − ${c.n2}/${c.d2} = ?/${c.lcd}`,
        answer: c.ans,
        distractors: [Math.abs(c.n1 - c.n2), c.ans + 1, Math.max(1, c.ans - 1)],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: c.ans, denominator: c.lcd, shape: 'rectangle' },
        nextStepPrompt: `Write both with denominator ${c.lcd} and subtract.`,
        hint: `Numerator is ${c.ans}.`,
        diagnoseMisconception: () => 'subtracted-denoms',
      });
    },
  },
  {
    id: '5.nf.3-fraction-as-division',
    title: 'Fractions as Division (a ÷ b = a/b)',
    shortLabel: 'a ÷ b = a/b',
    standardCode: '5.NF.B.3',
    description: 'Interpret a fraction as division of the numerator by the denominator.',
    tutorTip: 'Sharing A items among B people gives A ÷ B = A/B each.',
    detours: [
      makeDetour(
        '5.nf.3-detour-div',
        'swapped-dividend-divisor',
        'Detour: Total Shared ÷ Number of People',
        'Swapped numerator and denominator when writing division as a fraction',
        'Put total items in the numerator and number of shares in the denominator.',
        '5.NF.B.3',
        () => ({
          prompt: `3 pizzas shared equally by 4 friends gives 3/? of a pizza each. What is the denominator?`,
          expression: `3 ÷ 4 = 3/?`,
          answer: 4,
          distractors: [3, 1, 7],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `3 ÷ 4 = 3/4.`,
          hint: `Denominator is 4.`,
        })
      ),
    ],
    generateProblem: () => {
      const friends = pickRandom([4, 5, 6]);
      const wholes = randInt(2, friends - 1);
      return makeProblem({
        standardCode: '5.NF.B.3',
        prompt: `${wholes} granola bars are shared equally among ${friends} hikers. Each gets ?/${friends} of a bar.`,
        expression: `${wholes} ÷ ${friends} = ?/${friends}`,
        answer: wholes,
        distractors: [friends, friends - wholes, wholes + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: wholes, denominator: friends, shape: 'rectangle' },
        nextStepPrompt: `Write ${wholes} ÷ ${friends} as a fraction.`,
        hint: `${wholes}/${friends}.`,
        diagnoseMisconception: () => 'swapped-dividend-divisor',
      });
    },
  },
  {
    id: '5.nf.4-mult-fractions',
    title: 'Multiply Two Fractions',
    shortLabel: 'Multiply Frac',
    standardCode: '5.NF.B.4',
    description: 'Multiply a fraction or whole number by a fraction and interpret via area models.',
    tutorTip: 'Multiply numerators across the top and denominators across the bottom.',
    detours: [
      makeDetour(
        '5.nf.4-detour-mult',
        'cross-multiplied-instead',
        'Detour: Top × Top, Bottom × Bottom',
        'Cross-multiplied or added numerators instead of multiplying across',
        'Shade an array of rows and columns to see (2/3) × (4/5).',
        '5.NF.B.4',
        () => ({
          prompt: `(2/3) × (4/5) = ?/15. What is the numerator?`,
          expression: `(2/3) × (4/5) = ?/15`,
          answer: 8,
          distractors: [6, 10, 12],
          minChoice: 1,
          visualModel: 'array-grid',
          visualData: { rows: 3, cols: 5 },
          nextStepPrompt: `Multiply 2 × 4.`,
          hint: `2 × 4 = 8.`,
        })
      ),
    ],
    generateProblem: () => {
      const n1 = randInt(1, 3);
      const d1 = randInt(n1 + 1, 5);
      const n2 = randInt(1, 3);
      const d2 = randInt(n2 + 1, 5);
      const ansN = n1 * n2;
      const ansD = d1 * d2;
      return makeProblem({
        standardCode: '5.NF.B.4',
        prompt: `Multiply (${n1}/${d1}) × (${n2}/${d2}) = ?/${ansD}. Enter the numerator.`,
        expression: `(${n1}/${d1}) × (${n2}/${d2}) = ?/${ansD}`,
        answer: ansN,
        distractors: [n1 + n2, n1 * d2, ansN + 1],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: d1, cols: d2 },
        nextStepPrompt: `Multiply ${n1} × ${n2}.`,
        hint: `${ansN}/${ansD}.`,
        diagnoseMisconception: () => 'cross-multiplied-instead',
      });
    },
  },
  {
    id: '5.nf.5-scaling',
    title: 'Multiplication as Scaling',
    shortLabel: 'Frac Scaling',
    standardCode: '5.NF.B.5',
    description: 'Compare the size of a product to the size of one factor.',
    tutorTip: 'Multiplying by a fraction less than 1 makes the result SMALLER than the starting number.',
    detours: [
      makeDetour(
        '5.nf.5-detour-scale',
        'assumed-multiplication-always-grows',
        'Detour: Multiplying by < 1 Shrinks',
        'Assumed multiplication always produces a larger number',
        'Take 1/2 of a number to see it shrinks.',
        '5.NF.B.5',
        () => {
          const n = randInt(4, 8) * 2;
          return {
            prompt: `What is (1/2) × ${n}?`,
            expression: `(1/2) × ${n} = ?`,
            answer: n / 2,
            distractors: [n * 2, n + 2, n],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: String(n), parts: 2, partValue: '?' } },
            nextStepPrompt: `Half of ${n}.`,
            hint: `${n} ÷ 2 = ${n / 2}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const mult = pickRandom([1, 2, 3]);
      const base = pickRandom([6, 9, 12]);
      const ans = (base * mult) / 3;
      return makeProblem({
        standardCode: '5.NF.B.5',
        prompt: `Calculate (${mult}/3) × ${base}.`,
        expression: `(${mult}/3) × ${base} = ?`,
        answer: ans,
        distractors: [base * mult, base + mult, ans + 3],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: String(base), parts: 3, partValue: String(base / 3) } },
        nextStepPrompt: `Find 1/3 of ${base} (= ${base / 3}), then multiply by ${mult}.`,
        hint: `${ans}.`,
        diagnoseMisconception: () => 'assumed-multiplication-always-grows',
      });
    },
  },
  {
    id: '5.nf.7-divide-unit-fractions',
    title: 'Divide Unit Fractions & Whole Numbers',
    shortLabel: '÷ Unit Frac',
    standardCode: '5.NF.B.7',
    description: 'Divide unit fractions by whole numbers and whole numbers by unit fractions.',
    tutorTip: 'Each whole contains d pieces of size 1/d, so W ÷ (1/d) = W × d.',
    detours: [
      makeDetour(
        '5.nf.7-detour-div',
        'divided-whole-by-denom',
        'Detour: How Many 1/b Fit Inside W?',
        'Divided whole by denominator instead of multiplying',
        'Count how many unit-fraction scoops fit in W cups.',
        '5.NF.B.7',
        () => {
          const w = randInt(2, 4);
          const d = pickRandom([3, 4, 5]);
          const ans = w * d;
          return {
            prompt: `How many 1/${d}-cup scoops are in ${w} cups?`,
            expression: `${w} ÷ (1/${d}) = ?`,
            answer: ans,
            distractors: [w + d, d, ans - 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: 1, denominator: d, shape: 'rectangle' },
            nextStepPrompt: `Each cup has ${d} scoops. Multiply ${w} × ${d}.`,
            hint: `${w} × ${d} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const w = randInt(2, 6);
      const d = pickRandom([2, 3, 4, 5]);
      const ans = w * d;
      return makeProblem({
        standardCode: '5.NF.B.7',
        prompt: `Evaluate ${w} ÷ (1/${d}).`,
        expression: `${w} ÷ (1/${d}) = ?`,
        answer: ans,
        distractors: [w + d, Math.max(1, Math.floor(w / d)), ans + d],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: 1, denominator: d, shape: 'rectangle' },
        nextStepPrompt: `Multiply ${w} × ${d}.`,
        hint: `${w} × ${d} = ${ans}.`,
        diagnoseMisconception: () => 'divided-whole-by-denom',
      });
    },
  },
];

// =============================================================================
// 5.MD — Measurement & Data (6 nodes)
// =============================================================================
const mdNodes: CurriculumNode[] = [
  {
    id: '5.md.1-convert-units',
    title: 'Multi-Step Unit Conversions',
    shortLabel: 'Unit Convert',
    standardCode: '5.MD.A.1',
    description: 'Convert among different-sized standard measurement units within a given system.',
    tutorTip: 'Step through intermediate units carefully (yards → feet → inches).',
    detours: [
      makeDetour(
        '5.md.1-detour-conv',
        'wrong-direction-conversion',
        'Detour: Smaller to Larger Divides',
        'Multiplied instead of dividing when converting cm to m',
        '100 cm = 1 m, so divide cm by 100.',
        '5.MD.A.1',
        () => {
          const cm = randInt(3, 8) * 100;
          return {
            prompt: `Convert ${cm} cm to meters. (100 cm = 1 m)`,
            expression: `${cm} cm = ? m`,
            answer: cm / 100,
            distractors: [cm * 100, cm / 10, cm - 100],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `${cm} cm`, parts: cm / 100, partValue: '100' } },
            nextStepPrompt: `Divide ${cm} by 100.`,
            hint: `${cm / 100} m.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const yds = randInt(3, 8);
      const inches = yds * 36;
      return makeProblem({
        standardCode: '5.MD.A.1',
        prompt: `Convert ${yds} yards to inches. (1 yd = 3 ft, 1 ft = 12 in)`,
        expression: `${yds} yd = ? in`,
        answer: inches,
        distractors: [yds * 12, yds * 3, inches + 12],
        minChoice: 12,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${yds} yd`, parts: yds, partValue: '36 in' } },
        nextStepPrompt: `${yds} × 3 = ${yds * 3} ft, then × 12 in.`,
        hint: `${yds} × 36 = ${inches} in.`,
        diagnoseMisconception: () => 'wrong-direction-conversion',
      });
    },
  },
  {
    id: '5.md.2-redistribute-line-plots',
    title: 'Redistribute Data on Line Plots',
    shortLabel: 'Fair Share Plot',
    standardCode: '5.MD.B.2',
    description: 'Use operations on fractions to redistribute measurements equally.',
    tutorTip: 'Sum all measurements first, then divide by the number of containers.',
    detours: [
      makeDetour(
        '5.md.2-detour-share',
        'forgot-to-divide-total',
        'Detour: Total ÷ Number of Containers',
        'Reported the total instead of the fair share per container',
        'Divide the total eighths or fourths by the number of beakers.',
        '5.MD.B.2',
        () => ({
          prompt: `4 beakers hold 12/4 cups total. Redistributed equally into 4 beakers, each gets ?/4 cup.`,
          expression: `(12/4) ÷ 4 = ?/4`,
          answer: 3,
          distractors: [12, 4, 2],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
          nextStepPrompt: `Divide 12 ÷ 4.`,
          hint: `3/4 cup each.`,
        })
      ),
    ],
    generateProblem: () => {
      const jars = pickRandom([3, 4]);
      const eachEighths = randInt(2, 5);
      const totalEighths = jars * eachEighths;
      return makeProblem({
        standardCode: '5.MD.B.2',
        prompt: `${jars} vials contain a total of ${totalEighths}/8 L. Poured equally into ${jars} vials, each gets ?/8 L.`,
        expression: `(${totalEighths}/8) ÷ ${jars} = ?/8`,
        answer: eachEighths,
        distractors: [totalEighths, jars, eachEighths + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: eachEighths, denominator: 8, shape: 'rectangle' },
        nextStepPrompt: `Divide ${totalEighths} eighths by ${jars}.`,
        hint: `${eachEighths}/8 L.`,
        diagnoseMisconception: () => 'forgot-to-divide-total',
      });
    },
  },
  {
    id: '5.md.3-unit-cubes',
    title: 'Volume with Unit Cubes',
    shortLabel: 'Unit Cubes',
    standardCode: '5.MD.C.3',
    description: 'Recognize volume as an attribute of 3D figures measured by packing unit cubes.',
    tutorTip: 'Volume = (cubes in 1 bottom layer) × (number of layers).',
    detours: [
      makeDetour(
        '5.md.3-detour-layers',
        'counted-only-one-layer',
        'Detour: Multiply Base Layer × Layers',
        'Only counted the bottom layer without multiplying by height layers',
        'Multiply the base layer count by the number of stacked layers.',
        '5.MD.C.3',
        () => {
          const base = randInt(6, 12);
          const layers = randInt(2, 4);
          return {
            prompt: `A box holds ${base} unit cubes on its bottom layer and has ${layers} identical layers. Total cubes?`,
            expression: `${base} × ${layers} = ?`,
            answer: base * layers,
            distractors: [base, base + layers, base * layers + base],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: layers, cols: base },
            nextStepPrompt: `Multiply ${base} × ${layers}.`,
            hint: `${base * layers} cubes.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const rows = randInt(2, 4);
      const cols = randInt(3, 5);
      const layers = randInt(2, 4);
      const base = rows * cols;
      const vol = base * layers;
      return makeProblem({
        standardCode: '5.MD.C.3',
        prompt: `A prism has a bottom layer of ${rows} × ${cols} = ${base} cubes and is ${layers} layers tall. Total volume?`,
        expression: `${base} × ${layers} = ?`,
        answer: vol,
        distractors: [base, base + layers, vol + base],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows, cols },
        nextStepPrompt: `Multiply ${base} × ${layers}.`,
        hint: `${vol} cubic units.`,
        diagnoseMisconception: () => 'counted-only-one-layer',
      });
    },
  },
  {
    id: '5.md.5-volume-lwh',
    title: 'Volume Formula V = l × w × h',
    shortLabel: 'V = l × w × h',
    standardCode: '5.MD.C.5b',
    description: 'Apply the formula V = l × w × h for right rectangular prisms.',
    tutorTip: 'Multiply all three dimensions together: length × width × height.',
    detours: [
      makeDetour(
        '5.md.5-detour-add',
        'added-dimensions-instead-of-multiplying',
        'Detour: Multiply All 3 Dimensions',
        'Added dimensions instead of multiplying l × w × h',
        'First multiply l × w, then multiply that area by h.',
        '5.MD.C.5b',
        () => {
          const l = randInt(3, 6);
          const w = randInt(2, 4);
          const h = randInt(2, 4);
          const vol = l * w * h;
          return {
            prompt: `Find the volume of a prism with l = ${l}, w = ${w}, h = ${h}.`,
            expression: `${l} × ${w} × ${h} = ?`,
            answer: vol,
            distractors: [l + w + h, l * w + h, vol - l],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: w, cols: l },
            nextStepPrompt: `${l} × ${w} = ${l * w}, then × ${h}.`,
            hint: `${vol}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const l = randInt(4, 8);
      const w = randInt(2, 5);
      const h = randInt(2, 5);
      const vol = l * w * h;
      return makeProblem({
        standardCode: '5.MD.C.5b',
        prompt: `A shipping box is ${l} in long, ${w} in wide, and ${h} in tall. Volume?`,
        expression: `${l} × ${w} × ${h} = ?`,
        answer: vol,
        distractors: [l + w + h, 2 * (l + w + h), vol + l],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Multiply ${l} × ${w} × ${h}.`,
        hint: `${vol} cu in.`,
        diagnoseMisconception: () => 'added-dimensions-instead-of-multiplying',
      });
    },
  },
  {
    id: '5.md.5-volume-bh',
    title: 'Volume V = B × h & Missing Height',
    shortLabel: 'V = B × h',
    standardCode: '5.MD.C.5b',
    description: 'Apply V = B × h (base area × height) and find a missing dimension.',
    tutorTip: 'Height = Volume ÷ Base Area.',
    detours: [
      makeDetour(
        '5.md.5-detour-bh',
        'divided-volume-wrong',
        'Detour: Height = Volume ÷ Base Area',
        'Subtracted base area from volume instead of dividing',
        'Divide total volume by the area of one layer (Base).',
        '5.MD.C.5b',
        () => {
          const base = randInt(10, 20);
          const h = randInt(3, 6);
          const vol = base * h;
          return {
            prompt: `A prism has volume ${vol} cu cm and base area ${base} sq cm. Height?`,
            expression: `${vol} ÷ ${base} = ?`,
            answer: h,
            distractors: [vol - base, h + 2, Math.max(1, h - 1)],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `${vol} cu cm`, parts: h, partValue: String(base) } },
            nextStepPrompt: `Divide ${vol} ÷ ${base}.`,
            hint: `${h} cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const base = randInt(12, 24);
      const h = randInt(4, 8);
      const vol = base * h;
      return makeProblem({
        standardCode: '5.MD.C.5b',
        prompt: `A tank has base area ${base} sq ft and volume ${vol} cu ft. What is its height?`,
        expression: `${base} × ? = ${vol}`,
        answer: h,
        distractors: [vol - base, h + 2, Math.max(1, h - 1)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${vol} cu ft`, parts: h, partValue: String(base) } },
        nextStepPrompt: `Divide ${vol} ÷ ${base}.`,
        hint: `${h} ft.`,
        diagnoseMisconception: () => 'divided-volume-wrong',
      });
    },
  },
  {
    id: '5.md.5-composite-volume',
    title: 'Volume of Composite Solid Figures',
    shortLabel: 'Composite Vol',
    standardCode: '5.MD.C.5c',
    description: 'Find volumes of solid figures composed of two non-overlapping prisms.',
    tutorTip: 'Compute Volume A and Volume B separately, then add them!',
    detours: [
      makeDetour(
        '5.md.5-detour-comp',
        'forgot-second-prism',
        'Detour: Add Volume A + Volume B',
        'Only computed one prism or multiplied the two volumes',
        'Add the two non-overlapping prism volumes together.',
        '5.MD.C.5c',
        () => {
          const v1 = randInt(12, 24);
          const v2 = randInt(10, 20);
          return {
            prompt: `Prism A has volume ${v1} cu cm and Prism B has volume ${v2} cu cm. Combined volume?`,
            expression: `${v1} + ${v2} = ?`,
            answer: v1 + v2,
            distractors: [v1, v2, v1 * v2],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'A', parts: 1, partValue: String(v1) }, tapeB: { label: 'B', parts: 1, partValue: String(v2) } },
            nextStepPrompt: `Add ${v1} + ${v2}.`,
            hint: `${v1 + v2} cu cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const l1 = randInt(3, 5);
      const w1 = 2;
      const h1 = randInt(2, 4);
      const v1 = l1 * w1 * h1;
      const l2 = randInt(2, 4);
      const w2 = 2;
      const h2 = randInt(2, 3);
      const v2 = l2 * w2 * h2;
      const total = v1 + v2;
      return makeProblem({
        standardCode: '5.MD.C.5c',
        prompt: `A step-shaped solid splits into Prism A (${l1}×${w1}×${h1}) and Prism B (${l2}×${w2}×${h2}). Total volume?`,
        expression: `${v1} + ${v2} = ?`,
        answer: total,
        distractors: [v1, v2, total + 4],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Prism A', parts: 1, partValue: String(v1) }, tapeB: { label: 'Prism B', parts: 1, partValue: String(v2) } },
        nextStepPrompt: `Add ${v1} + ${v2}.`,
        hint: `${total} cu units.`,
        diagnoseMisconception: () => 'forgot-second-prism',
      });
    },
  },
];

// =============================================================================
// 5.G — Geometry (6 nodes)
// =============================================================================
const gNodes: CurriculumNode[] = [
  {
    id: '5.g.1-axes-origin',
    title: 'Coordinate Axes & Origin',
    shortLabel: 'Axes & Origin',
    standardCode: '5.G.A.1',
    description: 'Understand perpendicular x-axis and y-axis intersecting at (0, 0).',
    tutorTip: 'In (x, y), x is ALWAYS first (across) and y is ALWAYS second (up).',
    detours: [
      makeDetour(
        '5.g.1-detour-axis',
        'swapped-xy-axes',
        'Detour: X Moves Right, Y Moves Up',
        'Swapped x and y coordinates',
        'Move right along x first, then up along y.',
        '5.G.A.1',
        () => {
          const x = randInt(2, 6);
          const y = randInt(3, 7);
          return {
            prompt: `To plot (${x}, ${y}) from (0, 0), how many units RIGHT do you move along the x-axis?`,
            expression: `x(${x}, ${y}) = ?`,
            answer: x,
            distractors: [y, x + y, 0],
            minChoice: 0,
            visualModel: 'coordinate-plane',
            visualData: { points: [{ x, y, label: `(${x},${y})` }] },
            nextStepPrompt: `Read the first coordinate.`,
            hint: `${x} units right.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const x = randInt(2, 7);
      const y = randInt(3, 8);
      return makeProblem({
        standardCode: '5.G.A.1',
        prompt: `In the ordered pair (${x}, ${y}), what is the y-coordinate (distance UP)?`,
        expression: `y(${x}, ${y}) = ?`,
        answer: y,
        distractors: [x, x + y, Math.max(0, y - 1)],
        minChoice: 0,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x, y, label: `(${x},${y})` }] },
        nextStepPrompt: `Read the second number in (x, y).`,
        hint: `y = ${y}.`,
        diagnoseMisconception: () => 'swapped-xy-axes',
      });
    },
  },
  {
    id: '5.g.1-plot-quadrant1',
    title: 'Distances in Quadrant I',
    shortLabel: 'Quadrant I Dist',
    standardCode: '5.G.A.1',
    description: 'Graph points in Quadrant I and find horizontal/vertical distances.',
    tutorTip: 'Subtract the changing coordinates when points share x or y.',
    detours: [
      makeDetour(
        '5.g.1-detour-dist',
        'added-coords-for-distance',
        'Detour: Subtract Matching Coordinates',
        'Added coordinates instead of subtracting to find distance',
        'Find the difference between the two differing coordinates.',
        '5.G.A.1',
        () => ({
          prompt: `How many units apart are (2, 4) and (7, 4)?`,
          expression: `7 − 2 = ?`,
          answer: 5,
          distractors: [9, 4, 6],
          minChoice: 1,
          visualModel: 'coordinate-plane',
          visualData: { points: [{ x: 2, y: 4 }, { x: 7, y: 4 }] },
          nextStepPrompt: `Subtract 7 − 2.`,
          hint: `5 units.`,
        })
      ),
    ],
    generateProblem: () => {
      const x = randInt(2, 6);
      const y1 = randInt(1, 3);
      const y2 = randInt(5, 9);
      const dist = y2 - y1;
      return makeProblem({
        standardCode: '5.G.A.1',
        prompt: `Find the vertical distance between (${x}, ${y1}) and (${x}, ${y2}).`,
        expression: `${y2} − ${y1} = ?`,
        answer: dist,
        distractors: [y1 + y2, x, dist + 1],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x, y: y1 }, { x, y: y2 }] },
        nextStepPrompt: `Subtract y-coordinates: ${y2} − ${y1}.`,
        hint: `${dist} units.`,
        diagnoseMisconception: () => 'added-coords-for-distance',
      });
    },
  },
  {
    id: '5.g.2-interpret-points',
    title: 'Interpret Real-World Coordinates',
    shortLabel: 'Graph Stories',
    standardCode: '5.G.A.2',
    description: 'Represent real-world problems by graphing points in Quadrant I.',
    tutorTip: 'Check what each axis represents (x = time/weeks, y = distance/dollars).',
    detours: [
      makeDetour(
        '5.g.2-detour-real',
        'swapped-time-and-distance',
        'Detour: Read Axis Labels Carefully',
        'Confused x-axis meaning with y-axis meaning',
        'Match the second coordinate y to the vertical axis label.',
        '5.G.A.2',
        () => {
          const hrs = randInt(2, 4);
          const miles = hrs * 5;
          return {
            prompt: `On a hiking graph, x = hours and y = miles. At (${hrs}, ${miles}), how many miles were hiked?`,
            expression: `(${hrs}, ${miles}) → ? miles`,
            answer: miles,
            distractors: [hrs, miles - hrs, miles + hrs],
            minChoice: 1,
            visualModel: 'coordinate-plane',
            visualData: { points: [{ x: hrs, y: miles }] },
            nextStepPrompt: `y stands for miles.`,
            hint: `${miles} miles.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const weeks = randInt(2, 5);
      const rate = randInt(3, 6);
      const saved = weeks * rate;
      return makeProblem({
        standardCode: '5.G.A.2',
        prompt: `On a savings graph (weeks, dollars), points lie on (1, ${rate}), (2, ${2 * rate}), ... Dollars at week ${weeks}?`,
        expression: `${weeks} × \$${rate} = ?`,
        answer: saved,
        distractors: [weeks, saved + rate, Math.max(1, saved - rate)],
        minChoice: 1,
        visualModel: 'coordinate-plane',
        visualData: { points: [{ x: 1, y: rate }, { x: weeks, y: saved }] },
        nextStepPrompt: `Multiply ${weeks} weeks × \$${rate}.`,
        hint: `\$${saved}.`,
        diagnoseMisconception: () => 'swapped-time-and-distance',
      });
    },
  },
  {
    id: '5.g.3-attributes-subcategories',
    title: 'Attributes & Subcategories',
    shortLabel: 'Subcategories',
    standardCode: '5.G.B.3',
    description: 'Understand that attributes of a category also belong to all subcategories.',
    tutorTip: 'Subcategories inherit EVERY rule of their parent category.',
    detours: [
      makeDetour(
        '5.g.3-detour-sub',
        'denied-inherited-attribute',
        'Detour: Subcategories Inherit Parent Rules',
        'Thought a square lacked a property of a rectangle or rhombus',
        'A square is both a rectangle and a rhombus, so it has 4 right angles AND 4 equal sides.',
        '5.G.B.3',
        () => ({
          prompt: `All rectangles have 4 right angles. Every square IS a rectangle, so how many right angles does a square have?`,
          expression: `right angles(square) = ?`,
          answer: 4,
          distractors: [2, 3, 0],
          minChoice: 0,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['square', 'rectangle'] },
          nextStepPrompt: `Inherits all 4 right angles.`,
          hint: `4.`,
        })
      ),
    ],
    generateProblem: () => {
      const side = randInt(3, 8);
      return makeProblem({
        standardCode: '5.G.B.3',
        prompt: `Every rhombus has 4 equal sides. Since a square is a rhombus with side ${side} cm, what is its perimeter?`,
        expression: `4 × ${side} cm = ?`,
        answer: side * 4,
        distractors: [side * 2, side + 4, side * 3],
        minChoice: 4,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['square'] },
        nextStepPrompt: `Multiply 4 × ${side}.`,
        hint: `${side * 4} cm.`,
        diagnoseMisconception: () => 'denied-inherited-attribute',
      });
    },
  },
  {
    id: '5.g.4-hierarchy',
    title: '2D Figure Hierarchy',
    shortLabel: '2D Hierarchy',
    standardCode: '5.G.B.4',
    description: 'Classify two-dimensional figures in a hierarchy based on properties.',
    tutorTip: 'Every quadrilateral has interior angles summing to 360°.',
    detours: [
      makeDetour(
        '5.g.4-detour-hier',
        'confused-sum-of-angles',
        'Detour: Quadrilateral Angles = 360°',
        'Used 180° instead of 360° for a quadrilateral',
        'A quadrilateral splits into two triangles: 2 × 180° = 360°.',
        '5.G.B.4',
        () => ({
          prompt: `Any quadrilateral has interior angles summing to how many degrees?`,
          expression: `sum(quadrilateral) = ?°`,
          answer: 360,
          distractors: [180, 270, 90],
          minChoice: 90,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['quadrilateral'] },
          nextStepPrompt: `2 triangles × 180° = ?`,
          hint: `360°.`,
        })
      ),
    ],
    generateProblem: () => {
      const a = randInt(70, 100);
      const b = randInt(80, 110);
      const c = randInt(70, 100);
      const d = 360 - (a + b + c);
      return makeProblem({
        standardCode: '5.G.B.4',
        prompt: `A parallelogram has angles ${a}°, ${b}°, ${c}°, and ?. Find the 4th angle (total 360°).`,
        expression: `360 − (${a}+${b}+${c}) = ?`,
        answer: d,
        distractors: [180 - a, d + 20, Math.max(10, d - 20)],
        minChoice: 10,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['parallelogram'] },
        nextStepPrompt: `Subtract ${a + b + c} from 360.`,
        hint: `${d}°.`,
        diagnoseMisconception: () => 'confused-sum-of-angles',
      });
    },
  },
  {
    id: '5.g.4-classify-polygons',
    title: 'Classify Regular & Irregular Polygons',
    shortLabel: 'Regular Polygons',
    standardCode: '5.G.B.4',
    description: 'Classify polygons by side counts, equal sides, and angle sums.',
    tutorTip: 'In a regular polygon, all sides are equal: side = perimeter ÷ sides.',
    detours: [
      makeDetour(
        '5.g.4-detour-poly',
        'wrong-polygon-perimeter',
        'Detour: Equal Sides in Regular Polygons',
        'Used wrong number of sides for a regular polygon',
        'Match hexagon = 6, pentagon = 5, octagon = 8.',
        '5.G.B.4',
        () => {
          const s = randInt(4, 7);
          return {
            prompt: `A regular hexagon (6 equal sides) has side length ${s} cm. Perimeter?`,
            expression: `6 × ${s} = ?`,
            answer: s * 6,
            distractors: [s * 5, s * 4, s + 6],
            minChoice: 4,
            visualModel: 'shape-composer',
            visualData: { subtype: 'shapes', shapeNames: ['hexagon'] },
            nextStepPrompt: `Multiply 6 × ${s}.`,
            hint: `${s * 6} cm.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const polys = [
        { name: 'regular pentagon', sides: 5 },
        { name: 'regular hexagon', sides: 6 },
        { name: 'regular octagon', sides: 8 },
      ];
      const p = pickRandom(polys);
      const perim = p.sides * randInt(4, 9);
      const side = perim / p.sides;
      return makeProblem({
        standardCode: '5.G.B.4',
        prompt: `A ${p.name} has perimeter ${perim} cm. How long is each side?`,
        expression: `${perim} ÷ ${p.sides} = ?`,
        answer: side,
        distractors: [perim - p.sides, side + 2, Math.max(1, side - 1)],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: [p.name] },
        nextStepPrompt: `Divide ${perim} by ${p.sides} equal sides.`,
        hint: `${side} cm.`,
        diagnoseMisconception: () => 'wrong-polygon-perimeter',
      });
    },
  },
];

export const grade5Curriculum: GradeCurriculum = {
  grade: '5',
  label: 'Grade 5',
  shortLabel: 'G5',
  isActive: true,
  statusNote: 'Full MDE Grade 5 curriculum: 5 domains, 30 progressive lessons with detours.',
  domains: [
    {
      id: '5.OA',
      code: '5.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Parentheses, order of operations, writing expressions, and graphing two-rule patterns.',
      nodes: oaNodes,
    },
    {
      id: '5.NBT',
      code: '5.NBT',
      name: 'Number & Operations in Base Ten',
      description: 'Powers of 10, rounding decimals, multi-digit multiply/divide, and decimal operations.',
      nodes: nbtNodes,
    },
    {
      id: '5.NF',
      code: '5.NF',
      name: 'Fractions',
      description: 'Add/subtract unlike denominators, fractions as division, multiplying & dividing fractions.',
      nodes: nfNodes,
    },
    {
      id: '5.MD',
      code: '5.MD',
      name: 'Measurement & Data',
      description: 'Unit conversions, fractional line plots, unit cubes, and rectangular/composite prism volume.',
      nodes: mdNodes,
    },
    {
      id: '5.G',
      code: '5.G',
      name: 'Geometry',
      description: 'Coordinate plane Quadrant I, real-world graphing, and 2D figure hierarchy.',
      nodes: gNodes,
    },
  ],
};
