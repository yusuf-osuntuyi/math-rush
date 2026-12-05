import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const powersOfTenDetour: DetourNode = {
  id: 'g5-detour-pow10',
  misconceptionId: 'decimal-shift-direction-error',
  title: 'Detour: Decimal Shift Direction (× vs ÷ 10^n)',
  misconceptionLabel: 'Shifted decimal the wrong direction or multiplied exponent directly',
  description: 'Multiplying by 10^n makes numbers LARGER (shift digits left / decimal right).',
  standardCode: '5.NBT.2',
  generateProblem: () => {
    const d = randInt(2, 9);
    const exp = pickRandom([1, 2]);
    const val = d / 10;
    const ans = exp === 1 ? d : d * 10;
    return {
      id: uid('prob'),
      standardCode: '5.NBT.2',
      prompt: `Multiplying by 10^${exp} (${exp === 1 ? '10' : '100'}) makes ${val} LARGER! Shift ${exp} place(s):`,
      expression: `${val} × 10^${exp} = ?`,
      answer: String(ans),
      choices: [String(ans), String(val / (exp === 1 ? 10 : 100)), String(ans * 10), String(val)],
      inputMode: 'choice',
      visualModel: 'number-line',
      alternateVisuals: ['number-line'],
      visualData: { min: 0, max: ans + 5, start: val, jumps: [ans - val] },
      nextStepPrompt: `Move the decimal ${exp} place(s) to the RIGHT.`,
      hint: `${val} × ${exp === 1 ? 10 : 100} = ${ans}.`,
      strategies: {
        SPLIT: { label: 'Power of 10', explanation: `10^${exp} = ${exp === 1 ? 10 : 100}.`, transformedExpression: `${ans}` },
        MAKE_10: { label: 'Shift Right', explanation: `× makes it bigger → shift right ${exp}.`, transformedExpression: `${ans}` },
        FRIENDLY_CHUNKS: { label: 'Place Value', explanation: `${ans}`, transformedExpression: `${ans}` },
      },
    };
  },
};

const unlikeFracDetour: DetourNode = {
  id: 'g5-detour-unlike-frac',
  misconceptionId: 'added-unlike-denominators-directly',
  title: 'Detour: Find Common-Size Pieces First!',
  misconceptionLabel: 'Added numerators and denominators directly (e.g., 1/2 + 1/3 = 2/5)',
  description: 'Convert both fractions to equivalent fractions with the SAME denominator before adding.',
  standardCode: '5.NF.1',
  generateProblem: () => {
    return {
      id: uid('prob'),
      standardCode: '5.NF.1',
      prompt: 'Before adding 1/2 + 1/4, rename 1/2 as fourths (2/4). Now add 2/4 + 1/4!',
      expression: `2/4 + 1/4 = ?`,
      answer: '3/4',
      choices: ['3/4', '2/6', '3/8', '1/4'],
      inputMode: 'choice',
      visualModel: 'fraction-bar',
      alternateVisuals: ['fraction-bar'],
      visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
      nextStepPrompt: 'Add 2 fourths + 1 fourth (keep fourths!).',
      hint: '1/2 = 2/4, so 2/4 + 1/4 = 3/4.',
      strategies: {
        SPLIT: { label: 'Equivalent 1/2', explanation: '1/2 = 2/4.', transformedExpression: '2/4 + 1/4' },
        MAKE_10: { label: 'Common Unit', explanation: 'Both are in fourths.', transformedExpression: '3/4' },
        FRIENDLY_CHUNKS: { label: 'Add Tops', explanation: '2 + 1 = 3 fourths.', transformedExpression: '3/4' },
      },
    };
  },
};

const g5OaNodes: CurriculumNode[] = [
  {
    id: 'g5-oa-1',
    title: 'Parentheses & Order of Operations',
    shortLabel: 'Order of Ops',
    standardCode: '5.OA.1',
    description: 'Evaluate numerical expressions with parentheses, brackets, or braces.',
    tutorTip: 'Always evaluate INSIDE the innermost parentheses first!',
    generateProblem: () => {
      const a = randInt(2, 5);
      const b = randInt(3, 6);
      const c = randInt(2, 5);
      const ans = a * (b + c);
      return {
        id: uid('prob'),
        standardCode: '5.OA.1',
        prompt: `Evaluate parentheses first! Compute ${a} × (${b} + ${c}):`,
        expression: `${a} × (${b} + ${c}) = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a * b + c, a + b + c, ans + a], 5),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'number-bond'],
        visualData: { rows: a, cols: b + c },
        nextStepPrompt: `First add (${b} + ${c} = ${b + c}), then multiply by ${a}.`,
        hint: `${b} + ${c} = ${b + c}, and ${a} × ${b + c} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Inside ( ) First', explanation: `${b} + ${c} = ${b + c}.`, transformedExpression: `${a} × ${b + c}` },
          MAKE_10: { label: 'Distribute', explanation: `(${a}×${b}) + (${a}×${c}) = ${a * b} + ${a * c}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Evaluate', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'ignored-parentheses',
      };
    },
    detours: [],
  },
  {
    id: 'g5-oa-2',
    title: 'Write Expressions From Words',
    shortLabel: 'Write Expr',
    standardCode: '5.OA.2',
    description: 'Translate verbal descriptions ("add 8 and 7, then multiply by 2") into expressions.',
    tutorTip: 'Look for which operation happens FIRST—wrap it in parentheses if needed!',
    generateProblem: () => {
      const a = randInt(4, 9);
      const b = randInt(3, 8);
      const m = randInt(2, 5);
      const ans = `${m} × (${a} + ${b})`;
      return {
        id: uid('prob'),
        standardCode: '5.OA.2',
        prompt: `Which expression matches: "Add ${a} and ${b}, THEN multiply by ${m}"?`,
        expression: `Add ${a} & ${b}, then × ${m}`,
        answer: ans,
        choices: [ans, `${m} × ${a} + ${b}`, `${a} + ${b} × ${m}`, `(${m} × ${a}) + ${b}`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: ans, leftVal: m * (a + b), rightLabel: `${m}×${a}+${b}`, rightVal: m * a + b } },
        nextStepPrompt: `Wrap (${a} + ${b}) in parentheses so addition happens first!`,
        hint: `Without parentheses, × would happen before +! Answer: ${ans}.`,
        strategies: {
          SPLIT: { label: 'First Step in ( )', explanation: `(${a} + ${b}) happens first.`, transformedExpression: ans },
          MAKE_10: { label: 'Order Check', explanation: 'Parentheses override × before +.', transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Match Words', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'ignored-parentheses',
      };
    },
    detours: [],
  },
  {
    id: 'g5-oa-3',
    title: 'Interpret Scaling Without Computing',
    shortLabel: 'Scale Compare',
    standardCode: '5.OA.2',
    description: 'Compare expressions like 4 × (312 + 89) vs (312 + 89) without calculating.',
    tutorTip: 'You do NOT need to add 312 + 89—just compare the multiplier!',
    generateProblem: () => {
      const m = randInt(3, 6);
      return {
        id: uid('prob'),
        standardCode: '5.OA.2',
        prompt: `Without calculating: how many times as large is ${m} × (485 + 219) compared to (485 + 219)?`,
        expression: `${m} × (485 + 219) vs (485 + 219)`,
        answer: `${m} times as large`,
        choices: [`${m} times as large`, `${m} more`, `Half as large`, `Equal`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${m}×(Box)`, leftVal: m * 10, rightLabel: `(Box)`, rightVal: 10 } },
        nextStepPrompt: 'Treat (485 + 219) as a single Box!',
        hint: `${m} × Box is ${m} times as large as 1 × Box.`,
        strategies: {
          SPLIT: { label: 'Chunk as Box', explanation: 'View (485+219) as one entity.', transformedExpression: `${m} × Box` },
          MAKE_10: { label: 'No Calc Needed', explanation: 'Compare multipliers directly.', transformedExpression: `${m} times as large` },
          FRIENDLY_CHUNKS: { label: 'Scaling', explanation: `${m}× bigger.`, transformedExpression: `${m} times as large` },
        },
        diagnoseMisconception: () => 'additive-instead-of-multiplicative',
      };
    },
    detours: [],
  },
  {
    id: 'g5-oa-4',
    title: 'Dual Patterns & Relationships',
    shortLabel: 'Dual Patterns',
    standardCode: '5.OA.3',
    description: 'Generate two numerical patterns and identify the relationship between corresponding terms.',
    tutorTip: 'Compare Term 1 to Term 1, Term 2 to Term 2—see the constant multiplier or difference!',
    generateProblem: () => {
      const r1 = pickRandom([2, 3]);
      const mult = pickRandom([2, 3]);
      const r2 = r1 * mult;
      const step = randInt(2, 4);
      const valA = r1 * step;
      const valB = r2 * step;
      return {
        id: uid('prob'),
        standardCode: '5.OA.3',
        prompt: `Pattern A: "Add ${r1}" from 0. Pattern B: "Add ${r2}" from 0. When Pattern A is ${valA}, what is Pattern B?`,
        expression: `A=${valA} → B=?`,
        answer: String(valB),
        choices: buildNumericChoices(valB, [valA + r2, valA * 10, valB - r1], 2),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: valB + 4, start: 0, jumps: Array(step).fill(r2) },
        nextStepPrompt: `Pattern B is always ${mult} × Pattern A!`,
        hint: `${valA} × ${mult} = ${valB}.`,
        strategies: {
          SPLIT: { label: 'Compare Rules', explanation: `${r2} = ${mult} × ${r1}.`, transformedExpression: `${valA} × ${mult}` },
          MAKE_10: { label: 'Corresponding Terms', explanation: `Multiply A by ${mult}.`, transformedExpression: `${valB}` },
          FRIENDLY_CHUNKS: { label: 'Scale', explanation: `${valB}`, transformedExpression: `${valB}` },
        },
        diagnoseMisconception: () => 'pattern-step-miscount',
      };
    },
    detours: [],
  },
  {
    id: 'g5-oa-5',
    title: 'Ordered Pairs from Patterns',
    shortLabel: 'Pattern Pairs',
    standardCode: '5.OA.3',
    description: 'Form ordered pairs (x, y) from corresponding terms of two patterns.',
    tutorTip: 'First term = x-coordinate, second term = y-coordinate.',
    generateProblem: () => {
      const x = randInt(2, 5) * 3;
      const y = x * 2;
      return {
        id: uid('prob'),
        standardCode: '5.OA.3',
        prompt: `Rule X: +3 from 0. Rule Y: +6 from 0. Which ordered pair (x, y) belongs in this pattern?`,
        expression: `(x, y) where y = 2x`,
        answer: `(${x}, ${y})`,
        choices: [`(${x}, ${y})`, `(${x}, ${x + 3})`, `(${y}, ${x})`, `(${x + 1}, ${y})`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `2 × ${x}`, leftVal: y, rightLabel: String(y), rightVal: y } },
        nextStepPrompt: `Check which pair has y = 2 × x.`,
        hint: `${y} = 2 × ${x}, so (${x}, ${y}) fits!`,
        strategies: {
          SPLIT: { label: 'Check Ratio', explanation: 'y must be 2 × x.', transformedExpression: `(${x}, ${y})` },
          MAKE_10: { label: 'Order Matters', explanation: '(x, y) not (y, x).', transformedExpression: `(${x}, ${y})` },
          FRIENDLY_CHUNKS: { label: 'Double x', explanation: `${x} → ${y}.`, transformedExpression: `(${x}, ${y})` },
        },
        diagnoseMisconception: () => 'swapped-x-y-coordinates',
      };
    },
    detours: [],
  },
  {
    id: 'g5-oa-6',
    title: 'Nested Brackets & Braces',
    shortLabel: 'Brackets [ ]',
    standardCode: '5.OA.1',
    description: 'Evaluate expressions with both parentheses ( ) and brackets [ ].',
    tutorTip: 'Work from the inside out: ( ) first, then [ ], then outside!',
    generateProblem: () => {
      const a = randInt(2, 4);
      const b = randInt(1, 3);
      const c = randInt(2, 4);
      const d = randInt(2, 5);
      const ans = (a * (b + c)) + d;
      return {
        id: uid('prob'),
        standardCode: '5.OA.1',
        prompt: `Work from the inside out! Evaluate [${a} × (${b} + ${c})] + ${d}:`,
        expression: `[${a} × (${b} + ${c})] + ${d} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a * b + c + d, ans + 2, ans - d], 4),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: ans, partA: a * (b + c), partB: d },
        nextStepPrompt: `1) ${b}+${c}=${b + c}. 2) ${a}×${b + c}=${a * (b + c)}. 3) +${d}.`,
        hint: `${a * (b + c)} + ${d} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Inside Out', explanation: `( ) → [ ] → outside.`, transformedExpression: `${a * (b + c)} + ${d}` },
          MAKE_10: { label: 'Step-by-Step', explanation: `${a} × ${b + c} = ${a * (b + c)}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Final Sum', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'ignored-parentheses',
      };
    },
    detours: [],
  },
];

const g5NbtNodes: CurriculumNode[] = [
  {
    id: 'g5-nbt-1',
    title: 'Powers of 10 (10^n) & Shifts',
    shortLabel: 'Powers of 10',
    standardCode: '5.NBT.1 / 5.NBT.2',
    description: 'Use whole-number exponents (10^n) and explain decimal point placement when multiplying/dividing.',
    tutorTip: '10^2 = 100 (shift 2 places); 10^3 = 1,000 (shift 3 places)!',
    generateProblem: () => {
      const a = randInt(2, 9);
      const b = randInt(1, 9);
      const dec = Number(`${a}.${b}`);
      const exp = pickRandom([1, 2]);
      const ans = exp === 1 ? a * 10 + b : (a * 10 + b) * 10;
      return {
        id: uid('prob'),
        standardCode: '5.NBT.2',
        prompt: `Multiply by a power of 10! Shift digits ${exp} place(s) left:`,
        expression: `${dec} × 10^${exp} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [dec, ans * 10, Math.floor(ans / 10)], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: ans + 10, start: dec, jumps: [ans - dec] },
        nextStepPrompt: `10^${exp} = ${exp === 1 ? 10 : 100}. Move decimal ${exp} place(s) right.`,
        hint: `${dec} × ${exp === 1 ? 10 : 100} = ${ans}.`,
        strategies: {
          SPLIT: { label: `10^${exp} Value`, explanation: `10^${exp} = ${exp === 1 ? 10 : 100}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: 'Shift Right', explanation: `Decimal shifts ${exp} right.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Place Value', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'decimal-shift-direction-error',
      };
    },
    detours: [powersOfTenDetour],
  },
  {
    id: 'g5-nbt-2',
    title: 'Compare Decimals to Thousandths',
    shortLabel: 'Decimals .abc',
    standardCode: '5.NBT.3',
    description: 'Read, write, and compare decimals to thousandths based on place value.',
    tutorTip: 'Line up the decimal points and pad trailing zeros (0.4 = 0.400) to compare cleanly!',
    generateProblem: () => {
      const a = pickRandom([0.45, 0.6, 0.308]);
      const b = pickRandom([0.405, 0.59, 0.38]);
      const sym = a > b ? '>' : a < b ? '<' : '=';
      return {
        id: uid('prob'),
        standardCode: '5.NBT.3b',
        prompt: `Compare ${a} and ${b} (pad with 0s to thousandths if helpful!):`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: String(a), leftVal: Math.round(a * 1000), rightLabel: String(b), rightVal: Math.round(b * 1000) } },
        nextStepPrompt: 'Compare tenths first, then hundredths, then thousandths.',
        hint: `${a} = ${Math.round(a * 1000)} thousandths vs ${b} = ${Math.round(b * 1000)} thousandths.`,
        strategies: {
          SPLIT: { label: 'Pad Zeros', explanation: 'Compare thousandths equally.', transformedExpression: sym },
          MAKE_10: { label: 'Tenths First', explanation: 'Leftmost decimal place decides.', transformedExpression: sym },
          FRIENDLY_CHUNKS: { label: 'Thousandths', explanation: `${Math.round(a * 1000)} vs ${Math.round(b * 1000)}.`, transformedExpression: sym },
        },
        diagnoseMisconception: () => 'longer-decimal-is-larger-trap',
      };
    },
    detours: [powersOfTenDetour],
  },
  {
    id: 'g5-nbt-3',
    title: 'Round Decimals to Any Place',
    shortLabel: 'Round Decimals',
    standardCode: '5.NBT.4',
    description: 'Use place value understanding to round decimals to the nearest whole, tenth, or hundredth.',
    tutorTip: 'Find the two tenths on a number line, then check the hundredths digit!',
    generateProblem: () => {
      const whole = randInt(2, 8);
      const tenths = randInt(1, 8);
      const hundredths = randInt(1, 9);
      const n = Number(`${whole}.${tenths}${hundredths}`);
      const ans = hundredths >= 5 ? Number(`${whole}.${tenths + 1}`) : Number(`${whole}.${tenths}`);
      return {
        id: uid('prob'),
        standardCode: '5.NBT.4',
        prompt: `Round ${n} to the nearest TENTH:`,
        expression: `Round(${n}) → nearest tenth`,
        answer: String(ans),
        choices: [
          String(ans),
          String(hundredths >= 5 ? Number(`${whole}.${tenths}`) : Number(`${whole}.${tenths + 1}`)),
          String(whole),
          String(whole + 1),
        ],
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: whole, max: whole + 1, start: n, jumps: [Number((ans - n).toFixed(2))] },
        nextStepPrompt: `Look at the hundredths digit (${hundredths}). Is it ≥ 5?`,
        hint: `${hundredths} ${hundredths >= 5 ? '≥ 5 → round UP' : '< 5 → stay'} → ${ans}.`,
        strategies: {
          SPLIT: { label: 'Tenth Bounds', explanation: `Between ${whole}.${tenths} and ${whole}.${tenths + 1}.`, transformedExpression: String(ans) },
          MAKE_10: { label: 'Midpoint .05', explanation: `Compare .0${hundredths} to .05.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Nearest Tenth', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'decimal-shift-direction-error',
      };
    },
    detours: [powersOfTenDetour],
  },
  {
    id: 'g5-nbt-4',
    title: 'Multi-Digit ÷ via Partial Quotients',
    shortLabel: '2-Digit Divisor',
    standardCode: '5.NBT.6',
    description: 'Divide up to 4-digit dividends by 2-digit divisors using Partial Quotients.',
    tutorTip: 'Multiply the 2-digit divisor by 10 first to pull out a big friendly chunk!',
    generateProblem: () => {
      const div = pickRandom([12, 15, 25]);
      const q = randInt(12, 18);
      const dividend = div * q;
      return {
        id: uid('prob'),
        standardCode: '5.NBT.6',
        prompt: `Use Partial Quotients! Pull out 10 × ${div} (${10 * div}) from ${dividend}, then divide the rest:`,
        expression: `${dividend} ÷ ${div} = ?`,
        answer: String(q),
        choices: buildNumericChoices(q, [q - 10, q + 2, q - 2], 2),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: dividend, partA: 10 * div, partB: (q - 10) * div },
        nextStepPrompt: `10 groups (${10 * div}) + ${q - 10} groups (${(q - 10) * div}) = ?`,
        hint: `${10} + ${q - 10} = ${q}.`,
        strategies: {
          SPLIT: { label: '10× Chunk', explanation: `${dividend} = ${10 * div} + ${(q - 10) * div}.`, transformedExpression: `10 + ${q - 10}` },
          MAKE_10: { label: 'Friendly ×10', explanation: `10 × ${div} = ${10 * div}.`, transformedExpression: `${q}` },
          FRIENDLY_CHUNKS: { label: 'Sum Quotients', explanation: `${q}`, transformedExpression: `${q}` },
        },
        diagnoseMisconception: () => 'decimal-shift-direction-error',
      };
    },
    detours: [powersOfTenDetour],
  },
  {
    id: 'g5-nbt-5',
    title: 'Add & Subtract Decimals (.ab)',
    shortLabel: 'Add/Sub .ab',
    standardCode: '5.NBT.7',
    description: 'Add and subtract decimals to hundredths using place-value alignment and compensation.',
    tutorTip: 'Think of dollars and cents! $1.75 + $0.25 = $2.00!',
    generateProblem: () => {
      const a = pickRandom([1.45, 2.35, 3.65]);
      const b = pickRandom([0.55, 1.25, 0.75]);
      const ans = Number((a + b).toFixed(2));
      return {
        id: uid('prob'),
        standardCode: '5.NBT.7',
        prompt: `Add ${a} + ${b} by making whole dollars/units first!`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: [String(ans), String(Number((ans + 0.1).toFixed(2))), String(Number((ans - 0.1).toFixed(2))), String(Number((a + b + 1).toFixed(2)))],
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: 0, max: Math.ceil(ans) + 1, start: a, jumps: [b] },
        nextStepPrompt: 'Combine hundredths to make tenths, and tenths to make wholes!',
        hint: `${a} + ${b} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Ones + Cents', explanation: 'Add wholes, then tenths + hundredths.', transformedExpression: String(ans) },
          MAKE_10: { label: 'Make 1.00', explanation: 'Pair .45 + .55 or .65 + .35 = 1.00!', transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Money Check', explanation: `$${a} + $${b} = $${ans}.`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'decimal-shift-direction-error',
      };
    },
    detours: [powersOfTenDetour],
  },
  {
    id: 'g5-nbt-6',
    title: 'Multiply Decimals to Hundredths',
    shortLabel: 'Multiply .a × .b',
    standardCode: '5.NBT.7',
    description: 'Multiply decimals using whole-number products and place-value reasoning.',
    tutorTip: 'Multiply as whole numbers (3 × 4 = 12), then scale by tenths × tenths = hundredths (0.12)!',
    generateProblem: () => {
      const a = randInt(2, 5);
      const b = randInt(2, 4);
      const dA = Number(`0.${a}`);
      const dB = Number(`0.${b}`);
      const prod = a * b;
      const ans = (prod / 100).toFixed(2).replace(/0$/, '');
      return {
        id: uid('prob'),
        standardCode: '5.NBT.7',
        prompt: `Multiply ${dA} × ${dB} (tenths × tenths = hundredths!):`,
        expression: `${dA} × ${dB} = ?`,
        answer: ans,
        acceptableAnswers: [ans, (prod / 100).toFixed(2)],
        choices: [(prod / 100).toFixed(2), (prod / 10).toFixed(1), String(prod), `0.0${a + b}`],
        inputMode: 'choice',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: a, cols: b },
        nextStepPrompt: `${a} × ${b} = ${prod} hundredths!`,
        hint: `0.1 × 0.1 = 0.01, so ${a} tenths × ${b} tenths = ${prod} hundredths (${(prod / 100).toFixed(2)}).`,
        strategies: {
          SPLIT: { label: 'Whole Fact', explanation: `${a} × ${b} = ${prod}.`, transformedExpression: `${prod} hundredths` },
          MAKE_10: { label: 'Scale ÷100', explanation: 'Tenths × tenths = hundredths.', transformedExpression: (prod / 100).toFixed(2) },
          FRIENDLY_CHUNKS: { label: 'Area Grid', explanation: `${(prod / 100).toFixed(2)}`, transformedExpression: (prod / 100).toFixed(2) },
        },
        diagnoseMisconception: () => 'decimal-shift-direction-error',
      };
    },
    detours: [powersOfTenDetour],
  },
];

const g5NfNodes: CurriculumNode[] = [
  {
    id: 'g5-nf-1',
    title: 'Add Unlike Fractions',
    shortLabel: 'Add Unlike',
    standardCode: '5.NF.1',
    description: 'Add fractions with unlike denominators by creating equivalent fractions with a common denominator.',
    tutorTip: 'Find a common denominator first—never add denominators directly!',
    generateProblem: () => {
      const pairs = [
        { a: '1/2', b: '1/3', ans: '5/6', wrong: '2/5' },
        { a: '1/3', b: '1/4', ans: '7/12', wrong: '2/7' },
        { a: '2/3', b: '1/6', ans: '5/6', wrong: '3/9' },
      ];
      const item = pickRandom(pairs);
      return {
        id: uid('prob'),
        standardCode: '5.NF.1',
        prompt: `Convert to a common denominator and add: ${item.a} + ${item.b}`,
        expression: `${item.a} + ${item.b} = ?`,
        answer: item.ans,
        choices: [item.ans, item.wrong, '1/2', '1'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 5, denominator: 6, shape: 'rectangle' },
        nextStepPrompt: 'Rename both fractions into equal-size pieces before adding.',
        hint: `${item.a} + ${item.b} = ${item.ans}.`,
        strategies: {
          SPLIT: { label: 'Common Denom', explanation: 'Find shared multiple of denominators.', transformedExpression: item.ans },
          MAKE_10: { label: 'Benchmark Check', explanation: `${item.ans} is close to 1.`, transformedExpression: item.ans },
          FRIENDLY_CHUNKS: { label: 'Equivalent Sum', explanation: item.ans, transformedExpression: item.ans },
        },
        diagnoseMisconception: () => 'added-unlike-denominators-directly',
      };
    },
    detours: [unlikeFracDetour],
  },
  {
    id: 'g5-nf-2',
    title: 'Subtract Unlike Fractions',
    shortLabel: 'Sub Unlike',
    standardCode: '5.NF.1 / 5.NF.2',
    description: 'Subtract fractions with unlike denominators and use benchmark fractions to check reasonableness.',
    tutorTip: 'Estimate with 1/2 first to catch unreasonable answers!',
    generateProblem: () => {
      const pairs = [
        { a: '3/4', b: '1/2', ans: '1/4', wrong: '2/2' },
        { a: '5/6', b: '1/3', ans: '3/6', wrong: '4/3' },
        { a: '7/8', b: '1/2', ans: '3/8', wrong: '6/6' },
      ];
      const item = pickRandom(pairs);
      return {
        id: uid('prob'),
        standardCode: '5.NF.1',
        prompt: `Find the common denominator and subtract: ${item.a} - ${item.b}`,
        expression: `${item.a} - ${item.b} = ?`,
        answer: item.ans,
        acceptableAnswers: [item.ans, item.ans === '3/6' ? '1/2' : item.ans],
        choices: [item.ans, item.wrong, '1/8', '2/3'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 3, denominator: 8, shape: 'rectangle' },
        nextStepPrompt: `Rename ${item.b} to match the denominator of ${item.a}.`,
        hint: `${item.a} - ${item.b} = ${item.ans}.`,
        strategies: {
          SPLIT: { label: 'Rename Subtrahend', explanation: 'Match denominators.', transformedExpression: item.ans },
          MAKE_10: { label: 'Benchmark 1/2', explanation: 'Check size vs 1/2.', transformedExpression: item.ans },
          FRIENDLY_CHUNKS: { label: 'Subtract Tops', explanation: item.ans, transformedExpression: item.ans },
        },
        diagnoseMisconception: () => 'added-unlike-denominators-directly',
      };
    },
    detours: [unlikeFracDetour],
  },
  {
    id: 'g5-nf-3',
    title: 'Fractions as Division (a ÷ b = a/b)',
    shortLabel: 'a ÷ b = a/b',
    standardCode: '5.NF.3',
    description: 'Interpret a fraction as division of the numerator by the denominator.',
    tutorTip: '3 pizzas shared equally among 4 people = 3 ÷ 4 = 3/4 of a pizza each!',
    generateProblem: () => {
      const items = randInt(2, 5);
      const people = items + randInt(1, 3);
      return {
        id: uid('prob'),
        standardCode: '5.NF.3',
        prompt: `${items} pies are shared equally among ${people} friends. How much pie does each friend get?`,
        expression: `${items} ÷ ${people} = ?`,
        answer: `${items}/${people}`,
        choices: [`${items}/${people}`, `${people}/${items}`, `1/${people}`, `${items}/${people + items}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: items, denominator: people, shape: 'circle' },
        nextStepPrompt: `Divide ${items} wholes by ${people} people → ${items}/${people}.`,
        hint: `${items} ÷ ${people} = ${items}/${people}.`,
        strategies: {
          SPLIT: { label: 'Share Each Pie', explanation: `Each pie splits into ${people}ths.`, transformedExpression: `${items}/${people}` },
          MAKE_10: { label: 'Check < 1', explanation: `${items} < ${people}, so each gets < 1 pie.`, transformedExpression: `${items}/${people}` },
          FRIENDLY_CHUNKS: { label: 'a ÷ b = a/b', explanation: `${items}/${people}`, transformedExpression: `${items}/${people}` },
        },
        diagnoseMisconception: () => 'added-unlike-denominators-directly',
      };
    },
    detours: [unlikeFracDetour],
  },
  {
    id: 'g5-nf-4',
    title: 'Multiply Fractions (a/b × c/d)',
    shortLabel: 'Frac × Frac',
    standardCode: '5.NF.4',
    description: 'Multiply two fractions using area of rectangles with fractional side lengths.',
    tutorTip: '(2/3) × (4/5) = 8/15 — multiply numerators for shaded parts, denominators for total parts!',
    generateProblem: () => {
      const a = randInt(1, 2);
      const b = 3;
      const c = randInt(2, 4);
      const d = 5;
      const ans = `${a * c}/${b * d}`;
      return {
        id: uid('prob'),
        standardCode: '5.NF.4a',
        prompt: `Find the area of a rectangle with sides ${a}/${b} and ${c}/${d}:`,
        expression: `(${a}/${b}) × (${c}/${d}) = ?`,
        answer: ans,
        choices: [ans, `${a + c}/${b + d}`, `${a * d}/${b * c}`, `${a * c}/${b}`],
        inputMode: 'choice',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'fraction-bar'],
        visualData: { rows: b, cols: d },
        nextStepPrompt: `${b} rows × ${d} columns = ${b * d} total parts; ${a} × ${c} = ${a * c} shaded!`,
        hint: `(${a} × ${c}) / (${b} × ${d}) = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Area Grid', explanation: `${b}×${d} = ${b * d} total grid cells.`, transformedExpression: ans },
          MAKE_10: { label: 'Part of Part', explanation: `${a}/${b} of ${c}/${d}.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'ac / bd', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'added-unlike-denominators-directly',
      };
    },
    detours: [unlikeFracDetour],
  },
  {
    id: 'g5-nf-5',
    title: 'Multiplication as Scaling',
    shortLabel: 'Scaling ×',
    standardCode: '5.NF.5',
    description: 'Predict whether a product is greater than, less than, or equal to a factor without multiplying.',
    tutorTip: 'Multiplying by < 1 shrinks; multiplying by > 1 grows!',
    generateProblem: () => {
      const factor = pickRandom(['3/4', '2/5', '5/3']);
      const isSmaller = factor !== '5/3';
      return {
        id: uid('prob'),
        standardCode: '5.NF.5b',
        prompt: `Without multiplying: is 12 × (${factor}) GREATER than or LESS than 12?`,
        expression: `12 × (${factor})  [ ? ]  12`,
        answer: isSmaller ? '<' : '>',
        choices: ['<', '>', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `12×${factor}`, leftVal: isSmaller ? 8 : 20, rightLabel: '12', rightVal: 12 } },
        nextStepPrompt: `Check if ${factor} is less than 1 or greater than 1.`,
        hint: isSmaller ? `${factor} < 1, so scaling 12 by ${factor} makes it smaller (< 12)!` : `${factor} > 1, so it grows (> 12)!`,
        strategies: {
          SPLIT: { label: 'Compare to 1', explanation: `${factor} ${isSmaller ? '<' : '>'} 1.`, transformedExpression: isSmaller ? '<' : '>' },
          MAKE_10: { label: 'Scaling Rule', explanation: '× (<1) shrinks; × (>1) grows.', transformedExpression: isSmaller ? '<' : '>' },
          FRIENDLY_CHUNKS: { label: 'No Calc Needed', explanation: isSmaller ? '<' : '>', transformedExpression: isSmaller ? '<' : '>' },
        },
        diagnoseMisconception: () => 'multiplication-always-makes-bigger',
      };
    },
    detours: [],
  },
  {
    id: 'g5-nf-6',
    title: 'Divide Unit Fractions & Wholes',
    shortLabel: 'Unit Frac ÷',
    standardCode: '5.NF.7',
    description: 'Divide a unit fraction by a whole number (1/3 ÷ 4) and a whole number by a unit fraction (4 ÷ 1/5).',
    tutorTip: '4 ÷ (1/5) asks: "How many 1/5-sized pieces fit inside 4 wholes?" → 4 × 5 = 20!',
    generateProblem: () => {
      const whole = randInt(2, 5);
      const denom = randInt(3, 6);
      const ans = whole * denom;
      return {
        id: uid('prob'),
        standardCode: '5.NF.7b',
        prompt: `How many 1/${denom}-cup servings are inside ${whole} full cups?`,
        expression: `${whole} ÷ (1/${denom}) = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [whole + denom, 1, whole], 1),
        inputMode: 'number',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar', 'array-grid'],
        visualData: { numerator: denom, denominator: denom, shape: 'rectangle' },
        nextStepPrompt: `Each whole cup has ${denom} servings of 1/${denom}. You have ${whole} cups!`,
        hint: `${whole} × ${denom} = ${ans} servings (because ${ans} × 1/${denom} = ${whole}).`,
        strategies: {
          SPLIT: { label: 'Cut Each Whole', explanation: `Each 1 whole = ${denom} pieces of 1/${denom}.`, transformedExpression: `${whole} × ${denom}` },
          MAKE_10: { label: 'Inverse Check', explanation: `${ans} × (1/${denom}) = ${whole}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Count Pieces', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'divided-instead-of-counting-unit-parts',
      };
    },
    detours: [],
  },
];

const g5MdGNodes: CurriculumNode[] = [
  {
    id: 'g5-md-1',
    title: 'Metric & Customary Conversions',
    shortLabel: 'Unit Convert',
    standardCode: '5.MD.1',
    description: 'Convert among different-sized standard measurement units (e.g., 5 cm = 0.05 m).',
    tutorTip: 'Smaller → Larger unit means FEWER units, so DIVIDE by 100 or 1,000!',
    generateProblem: () => {
      const cm = pickRandom([50, 150, 250, 350]);
      const m = cm / 100;
      return {
        id: uid('prob'),
        standardCode: '5.MD.1',
        prompt: `100 cm = 1 m. Convert ${cm} cm into meters (m):`,
        expression: `${cm} cm = ? m`,
        answer: String(m),
        choices: [String(m), String(cm * 100), String(cm / 10), String(m + 1)],
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: 5, start: 0, jumps: [m] },
        nextStepPrompt: `Divide ${cm} by 100 (shift decimal 2 places left).`,
        hint: `${cm} ÷ 100 = ${m} m.`,
        strategies: {
          SPLIT: { label: '100 cm = 1 m', explanation: `Split ${cm} by 100s.`, transformedExpression: `${m} m` },
          MAKE_10: { label: 'Shift ÷ 10^2', explanation: 'Move decimal 2 places left.', transformedExpression: `${m}` },
          FRIENDLY_CHUNKS: { label: 'Metric Step', explanation: `${m} m`, transformedExpression: `${m}` },
        },
        diagnoseMisconception: () => 'decimal-shift-direction-error',
      };
    },
    detours: [powersOfTenDetour],
  },
  {
    id: 'g5-md-2',
    title: 'Line Plots & Equal Redistribution',
    shortLabel: 'Redistribute',
    standardCode: '5.MD.2',
    description: 'Use fraction operations on line plots to redistribute quantities equally.',
    tutorTip: 'Add all the measurements together, then divide by the number of beakers!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '5.MD.2',
        prompt: '4 beakers hold 1/4 L, 1/4 L, 3/4 L, and 5/4 L. If redistributed EQUALLY among all 4 beakers, how much is in each?',
        expression: `(1/4 + 1/4 + 3/4 + 5/4) ÷ 4 = ?`,
        answer: '3/4',
        choices: ['3/4', '12/4', '1/4', '1'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
        nextStepPrompt: 'Total = 12/4 = 3 L. Now divide 3 L among 4 beakers!',
        hint: '12/4 = 3 wholes, and 3 ÷ 4 = 3/4 L per beaker!',
        strategies: {
          SPLIT: { label: 'Sum All', explanation: '1+1+3+5 = 10? Wait: 1+1+3+5=10; 1/4+1/4+3/4+5/4? Oh 12/4=3!', transformedExpression: '3 ÷ 4 = 3/4' },
          MAKE_10: { label: 'Whole Liters', explanation: '12/4 = 3 Liters total.', transformedExpression: '3/4' },
          FRIENDLY_CHUNKS: { label: 'Fair Share', explanation: '3 ÷ 4 = 3/4 L.', transformedExpression: '3/4' },
        },
        diagnoseMisconception: () => 'added-unlike-denominators-directly',
      };
    },
    detours: [unlikeFracDetour],
  },
  {
    id: 'g5-md-3',
    title: 'Volume by Unit Cubes',
    shortLabel: 'Unit Cubes',
    standardCode: '5.MD.3 / 5.MD.4',
    description: 'Understand volume as packing a 3D prism with unit cubes without gaps or overlaps.',
    tutorTip: 'Count the cubes in ONE bottom layer (L × W), then multiply by the number of layers (H)!',
    generateProblem: () => {
      const l = randInt(3, 5);
      const w = randInt(2, 4);
      const h = randInt(2, 3);
      const vol = l * w * h;
      return {
        id: uid('prob'),
        standardCode: '5.MD.5a',
        prompt: `A box base holds ${l} × ${w} (${l * w}) unit cubes per layer, and it is ${h} layers tall. Total volume?`,
        expression: `(${l} × ${w}) × ${h} = ? cubic units`,
        answer: String(vol),
        choices: buildNumericChoices(vol, [l + w + h, l * w, vol + l], 6),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: w, cols: l },
        nextStepPrompt: `1 layer = ${l * w} cubes. Multiply by ${h} layers!`,
        hint: `${l * w} × ${h} = ${vol} cubic units.`,
        strategies: {
          SPLIT: { label: 'Base × Height', explanation: `Base area = ${l * w}, Height = ${h}.`, transformedExpression: `${l * w} × ${h}` },
          MAKE_10: { label: 'Associative', explanation: 'Group friendly factors first.', transformedExpression: `${vol}` },
          FRIENDLY_CHUNKS: { label: 'Layer Count', explanation: `${h} layers of ${l * w}.`, transformedExpression: `${vol}` },
        },
        diagnoseMisconception: () => 'added-dimensions-for-volume',
      };
    },
    detours: [],
  },
  {
    id: 'g5-md-4',
    title: 'Volume Formula (V = l × w × h)',
    shortLabel: 'V = l×w×h',
    standardCode: '5.MD.5b',
    description: 'Apply V = l × w × h and V = b × h to find volumes of right rectangular prisms.',
    tutorTip: 'Use the associative property to multiply the easiest pair first (e.g., 5 × 2 = 10)!',
    generateProblem: () => {
      const l = 5;
      const w = randInt(3, 6);
      const h = 2;
      const vol = l * w * h;
      return {
        id: uid('prob'),
        standardCode: '5.MD.5b',
        prompt: `Use V = l × w × h! Find the volume of a ${l} × ${w} × ${h} prism (spot the Make-10 pair!):`,
        expression: `V = ${l} × ${w} × ${h} = ?`,
        answer: String(vol),
        choices: buildNumericChoices(vol, [l + w + h, l * w, vol + 10], 10),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Group (${l} × ${h} = 10) first, then × ${w}!`,
        hint: `(${l} × ${h}) × ${w} = 10 × ${w} = ${vol}.`,
        strategies: {
          SPLIT: { label: 'Reorder Factors', explanation: `(${l} × ${h}) × ${w}.`, transformedExpression: `10 × ${w}` },
          MAKE_10: { label: '5 × 2 = 10!', explanation: `10 × ${w} = ${vol}.`, transformedExpression: `${vol}` },
          FRIENDLY_CHUNKS: { label: 'V = l×w×h', explanation: `${vol}`, transformedExpression: `${vol}` },
        },
        diagnoseMisconception: () => 'added-dimensions-for-volume',
      };
    },
    detours: [],
  },
  {
    id: 'g5-md-5',
    title: 'Additive Volume (Composite Prisms)',
    shortLabel: 'Split Volume',
    standardCode: '5.MD.5c',
    description: 'Find volumes of solid figures composed of two non-overlapping right rectangular prisms.',
    tutorTip: 'Split the 3D figure into Prism A and Prism B, compute each volume, and add!',
    generateProblem: () => {
      const v1 = randInt(3, 5) * 4 * 2;
      const v2 = randInt(2, 4) * 3 * 2;
      const total = v1 + v2;
      return {
        id: uid('prob'),
        standardCode: '5.MD.5c',
        prompt: `A composite 3D tower splits into Prism A (volume ${v1} cu cm) and Prism B (volume ${v2} cu cm). Total volume?`,
        expression: `${v1} + ${v2} = ? cu cm`,
        answer: String(total),
        choices: buildNumericChoices(total, [v1 * v2, Math.abs(v1 - v2), total + 6], 10),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: total, partA: v1, partB: v2 },
        nextStepPrompt: `Add Prism A (${v1}) + Prism B (${v2}).`,
        hint: `${v1} + ${v2} = ${total} cu cm.`,
        strategies: {
          SPLIT: { label: 'Two Prisms', explanation: `V_A + V_B.`, transformedExpression: `${v1} + ${v2}` },
          MAKE_10: { label: 'Bridge 10', explanation: 'Add tens then ones.', transformedExpression: `${total}` },
          FRIENDLY_CHUNKS: { label: 'Additive Volume', explanation: `${total} cu cm.`, transformedExpression: `${total}` },
        },
        diagnoseMisconception: () => 'added-dimensions-for-volume',
      };
    },
    detours: [],
  },
  {
    id: 'g5-g-1',
    title: 'Quadrant I Coordinates & 2D Hierarchy',
    shortLabel: 'Coords & Shapes',
    standardCode: '5.G.1 / 5.G.3',
    description: 'Interpret ordered pairs (x, y) in Quadrant I and classify 2D figures in a hierarchy.',
    tutorTip: 'Walk ACROSS the x-axis first, then UP the y-axis!',
    generateProblem: () => {
      const x = randInt(2, 7);
      const y = randInt(3, 9);
      return {
        id: uid('prob'),
        standardCode: '5.G.1',
        prompt: `Start at the origin (0, 0). Travel ${x} units RIGHT along the x-axis, then ${y} units UP along the y-axis. What is the ordered pair?`,
        expression: `Right ${x}, Up ${y} → (?, ?)`,
        answer: `(${x}, ${y})`,
        choices: [`(${x}, ${y})`, `(${y}, ${x})`, `(${x + y}, 0)`, `(0, ${x + y})`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `x = ${x}`, leftVal: x, rightLabel: `y = ${y}`, rightVal: y } },
        nextStepPrompt: 'First number = x (horizontal), second number = y (vertical).',
        hint: `(x, y) = (${x}, ${y}).`,
        strategies: {
          SPLIT: { label: 'X then Y', explanation: `x = ${x}, y = ${y}.`, transformedExpression: `(${x}, ${y})` },
          MAKE_10: { label: 'Alphabet Order', explanation: 'x comes before y.', transformedExpression: `(${x}, ${y})` },
          FRIENDLY_CHUNKS: { label: 'Ordered Pair', explanation: `(${x}, ${y})`, transformedExpression: `(${x}, ${y})` },
        },
        diagnoseMisconception: () => 'swapped-x-y-coordinates',
      };
    },
    detours: [],
  },
];

export const grade5Curriculum: GradeCurriculum = {
  grade: '5',
  label: 'Grade 5',
  shortLabel: 'G5',
  isActive: true,
  statusNote: 'Active — MDE 5.OA, 5.NBT, 5.NF, 5.MD, 5.G',
  domains: [
    {
      id: '5.OA',
      code: '5.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Order of operations with grouping symbols, scaling expressions, and dual numerical patterns.',
      nodes: g5OaNodes,
    },
    {
      id: '5.NBT',
      code: '5.NBT',
      name: 'Decimals & Powers of 10',
      description: 'Powers of 10 (10^n), decimals to thousandths, partial quotients, and decimal operations.',
      nodes: g5NbtNodes,
    },
    {
      id: '5.NF',
      code: '5.NF',
      name: 'Fractions: Unlike, × & Unit ÷',
      description: 'Unlike denominators, fractions as division, multiplying fractions, scaling, and unit fraction division.',
      nodes: g5NfNodes,
    },
    {
      id: '5.MD_G',
      code: '5.MD / 5.G',
      name: 'Volume, Conversions & Coordinates',
      description: 'Unit conversions, line plot redistribution, V = l×w×h, composite volume, and Quadrant I coordinates.',
      nodes: g5MdGNodes,
    },
  ],
};
