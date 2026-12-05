import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const ratioDetour: DetourNode = {
  id: 'g6-detour-ratio',
  misconceptionId: 'additive-ratio-error',
  title: 'Detour: Scale Ratios by Multiplying, Not Adding',
  misconceptionLabel: 'Added a constant instead of multiplying both parts of the ratio',
  description: 'Keep equivalent ratios proportional by multiplying BOTH quantities by the same factor.',
  standardCode: '6.RP.3',
  generateProblem: () => {
    const a = randInt(2, 4);
    const b = randInt(3, 5);
    const k = randInt(2, 4);
    const ans = b * k;
    return {
      id: uid('prob'),
      standardCode: '6.RP.3',
      prompt: `Ratio is ${a}:${b}. Multiply BOTH parts by ${k}! If ${a} becomes ${a * k}, what does ${b} become?`,
      expression: `${a}:${b} = ${a * k}:?`,
      answer: String(ans),
      choices: buildNumericChoices(ans, [b + (a * k - a), ans + 1, ans - 1], 2),
      inputMode: 'number',
      visualModel: 'balance-scale',
      alternateVisuals: ['balance-scale'],
      visualData: { comparisonItems: { leftLabel: `${a}×${k}=${a * k}`, leftVal: a * k, rightLabel: `${b}×${k}=?`, rightVal: ans } },
      nextStepPrompt: `Multiply ${b} × ${k}.`,
      hint: `${a} × ${k} = ${a * k}, so ${b} × ${k} = ${ans}.`,
      strategies: {
        SPLIT: { label: 'Scale Factor', explanation: `Multiplier is ×${k}.`, transformedExpression: `${b} × ${k}` },
        MAKE_10: { label: 'Proportional', explanation: 'Multiply both sides equally.', transformedExpression: String(ans) },
        FRIENDLY_CHUNKS: { label: 'Equivalent Ratio', explanation: `${a * k}:${ans}`, transformedExpression: String(ans) },
      },
    };
  },
};

const g6RpNsNodes: CurriculumNode[] = [
  {
    id: 'g6-rp-1',
    title: 'Unit Rates ($ per Item / mph)',
    shortLabel: 'Unit Rate',
    standardCode: '6.RP.2 / 6.RP.3b',
    description: 'Compute unit rates a/b associated with a ratio (e.g., $75 for 15 burgers = $5/burger).',
    tutorTip: 'Divide total cost or distance by the number of units to find the rate for ONE.',
    generateProblem: () => {
      const qty = randInt(4, 9);
      const rate = randInt(3, 8);
      const total = qty * rate;
      return {
        id: uid('prob'),
        standardCode: '6.RP.2',
        prompt: `You paid \$${total} for ${qty} arcade passes. What is the unit rate (\$ per 1 pass)?`,
        expression: `\$${total} ÷ ${qty} = \$? per pass`,
        answer: String(rate),
        choices: buildNumericChoices(rate, [total - qty, rate + 2, qty], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: total, partA: qty, partB: rate },
        nextStepPrompt: `Divide ${total} by ${qty}.`,
        hint: `${total} ÷ ${qty} = \$${rate} per pass.`,
        strategies: {
          SPLIT: { label: 'Per 1 Unit', explanation: `Total ÷ Quantity.`, transformedExpression: `${total} ÷ ${qty}` },
          MAKE_10: { label: 'Check ×', explanation: `${qty} × ${rate} = ${total}.`, transformedExpression: String(rate) },
          FRIENDLY_CHUNKS: { label: 'Unit Price', explanation: `\$${rate}`, transformedExpression: String(rate) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-2',
    title: 'Equivalent Ratio Tables',
    shortLabel: 'Ratio Tables',
    standardCode: '6.RP.3a',
    description: 'Scale equivalent ratios using multiplicative reasoning.',
    tutorTip: 'Find what you multiply the first column by, and do the exact same to the second!',
    generateProblem: () => {
      const a = randInt(2, 5);
      const b = randInt(3, 7);
      const k = randInt(3, 5);
      const ans = b * k;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3a',
        prompt: `A recipe uses ${a} cups flour to ${b} cups sugar. For ${a * k} cups flour, how many cups sugar?`,
        expression: `${a}:${b} = ${a * k}:?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [b + (a * k - a), ans + b, ans - 1], 2),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: k, cols: b },
        nextStepPrompt: `${a} × ${k} = ${a * k}. Now multiply ${b} × ${k}!`,
        hint: `${b} × ${k} = ${ans} cups sugar.`,
        strategies: {
          SPLIT: { label: `Scale ×${k}`, explanation: `Multiply both by ${k}.`, transformedExpression: `${b} × ${k}` },
          MAKE_10: { label: 'Batch Count', explanation: `${k} batches of ${b}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Ratio Match', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-3',
    title: 'Percent as Rate per 100',
    shortLabel: 'Percent %',
    standardCode: '6.RP.3c',
    description: 'Find a percent of a quantity using friendly 10% and 50% benchmarks.',
    tutorTip: 'Find 10% first (divide by 10), then multiply! E.g. 30% of 80 = 3 × 8 = 24.',
    generateProblem: () => {
      const pct = pickRandom([20, 30, 40]);
      const base = pickRandom([50, 60, 80, 90]);
      const ans = (pct / 100) * base;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3c',
        prompt: `Use the 10% benchmark! Find ${pct}% of ${base}:`,
        expression: `${pct}% of ${base} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [base - pct, ans + 10, base / 10], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: base, start: 0, jumps: Array(pct / 10).fill(base / 10) },
        nextStepPrompt: `10% of ${base} = ${base / 10}. Multiply by ${pct / 10}!`,
        hint: `${pct / 10} × ${base / 10} = ${ans}.`,
        strategies: {
          SPLIT: { label: '10% Benchmark', explanation: `10% of ${base} = ${base / 10}.`, transformedExpression: `${pct / 10} × ${base / 10}` },
          MAKE_10: { label: 'Per 100', explanation: `${pct}/100 × ${base}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Scale 10%', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-ns-1',
    title: 'Divide Fractions by Fractions',
    shortLabel: 'Frac ÷ Frac',
    standardCode: '6.NS.1',
    description: 'Compute quotients of fractions by reasoning about how many c/d fit inside a/b.',
    tutorTip: '(a/b) ÷ (c/d) = (a/b) × (d/c) — check with common denominators too!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '6.NS.1',
        prompt: 'How many 1/4-cup servings are in 3/4 of a cup of yogurt?',
        expression: `(3/4) ÷ (1/4) = ?`,
        answer: '3',
        choices: ['3', '3/16', '4/3', '12'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 3, denominator: 4, shape: 'rectangle' },
        nextStepPrompt: '3 fourths divided by 1 fourth = how many fourths?',
        hint: 'There are 3 pieces of size 1/4 inside 3/4!',
        strategies: {
          SPLIT: { label: 'Common Denom', explanation: '3 fourths ÷ 1 fourth = 3.', transformedExpression: '3' },
          MAKE_10: { label: 'Multiply Recip', explanation: '(3/4) × (4/1) = 3.', transformedExpression: '3' },
          FRIENDLY_CHUNKS: { label: 'Count Pieces', explanation: '3', transformedExpression: '3' },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-ns-2',
    title: 'GCF & Distributive Factoring',
    shortLabel: 'GCF Factor',
    standardCode: '6.NS.4',
    description: 'Use the distributive property to factor out the GCF (e.g., 36 + 8 = 4(9 + 2)).',
    tutorTip: 'Find the largest number that divides BOTH terms evenly!',
    generateProblem: () => {
      const gcf = pickRandom([4, 6, 8]);
      const a = 3;
      const b = 5;
      const t1 = gcf * a;
      const t2 = gcf * b;
      return {
        id: uid('prob'),
        standardCode: '6.NS.4',
        prompt: `Factor out the Greatest Common Factor (${gcf}) from ${t1} + ${t2}:`,
        expression: `${t1} + ${t2} = ${gcf}(? + ${b})`,
        answer: String(a),
        choices: buildNumericChoices(a, [t1, gcf, a + 1], 1),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: gcf, cols: a + b },
        nextStepPrompt: `${gcf} × ? = ${t1}.`,
        hint: `${t1} ÷ ${gcf} = ${a}, so ${gcf}(${a} + ${b}).`,
        strategies: {
          SPLIT: { label: `Divide by ${gcf}`, explanation: `${t1} ÷ ${gcf} = ${a}.`, transformedExpression: `${gcf}(${a} + ${b})` },
          MAKE_10: { label: 'Check Product', explanation: `${gcf}×${a} + ${gcf}×${b} = ${t1}+${t2}.`, transformedExpression: String(a) },
          FRIENDLY_CHUNKS: { label: 'Factor Out', explanation: String(a), transformedExpression: String(a) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ns-3',
    title: 'Negative Numbers & Absolute Value',
    shortLabel: 'Negatives & |x|',
    standardCode: '6.NS.5 / 6.NS.7',
    description: 'Compare negative rational numbers and interpret absolute value |x| as distance from 0.',
    tutorTip: 'Further RIGHT on the number line is warmer/greater (-3 > -7), even though |-7| > |-3|!',
    generateProblem: () => {
      const a = -randInt(2, 5);
      const b = -randInt(7, 12);
      return {
        id: uid('prob'),
        standardCode: '6.NS.7a',
        prompt: `Compare ${a}°C and ${b}°C on the number line (remember: warmer / further right is greater!):`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: '>',
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'balance-scale'],
        visualData: { min: b - 2, max: 0, start: b, jumps: [a - b] },
        nextStepPrompt: `Is ${a} to the right or left of ${b}?`,
        hint: `${a} is closer to 0 (warmer) than ${b}, so ${a} > ${b}!`,
        strategies: {
          SPLIT: { label: 'Number Line', explanation: `${a} is right of ${b}.`, transformedExpression: `${a} > ${b}` },
          MAKE_10: { label: 'Distance to 0', explanation: `|${a}| < |${b}|, so ${a} is warmer.`, transformedExpression: '>' },
          FRIENDLY_CHUNKS: { label: 'Right = Greater', explanation: '>', transformedExpression: '>' },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [],
  },
];

const g6EeGNodes: CurriculumNode[] = [
  {
    id: 'g6-ee-1',
    title: 'Exponents (a^n)',
    shortLabel: 'Exponents',
    standardCode: '6.EE.1',
    description: 'Write and evaluate numerical expressions involving whole-number exponents.',
    tutorTip: '2^3 means 2 × 2 × 2 = 8, NOT 2 × 3 = 6!',
    generateProblem: () => {
      const base = pickRandom([2, 3, 4, 5]);
      const exp = base === 2 ? randInt(3, 4) : randInt(2, 3);
      const ans = Math.pow(base, exp);
      return {
        id: uid('prob'),
        standardCode: '6.EE.1',
        prompt: `Evaluate ${base}^${exp} (multiply ${base} by itself ${exp} times—NOT ${base} × ${exp}!):`,
        expression: `${base}^${exp} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [base * exp, ans + base, ans - base], 2),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: ans, partA: base, partB: Math.pow(base, exp - 1) },
        nextStepPrompt: Array(exp).fill(base).join(' × '),
        hint: `${Array(exp).fill(base).join(' × ')} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Expand Power', explanation: Array(exp).fill(base).join(' × '), transformedExpression: String(ans) },
          MAKE_10: { label: 'Step Multiply', explanation: `${base} × ${base} = ${base * base}...`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Repeated ×', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'multiplied-base-by-exponent',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-2',
    title: 'Evaluate Algebraic Expressions',
    shortLabel: 'Eval Vars',
    standardCode: '6.EE.2c',
    description: 'Substitute specific values for variables in expressions and formulas.',
    tutorTip: 'Replace the letter with parentheses around the value, then follow Order of Operations.',
    generateProblem: () => {
      const x = randInt(3, 7);
      const k = randInt(2, 4);
      const c = randInt(2, 8);
      const ans = k * x + c;
      return {
        id: uid('prob'),
        standardCode: '6.EE.2c',
        prompt: `Evaluate ${k}x + ${c} when x = ${x}:`,
        expression: `${k}(${x}) + ${c} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [k + x + c, k * (x + c), ans + 2], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: ans, partA: k * x, partB: c },
        nextStepPrompt: `Multiply ${k} × ${x} first, then add ${c}.`,
        hint: `${k} × ${x} = ${k * x}, plus ${c} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Substitute', explanation: `${k}(${x}) + ${c}.`, transformedExpression: `${k * x} + ${c}` },
          MAKE_10: { label: 'Order of Ops', explanation: 'Multiply before adding.', transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Evaluate', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'multiplied-base-by-exponent',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-3',
    title: 'Equivalent Expressions (Distributive)',
    shortLabel: 'Equiv Expr',
    standardCode: '6.EE.3 / 6.EE.4',
    description: 'Apply the distributive property to generate equivalent algebraic expressions.',
    tutorTip: '3(2 + x) = 3×2 + 3×x = 6 + 3x — distribute to EVERY term inside!',
    generateProblem: () => {
      const k = randInt(2, 5);
      const a = randInt(2, 6);
      const ans = `${k * a} + ${k}x`;
      return {
        id: uid('prob'),
        standardCode: '6.EE.3',
        prompt: `Expand ${k}(${a} + x) using the Distributive Property:`,
        expression: `${k}(${a} + x) = ?`,
        answer: ans,
        choices: [ans, `${k * a} + x`, `${k + a} + ${k}x`, `${k * a}x`],
        inputMode: 'choice',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: k, cols: a + 1 },
        nextStepPrompt: `Multiply ${k} by ${a} AND ${k} by x.`,
        hint: `${k}×${a} + ${k}×x = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Distribute Both', explanation: `(${k}×${a}) + (${k}×x).`, transformedExpression: ans },
          MAKE_10: { label: 'Area Model', explanation: `Width ${k}, parts ${a} and x.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Expand', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'forgot-to-distribute-second-term',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-4',
    title: 'Solve 1-Step Equations (x + p = q)',
    shortLabel: 'x + p = q',
    standardCode: '6.EE.7',
    description: 'Solve one-variable equations using inverse operations to keep both sides balanced.',
    tutorTip: 'Undo +p by subtracting p from BOTH sides of the balance scale!',
    generateProblem: () => {
      const x = randInt(5, 18);
      const p = randInt(4, 15);
      const q = x + p;
      return {
        id: uid('prob'),
        standardCode: '6.EE.7',
        prompt: `Keep the scale balanced! Solve for x: x + ${p} = ${q}`,
        expression: `x + ${p} = ${q} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [q + p, x + 1, x - 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'number-bond'],
        visualData: { comparisonItems: { leftLabel: `x + ${p}`, leftVal: q, rightLabel: String(q), rightVal: q } },
        nextStepPrompt: `Subtract ${p} from both sides: ${q} - ${p}.`,
        hint: `x = ${q} - ${p} = ${x}.`,
        strategies: {
          SPLIT: { label: 'Inverse -', explanation: `Subtract ${p} from both sides.`, transformedExpression: `${q} - ${p}` },
          MAKE_10: { label: 'Balance Check', explanation: `${x} + ${p} = ${q}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Isolate x', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'added-instead-of-subtracted',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-5',
    title: 'Solve 1-Step Equations (px = q)',
    shortLabel: 'px = q',
    standardCode: '6.EE.7',
    description: 'Solve multiplication equations px = q by dividing both sides by p.',
    tutorTip: 'Undo multiplying by p by dividing both sides by p!',
    generateProblem: () => {
      const p = randInt(3, 9);
      const x = randInt(4, 12);
      const q = p * x;
      return {
        id: uid('prob'),
        standardCode: '6.EE.7',
        prompt: `Solve for x by dividing both sides by ${p}:`,
        expression: `${p}x = ${q} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [q - p, q * p, x + 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${p}x`, leftVal: q, rightLabel: String(q), rightVal: q } },
        nextStepPrompt: `${q} ÷ ${p} = ?`,
        hint: `x = ${q} ÷ ${p} = ${x}.`,
        strategies: {
          SPLIT: { label: `Divide by ${p}`, explanation: `${q} ÷ ${p}.`, transformedExpression: String(x) },
          MAKE_10: { label: 'Check ×', explanation: `${p} × ${x} = ${q}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Isolate x', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'subtracted-coefficient-instead-of-dividing',
      };
    },
    detours: [],
  },
  {
    id: 'g6-g-1',
    title: 'Area of Triangles by Composing',
    shortLabel: 'Triangle Area',
    standardCode: '6.G.1',
    description: 'Find the area of triangles by seeing every triangle as half of a b × h rectangle.',
    tutorTip: 'Area of Triangle = 1/2 × base × height (half of the enclosing rectangle!).',
    generateProblem: () => {
      const b = randInt(4, 10);
      const h = randInt(2, 6) * 2;
      const area = (b * h) / 2;
      return {
        id: uid('prob'),
        standardCode: '6.G.1',
        prompt: `A triangle has base = ${b} and height = ${h}. (Hint: It is HALF of a ${b} × ${h} rectangle!)`,
        expression: `Area = 1/2 × ${b} × ${h} = ?`,
        answer: String(area),
        choices: buildNumericChoices(area, [b * h, b + h, area + 2], 2),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: h, cols: b },
        nextStepPrompt: `Rectangle = ${b * h}. Take half of ${b * h}!`,
        hint: `(${b} × ${h}) ÷ 2 = ${area}.`,
        strategies: {
          SPLIT: { label: 'Half Rectangle', explanation: `1/2 of (${b} × ${h}).`, transformedExpression: `${b * h} ÷ 2` },
          MAKE_10: { label: 'Halve Even First', explanation: `${b} × (${h / 2}) = ${area}.`, transformedExpression: String(area) },
          FRIENDLY_CHUNKS: { label: '1/2 bh', explanation: String(area), transformedExpression: String(area) },
        },
        diagnoseMisconception: () => 'forgot-to-halve-triangle-area',
      };
    },
    detours: [],
  },
];

export const grade6Curriculum: GradeCurriculum = {
  grade: '6',
  label: 'Grade 6',
  shortLabel: 'G6',
  isActive: true,
  statusNote: 'Active — MDE 6.RP, 6.NS, 6.EE, 6.G',
  domains: [
    {
      id: '6.RP_NS',
      code: '6.RP / 6.NS',
      name: 'Ratios, Percents & Rational Numbers',
      description: 'Unit rates, ratio tables, 10% benchmark percents, fraction division, GCF, and negative numbers.',
      nodes: g6RpNsNodes,
    },
    {
      id: '6.EE_G',
      code: '6.EE / 6.G',
      name: 'Expressions, Equations & Geometry',
      description: 'Exponents, evaluating & expanding expressions, 1-step equations, and triangle area.',
      nodes: g6EeGNodes,
    },
  ],
};
