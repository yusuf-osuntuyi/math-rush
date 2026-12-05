import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const signedNumberDetour: DetourNode = {
  id: 'g7-detour-signed',
  misconceptionId: 'signed-addition-error',
  title: 'Detour: Zero Pairs & Number Line Direction',
  misconceptionLabel: 'Combined signed numbers incorrectly without tracking direction from 0',
  description: 'Adding a negative moves LEFT; subtracting a negative is adding the opposite (moves RIGHT).',
  standardCode: '7.NS.1',
  generateProblem: () => {
    const start = -randInt(4, 8);
    const add = randInt(6, 12);
    const ans = start + add;
    return {
      id: uid('prob'),
      standardCode: '7.NS.1b',
      prompt: `Start at ${start} on the number line and jump +${add} RIGHT. Where do you land?`,
      expression: `${start} + ${add} = ?`,
      answer: String(ans),
      choices: buildNumericChoices(ans, [start - add, -(Math.abs(start) + add), ans + 1], -20),
      inputMode: 'number',
      visualModel: 'number-line',
      alternateVisuals: ['number-line'],
      visualData: { min: start - 2, max: ans + 3, start, jumps: [Math.abs(start), ans] },
      nextStepPrompt: `First jump +${Math.abs(start)} to hit 0, then jump the remaining +${ans}!`,
      hint: `${start} + ${Math.abs(start)} = 0, plus ${ans} = ${ans}.`,
      strategies: {
        SPLIT: { label: 'Bridge to 0', explanation: `Split ${add} into ${Math.abs(start)} + ${ans}.`, transformedExpression: `0 + ${ans}` },
        MAKE_10: { label: 'Zero Pairs', explanation: `${Math.abs(start)} pairs cancel to 0.`, transformedExpression: String(ans) },
        FRIENDLY_CHUNKS: { label: 'Net Value', explanation: String(ans), transformedExpression: String(ans) },
      },
    };
  },
};

const g7RpNsNodes: CurriculumNode[] = [
  {
    id: 'g7-rp-1',
    title: 'Unit Rates with Fractions',
    shortLabel: 'Frac Unit Rate',
    standardCode: '7.RP.1',
    description: 'Compute unit rates associated with ratios of fractions (e.g., 1/2 mile in 1/4 hour = 2 mph).',
    tutorTip: 'Scale up the time to 1 full hour! E.g. 1/4 hr × 4 = 1 hr, so multiply distance × 4 too!',
    generateProblem: () => {
      const denom = pickRandom([2, 3, 4]);
      const milesPerPart = randInt(1, 3);
      const ans = milesPerPart * denom;
      return {
        id: uid('prob'),
        standardCode: '7.RP.1',
        prompt: `A runner travels ${milesPerPart} miles in 1/${denom} hour. At this rate, how many miles in 1 FULL hour?`,
        expression: `${milesPerPart} ÷ (1/${denom}) = ? mph`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [milesPerPart, denom, ans + 1], 1),
        inputMode: 'number',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar', 'number-line'],
        visualData: { numerator: 1, denominator: denom, shape: 'rectangle' },
        nextStepPrompt: `Multiply ${milesPerPart} miles by ${denom} (to make ${denom}/${denom} = 1 hour).`,
        hint: `${milesPerPart} × ${denom} = ${ans} mph.`,
        strategies: {
          SPLIT: { label: 'Scale to 1 Hr', explanation: `1/${denom} hr × ${denom} = 1 hr.`, transformedExpression: `${milesPerPart} × ${denom}` },
          MAKE_10: { label: 'Complex Frac', explanation: `${milesPerPart} ÷ (1/${denom}).`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Unit Rate', explanation: `${ans} mph`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
  {
    id: 'g7-rp-2',
    title: 'Constant of Proportionality (y = kx)',
    shortLabel: 'Unit Rate k',
    standardCode: '7.RP.2b / 7.RP.2c',
    description: 'Identify the constant of proportionality k = y/x and write equations y = kx.',
    tutorTip: 'Divide y by x at any point on the proportional line!',
    generateProblem: () => {
      const k = randInt(4, 12);
      const x = randInt(3, 6);
      const y = k * x;
      return {
        id: uid('prob'),
        standardCode: '7.RP.2b',
        prompt: `Total cost y is proportional to items x. When x = ${x}, y = \$${y}. Find the constant of proportionality k:`,
        expression: `y = kx  (${y} = k·${x}) → k = ?`,
        answer: String(k),
        choices: buildNumericChoices(k, [y - x, k + 2, x], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${x}k`, leftVal: y, rightLabel: String(y), rightVal: y } },
        nextStepPrompt: `k = y ÷ x = ${y} ÷ ${x}.`,
        hint: `k = ${y} ÷ ${x} = ${k} (so y = ${k}x).`,
        strategies: {
          SPLIT: { label: 'k = y / x', explanation: `${y} ÷ ${x}.`, transformedExpression: String(k) },
          MAKE_10: { label: 'Point (1, k)', explanation: 'Value at x = 1.', transformedExpression: String(k) },
          FRIENDLY_CHUNKS: { label: 'Unit Rate', explanation: String(k), transformedExpression: String(k) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-rp-3',
    title: 'Percent Increase, Tax & Discounts',
    shortLabel: '% Change',
    standardCode: '7.RP.3 / 7.EE.2',
    description: 'Solve multistep percent problems (discounts, markups, tax) using multiplicative factors (1.05a, 0.80a).',
    tutorTip: '20% off means you pay 80% (0.80 × price)!',
    generateProblem: () => {
      const price = pickRandom([40, 50, 60, 80]);
      const disc = 20;
      const ans = price * 0.8;
      return {
        id: uid('prob'),
        standardCode: '7.RP.3',
        prompt: `A \$${price} hoodie is ${disc}% OFF! What is the sale price?`,
        expression: `\$${price} × (1 - 0.${disc}) = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [price * 0.2, price - disc, price + 10], 5),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: price, start: price, jumps: [-(price * 0.2)] },
        nextStepPrompt: `10% of ${price} = ${price / 10}, so 20% = ${(price / 10) * 2}. Subtract from ${price}!`,
        hint: `${price} - ${(price / 10) * 2} = \$${ans} (or 0.8 × ${price} = ${ans}).`,
        strategies: {
          SPLIT: { label: '10% Benchmark', explanation: `20% = 2 × ${price / 10}.`, transformedExpression: `${price} - ${(price / 10) * 2}` },
          MAKE_10: { label: '80% Remaining', explanation: `0.80 × ${price}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Sale Price', explanation: `\$${ans}`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'answered-discount-instead-of-sale-price',
      };
    },
    detours: [],
  },
  {
    id: 'g7-ns-1',
    title: 'Add & Subtract Signed Numbers',
    shortLabel: 'Signed + / -',
    standardCode: '7.NS.1',
    description: 'Add and subtract integers using additive inverses (p - q = p + (-q)) and number lines.',
    tutorTip: 'Subtracting a negative (- (-q)) is the same as adding +q!',
    generateProblem: () => {
      const p = -randInt(3, 8);
      const q = randInt(4, 10);
      const ans = p + q;
      return {
        id: uid('prob'),
        standardCode: '7.NS.1c',
        prompt: `Rewrite subtraction of a negative as adding the opposite: ${p} - (-${q})`,
        expression: `${p} - (-${q}) = ${p} + ${q} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [p - q, -(Math.abs(p) + q), ans + 2], -20),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: p - 2, max: ans + 2, start: p, jumps: [Math.abs(p), ans] },
        nextStepPrompt: `Start at ${p} and move +${q} RIGHT.`,
        hint: `${p} + ${q} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Bridge to 0', explanation: `${p} + ${Math.abs(p)} = 0, + ${ans}.`, transformedExpression: String(ans) },
          MAKE_10: { label: 'Add Opposite', explanation: `- (-${q}) = +${q}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Net Sum', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
  {
    id: 'g7-ns-2',
    title: 'Multiply & Divide Signed Numbers',
    shortLabel: 'Signed × / ÷',
    standardCode: '7.NS.2',
    description: 'Apply sign rules for multiplying and dividing rational numbers (e.g., (-a)(-b) = +ab).',
    tutorTip: 'Same signs = POSITIVE; opposite signs = NEGATIVE!',
    generateProblem: () => {
      const a = -randInt(3, 7);
      const b = -randInt(2, 6);
      const ans = a * b;
      return {
        id: uid('prob'),
        standardCode: '7.NS.2a',
        prompt: `Multiply two negative integers: (${a}) × (${b})`,
        expression: `(${a}) × (${b}) = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [-ans, a + b, ans + 2], -50),
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `(${a})(${b})`, leftVal: ans, rightLabel: `+${ans}`, rightVal: ans } },
        nextStepPrompt: 'Negative × Negative = Positive!',
        hint: `Opposite of a negative is positive: (${a}) × (${b}) = +${ans}.`,
        strategies: {
          SPLIT: { label: 'Sign Rule', explanation: '(-) × (-) = (+).', transformedExpression: `+${ans}` },
          MAKE_10: { label: 'Magnitude', explanation: `${Math.abs(a)} × ${Math.abs(b)} = ${ans}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Product', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
  {
    id: 'g7-ns-3',
    title: 'Rational Numbers as Decimals',
    shortLabel: 'Frac → Dec',
    standardCode: '7.NS.2d',
    description: 'Convert rational numbers to terminating or repeating decimals.',
    tutorTip: 'Scale denominator to 10 or 100 when possible (e.g., 3/4 = 75/100 = 0.75)!',
    generateProblem: () => {
      const map = [
        { f: '3/4', d: '0.75' },
        { f: '2/5', d: '0.4' },
        { f: '3/5', d: '0.6' },
        { f: '1/8', d: '0.125' },
      ];
      const item = pickRandom(map);
      return {
        id: uid('prob'),
        standardCode: '7.NS.2d',
        prompt: `Convert the fraction ${item.f} into a decimal:`,
        expression: `${item.f} = ?`,
        answer: item.d,
        choices: [item.d, '0.25', '0.5', '0.34'].filter((v, i, a) => a.indexOf(v) === i),
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: Number(item.f[0]), denominator: Number(item.f[2]), shape: 'rectangle' },
        nextStepPrompt: 'Divide numerator by denominator (or scale to 100ths).',
        hint: `${item.f} = ${item.d}.`,
        strategies: {
          SPLIT: { label: 'Divide a ÷ b', explanation: `${item.f[0]} ÷ ${item.f[2]}.`, transformedExpression: item.d },
          MAKE_10: { label: 'Power of 10 Denom', explanation: 'Scale to 10, 100, or 1000.', transformedExpression: item.d },
          FRIENDLY_CHUNKS: { label: 'Decimal', explanation: item.d, transformedExpression: item.d },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
];

const g7EeGSpNodes: CurriculumNode[] = [
  {
    id: 'g7-ee-1',
    title: 'Combine Like Terms',
    shortLabel: 'Like Terms',
    standardCode: '7.EE.1',
    description: 'Add, subtract, factor, and expand linear expressions with rational coefficients.',
    tutorTip: 'Group x-terms together and constant numbers together!',
    generateProblem: () => {
      const a = randInt(3, 6);
      const b = randInt(2, 5);
      const c = randInt(2, 7);
      const ans = `${a + b}x + ${c}`;
      return {
        id: uid('prob'),
        standardCode: '7.EE.1',
        prompt: `Simplify by combining like terms: ${a}x + ${c} + ${b}x`,
        expression: `${a}x + ${c} + ${b}x = ?`,
        answer: ans,
        choices: [ans, `${a + b + c}x`, `${a * b}x + ${c}`, `${a}x + ${b + c}`],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${a}x+${b}x+${c}`, leftVal: a + b + c, rightLabel: ans, rightVal: a + b + c } },
        nextStepPrompt: `Add (${a}x + ${b}x) and keep + ${c} separate.`,
        hint: `(${a} + ${b})x + ${c} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Group Like Terms', explanation: `(${a}x + ${b}x) + ${c}.`, transformedExpression: ans },
          MAKE_10: { label: 'Keep Constants Apart', explanation: 'Cannot merge x with plain numbers.', transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Simplify', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'merged-unlike-terms',
      };
    },
    detours: [],
  },
  {
    id: 'g7-ee-2',
    title: 'Solve 2-Step Equations (px + q = r)',
    shortLabel: 'px + q = r',
    standardCode: '7.EE.4a',
    description: 'Solve two-step linear equations fluently by undoing addition/subtraction first, then multiplication.',
    tutorTip: 'Reverse Order of Operations: undo +q first, then divide by p!',
    generateProblem: () => {
      const p = randInt(2, 5);
      const x = randInt(3, 8);
      const q = randInt(2, 9);
      const r = p * x + q;
      return {
        id: uid('prob'),
        standardCode: '7.EE.4a',
        prompt: `Solve the 2-step equation for x: ${p}x + ${q} = ${r}`,
        expression: `${p}x + ${q} = ${r} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [r - q, x + 1, x - 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${p}x + ${q}`, leftVal: r, rightLabel: String(r), rightVal: r } },
        nextStepPrompt: `Step 1: ${r} - ${q} = ${p * x}. Step 2: Divide by ${p}!`,
        hint: `${p}x = ${p * x}, so x = ${p * x} ÷ ${p} = ${x}.`,
        strategies: {
          SPLIT: { label: 'Undo + First', explanation: `Subtract ${q} from both sides.`, transformedExpression: `${p}x = ${p * x}` },
          MAKE_10: { label: `Divide by ${p}`, explanation: `${p * x} ÷ ${p} = ${x}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Check Back', explanation: `${p}(${x}) + ${q} = ${r}.`, transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [],
  },
  {
    id: 'g7-ee-3',
    title: 'Solve p(x + q) = r Equations',
    shortLabel: 'p(x + q) = r',
    standardCode: '7.EE.4a',
    description: 'Solve equations of the form p(x + q) = r by dividing by p first or distributing.',
    tutorTip: 'If r is divisible by p, dividing both sides by p first is super fast!',
    generateProblem: () => {
      const p = randInt(2, 4);
      const x = randInt(3, 7);
      const q = randInt(2, 5);
      const r = p * (x + q);
      return {
        id: uid('prob'),
        standardCode: '7.EE.4a',
        prompt: `Solve ${p}(x + ${q}) = ${r} (Hint: divide both sides by ${p} first!):`,
        expression: `${p}(x + ${q}) = ${r} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [x + q, r / p, x + 2], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${p}(x+${q})`, leftVal: r, rightLabel: String(r), rightVal: r } },
        nextStepPrompt: `Divide ${r} by ${p} → x + ${q} = ${x + q}. Now subtract ${q}!`,
        hint: `x + ${q} = ${x + q}, so x = ${x}.`,
        strategies: {
          SPLIT: { label: `Divide by ${p}`, explanation: `x + ${q} = ${r / p}.`, transformedExpression: `x = ${r / p} - ${q}` },
          MAKE_10: { label: 'Check Answer', explanation: `${p}(${x} + ${q}) = ${r}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Solve', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [],
  },
  {
    id: 'g7-g-1',
    title: 'Supplementary & Complementary Angles',
    shortLabel: 'Angle Equations',
    standardCode: '7.G.5',
    description: 'Use facts about supplementary (180°) and complementary (90°) angles to solve for x.',
    tutorTip: 'Supplementary = Straight line (180°); Complementary = Corner (90°)!',
    generateProblem: () => {
      const isSupp = randInt(0, 1) === 1;
      const total = isSupp ? 180 : 90;
      const a = randInt(25, 65);
      const b = total - a;
      return {
        id: uid('prob'),
        standardCode: '7.G.5',
        prompt: `Two angles are ${isSupp ? 'SUPPLEMENTARY (180°)' : 'COMPLEMENTARY (90°)'}. One is ${a}°. Find x:`,
        expression: `x + ${a}° = ${total}° → x = ?°`,
        answer: String(b),
        choices: buildNumericChoices(b, [isSupp ? 90 - a : 180 - a, total + a, b + 10], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: total, partA: a, partB: b },
        nextStepPrompt: `Subtract ${a} from ${total}.`,
        hint: `${total} - ${a} = ${b}°.`,
        strategies: {
          SPLIT: { label: `${total}° Total`, explanation: `${total} - ${a}.`, transformedExpression: `${b}°` },
          MAKE_10: { label: 'Count Up', explanation: `${a} → ${Math.ceil(a / 10) * 10} → ${total}.`, transformedExpression: `${b}°` },
          FRIENDLY_CHUNKS: { label: 'Missing Angle', explanation: `${b}°`, transformedExpression: `${b}°` },
        },
        diagnoseMisconception: () => 'confused-supp-and-comp',
      };
    },
    detours: [],
  },
  {
    id: 'g7-g-2',
    title: 'Circle Circumference (C = πd)',
    shortLabel: 'Circles',
    standardCode: '7.G.4',
    description: 'Use C = πd (with π ≈ 3.14) to find circumference or diameter.',
    tutorTip: 'Circumference is a little more than 3 times the diameter!',
    generateProblem: () => {
      const d = randInt(2, 6) * 5;
      const c = Number((3.14 * d).toFixed(2));
      return {
        id: uid('prob'),
        standardCode: '7.G.4',
        prompt: `A wheel has diameter d = ${d} cm. Using π ≈ 3.14, find the circumference C = πd:`,
        expression: `C = 3.14 × ${d} = ? cm`,
        answer: String(c),
        choices: [String(c), String(3 * d), String(Number((3.14 * (d / 2)).toFixed(2))), String(Number((c + 10).toFixed(2)))],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: 1, shape: 'circle' },
        nextStepPrompt: `Split 3.14 × ${d} into (3 × ${d}) + (0.14 × ${d}).`,
        hint: `3 × ${d} = ${3 * d}, plus 0.14 × ${d} = ${(0.14 * d).toFixed(2)} → ${c}.`,
        strategies: {
          SPLIT: { label: '3 + 0.14 Split', explanation: `(3×${d}) + (0.14×${d}).`, transformedExpression: String(c) },
          MAKE_10: { label: 'Estimate 3d', explanation: `A bit over ${3 * d}.`, transformedExpression: String(c) },
          FRIENDLY_CHUNKS: { label: 'C = πd', explanation: String(c), transformedExpression: String(c) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-sp-1',
    title: 'Probability of Chance Events',
    shortLabel: 'Probability',
    standardCode: '7.SP.5 / 7.SP.7',
    description: 'Determine probabilities between 0 and 1 as favorable outcomes over total equally likely outcomes.',
    tutorTip: 'Probability = (Favorable Outcomes) / (Total Possible Outcomes).',
    generateProblem: () => {
      const fav = randInt(2, 4);
      const other = randInt(3, 6);
      const total = fav + other;
      return {
        id: uid('prob'),
        standardCode: '7.SP.7a',
        prompt: `A bag has ${fav} cyan chips and ${other} amber chips. Probability of drawing a CYAN chip?`,
        expression: `P(Cyan) = ?`,
        answer: `${fav}/${total}`,
        choices: [`${fav}/${total}`, `${fav}/${other}`, `${other}/${total}`, `1/${fav}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: fav, denominator: total, shape: 'rectangle' },
        nextStepPrompt: `Total chips = ${fav} + ${other} = ${total}.`,
        hint: `${fav} cyan out of ${total} total = ${fav}/${total}.`,
        strategies: {
          SPLIT: { label: 'Part / Whole', explanation: `Cyan (${fav}) / Total (${total}).`, transformedExpression: `${fav}/${total}` },
          MAKE_10: { label: 'Sum All', explanation: `${fav} + ${other} = ${total}.`, transformedExpression: `${fav}/${total}` },
          FRIENDLY_CHUNKS: { label: 'P(Event)', explanation: `${fav}/${total}`, transformedExpression: `${fav}/${total}` },
        },
        diagnoseMisconception: () => 'used-part-to-part-instead-of-whole',
      };
    },
    detours: [],
  },
];

export const grade7Curriculum: GradeCurriculum = {
  grade: '7',
  label: 'Grade 7',
  shortLabel: 'G7',
  isActive: true,
  statusNote: 'Active — MDE 7.RP, 7.NS, 7.EE, 7.G, 7.SP',
  domains: [
    {
      id: '7.RP_NS',
      code: '7.RP / 7.NS',
      name: 'Proportional & Rational Numbers',
      description: 'Fractional unit rates, y = kx, percent discounts, and signed number operations.',
      nodes: g7RpNsNodes,
    },
    {
      id: '7.EE_G_SP',
      code: '7.EE / 7.G / 7.SP',
      name: 'Equations, Angles, Circles & Probability',
      description: 'Like terms, 2-step equations, angle equations, circumference, and probability.',
      nodes: g7EeGSpNodes,
    },
  ],
};
