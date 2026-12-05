import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const signedNumberDetour: DetourNode = {
  id: 'g7-detour-signed',
  misconceptionId: 'signed-addition-error',
  title: 'Detour: Zero-Pair Chips & Number Line',
  misconceptionLabel: 'Combined signed numbers without cancelling zero pairs (+1 and -1 = 0)',
  description: 'Each positive cyan chip and negative coral chip cancel to 0! What remains is your answer.',
  standardCode: '7.NS.1',
  generateProblem: () => {
    const start = -randInt(4, 8);
    const add = randInt(6, 12);
    const ans = start + add;
    return {
      id: uid('prob'),
      standardCode: '7.NS.1b',
      prompt: `Use Zero Pairs! Combine ${start} (coral) + ${add} (cyan):`,
      expression: `${start} + ${add} = ?`,
      answer: String(ans),
      choices: buildNumericChoices(ans, [start - add, -(Math.abs(start) + add), ans + 1], -20),
      inputMode: 'number',
      visualModel: 'algebra-tiles',
      alternateVisuals: ['algebra-tiles', 'number-line'],
      visualData: { algebraTerms: [{ coeff: start, label: '1' }, { coeff: add, label: '1' }] },
      nextStepPrompt: `${Math.abs(start)} zero pairs cancel out! How many cyan chips remain?`,
      hint: `${start} + ${Math.abs(start)} = 0, plus ${ans} = ${ans}.`,
      strategies: {
        SPLIT: { label: 'Zero Pairs', explanation: `Cancel ${Math.abs(start)} pairs to 0.`, transformedExpression: `0 + ${ans}` },
        MAKE_10: { label: 'Number Line', explanation: `Hop right +${add} from ${start}.`, transformedExpression: String(ans) },
        FRIENDLY_CHUNKS: { label: 'Net Value', explanation: String(ans), transformedExpression: String(ans) },
      },
    };
  },
};

const twoStepEqDetour: DetourNode = {
  id: 'g7-detour-twostep',
  misconceptionId: 'divided-before-subtracting',
  title: 'Detour: Undo Addition/Subtraction First',
  misconceptionLabel: 'Divided by coefficient before removing the constant term',
  description: 'Isolate the x-term on the balance scale by removing the constant first, THEN divide.',
  standardCode: '7.EE.4a',
  generateProblem: () => {
    const p = randInt(2, 4);
    const x = randInt(3, 6);
    const q = randInt(2, 5);
    const r = p * x + q;
    return {
      id: uid('prob'),
      standardCode: '7.EE.4a',
      prompt: `Step 1: Remove ${q} from both sides of ${p}x + ${q} = ${r}. What is ${p}x equal to?`,
      expression: `${p}x + ${q} = ${r} → ${p}x = ?`,
      answer: String(p * x),
      choices: buildNumericChoices(p * x, [r + q, x, r], 2),
      inputMode: 'number',
      visualModel: 'balance-scale',
      alternateVisuals: ['balance-scale'],
      visualData: { comparisonItems: { leftLabel: `${p}x + ${q}`, leftVal: r, rightLabel: String(r), rightVal: r } },
      nextStepPrompt: `Subtract ${q} from ${r}.`,
      hint: `${r} - ${q} = ${p * x}.`,
      strategies: {
        SPLIT: { label: `Remove ${q}`, explanation: `${r} - ${q} = ${p * x}.`, transformedExpression: `${p}x = ${p * x}` },
        MAKE_10: { label: 'Balance', explanation: 'Subtract equally from both pans.', transformedExpression: String(p * x) },
        FRIENDLY_CHUNKS: { label: 'Isolate px', explanation: String(p * x), transformedExpression: String(p * x) },
      },
    };
  },
};

const g7RpNodes: CurriculumNode[] = [
  {
    id: 'g7-rp-1',
    title: 'Unit Rates with Complex Fractions',
    shortLabel: 'Frac Unit Rate',
    standardCode: '7.RP.1',
    description: 'Compute unit rates associated with ratios of fractions (e.g., 1/2 mi in 1/4 hr = 2 mph).',
    tutorTip: 'Scale the denominator fraction up to 1 whole hour!',
    generateProblem: () => {
      const denom = pickRandom([2, 3, 4]);
      const miles = randInt(1, 3);
      const ans = miles * denom;
      return {
        id: uid('prob'),
        standardCode: '7.RP.1',
        prompt: `A drone flies ${miles} miles in 1/${denom} hour. What is its speed in miles per 1 FULL hour?`,
        expression: `${miles} ÷ (1/${denom}) = ? mph`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [miles, denom, ans + 1], 1),
        inputMode: 'number',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram', 'fraction-bar'],
        visualData: { tapeA: { label: `1/${denom} HR`, parts: 1, partValue: String(miles) }, tapeB: { label: '1 FULL HR', parts: denom, partValue: String(miles) } },
        nextStepPrompt: `Multiply ${miles} × ${denom}.`,
        hint: `${miles} × ${denom} = ${ans} mph.`,
        strategies: {
          SPLIT: { label: 'Scale to 1 Hr', explanation: `1/${denom} hr × ${denom} = 1 hr.`, transformedExpression: `${miles} × ${denom}` },
          MAKE_10: { label: 'Complex Frac', explanation: `${miles} ÷ (1/${denom}).`, transformedExpression: String(ans) },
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
    description: 'Identify the constant of proportionality k = y/x in tables, graphs, and equations y = kx.',
    tutorTip: 'Proportional graphs ALWAYS form a straight line through the origin (0, 0)!',
    generateProblem: () => {
      const k = randInt(4, 12);
      const x = randInt(3, 6);
      const y = k * x;
      return {
        id: uid('prob'),
        standardCode: '7.RP.2b',
        prompt: `In a proportional table, when x = ${x}, y = ${y}. Find the constant of proportionality k (y = kx):`,
        expression: `k = ${y} / ${x} = ?`,
        answer: String(k),
        choices: buildNumericChoices(k, [y - x, k + 2, x], 1),
        inputMode: 'number',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane', 'balance-scale'],
        visualData: { points: [{ x: 0, y: 0, label: '(0,0)' }, { x: 1, y: Math.min(k, 8), label: `(1,${k})` }], showRightTriangle: true },
        nextStepPrompt: `k = y ÷ x = ${y} ÷ ${x}.`,
        hint: `k = ${k}, so the equation is y = ${k}x.`,
        strategies: {
          SPLIT: { label: 'k = y / x', explanation: `${y} ÷ ${x}.`, transformedExpression: String(k) },
          MAKE_10: { label: 'Point (1, k)', explanation: 'Value when x = 1.', transformedExpression: String(k) },
          FRIENDLY_CHUNKS: { label: 'Unit Rate', explanation: String(k), transformedExpression: String(k) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-rp-3',
    title: 'Markdowns & Discounts',
    shortLabel: 'Discounts %',
    standardCode: '7.RP.3 / 7.EE.2',
    description: 'Solve discount and markdown problems using 10% benchmarks or multiplier (1 - r).',
    tutorTip: '20% off means you pay 80% (0.80 × original)!',
    generateProblem: () => {
      const price = pickRandom([40, 50, 60, 80]);
      const disc = 20;
      const ans = price * 0.8;
      return {
        id: uid('prob'),
        standardCode: '7.RP.3',
        prompt: `A \$${price} jacket has a ${disc}% markdown. What is the final sale price?`,
        expression: `\$${price} × 0.80 = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [price * 0.2, price - disc, price + 10], 5),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: price, start: price, jumps: [-(price * 0.2)] },
        nextStepPrompt: `Subtract 20% (\$${price * 0.2}) from \$${price}.`,
        hint: `\$${price} - \$${price * 0.2} = \$${ans}.`,
        strategies: {
          SPLIT: { label: '10% Benchmark', explanation: `20% = 2 × ${price / 10}.`, transformedExpression: `${price} - ${(price / 10) * 2}` },
          MAKE_10: { label: '80% Paid', explanation: `0.80 × ${price}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Sale Price', explanation: `\$${ans}`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'answered-discount-instead-of-sale-price',
      };
    },
    detours: [],
  },
  {
    id: 'g7-rp-4',
    title: 'Tax, Tip & Markup (1.08a)',
    shortLabel: 'Tax & Tip',
    standardCode: '7.RP.3 / 7.EE.2',
    description: 'Solve markup, sales tax, and gratuity problems using a + ra = (1 + r)a.',
    tutorTip: 'Adding 10% tax is the same as multiplying by 1.10!',
    generateProblem: () => {
      const bill = pickRandom([30, 40, 50, 70]);
      const tip = bill * 0.1;
      const total = bill + tip;
      return {
        id: uid('prob'),
        standardCode: '7.RP.3',
        prompt: `A meal costs \$${bill}. You leave a 10% tip. What is the TOTAL with tip?`,
        expression: `\$${bill} × 1.10 = ?`,
        answer: String(total),
        choices: buildNumericChoices(total, [tip, bill + 10, total + 5], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: total, partA: bill, partB: tip },
        nextStepPrompt: `10% of ${bill} = ${tip}. Add ${bill} + ${tip}!`,
        hint: `${bill} + ${tip} = \$${total}.`,
        strategies: {
          SPLIT: { label: '10% + Original', explanation: `${bill} + ${tip}.`, transformedExpression: String(total) },
          MAKE_10: { label: '1.10 Multiplier', explanation: `1.10 × ${bill} = ${total}.`, transformedExpression: String(total) },
          FRIENDLY_CHUNKS: { label: 'Total', explanation: `\$${total}`, transformedExpression: String(total) },
        },
        diagnoseMisconception: () => 'answered-discount-instead-of-sale-price',
      };
    },
    detours: [],
  },
  {
    id: 'g7-rp-5',
    title: 'Simple Interest (I = Prt)',
    shortLabel: 'Interest',
    standardCode: '7.RP.3',
    description: 'Calculate simple interest using I = Principal × rate × time.',
    tutorTip: 'Find 1 year of interest (P × r), then multiply by the number of years (t)!',
    generateProblem: () => {
      const p = pickRandom([200, 300, 400]);
      const years = randInt(2, 3);
      const interest = p * 0.05 * years;
      return {
        id: uid('prob'),
        standardCode: '7.RP.3',
        prompt: `You deposit \$${p} at 5% simple interest per year for ${years} years. How much INTEREST do you earn?`,
        expression: `I = \$${p} × 0.05 × ${years} = ?`,
        answer: String(interest),
        choices: buildNumericChoices(interest, [p + interest, p * 0.05, interest * 2], 5),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: interest + 10, start: 0, jumps: Array(years).fill(p * 0.05) },
        nextStepPrompt: `5% of ${p} = ${p * 0.05} per year. Multiply by ${years} years!`,
        hint: `${p * 0.05} × ${years} = \$${interest}.`,
        strategies: {
          SPLIT: { label: '5% = Half of 10%', explanation: `10%=${p * 0.1}, 5%=${p * 0.05}.`, transformedExpression: `${p * 0.05} × ${years}` },
          MAKE_10: { label: 'Yearly Jumps', explanation: `${years} years × \$${p * 0.05}.`, transformedExpression: String(interest) },
          FRIENDLY_CHUNKS: { label: 'I = Prt', explanation: `\$${interest}`, transformedExpression: String(interest) },
        },
        diagnoseMisconception: () => 'answered-discount-instead-of-sale-price',
      };
    },
    detours: [],
  },
  {
    id: 'g7-rp-6',
    title: 'Percent Error',
    shortLabel: '% Error',
    standardCode: '7.RP.3',
    description: 'Calculate percent error = |estimate - actual| / actual × 100%.',
    tutorTip: 'Always divide the difference by the ACTUAL value (not the estimate)!',
    generateProblem: () => {
      const actual = 50;
      const diff = pickRandom([5, 10]);
      const est = actual + diff;
      const pctErr = (diff / actual) * 100;
      return {
        id: uid('prob'),
        standardCode: '7.RP.3',
        prompt: `You estimated ${est} marbles, but the ACTUAL count was ${actual}. What is the Percent Error?`,
        expression: `|${est} - ${actual}| ÷ ${actual} = ?%`,
        answer: String(pctErr),
        choices: [String(pctErr), String(diff), String(pctErr * 2), '50'],
        inputMode: 'choice',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram'],
        visualData: { tapeA: { label: 'ERROR', parts: 1, partValue: String(diff) }, tapeB: { label: 'ACTUAL', parts: actual / diff, partValue: String(diff) } },
        nextStepPrompt: `Difference = ${diff}. Divide ${diff} ÷ ${actual} (scale to /100)!`,
        hint: `${diff}/${actual} = ${diff * 2}/100 = ${pctErr}%.`,
        strategies: {
          SPLIT: { label: 'Diff / Actual', explanation: `${diff} ÷ ${actual}.`, transformedExpression: `${diff * 2}/100` },
          MAKE_10: { label: 'Scale to 100', explanation: `×2 top and bottom.`, transformedExpression: `${pctErr}%` },
          FRIENDLY_CHUNKS: { label: '% Error', explanation: `${pctErr}%`, transformedExpression: String(pctErr) },
        },
        diagnoseMisconception: () => 'answered-discount-instead-of-sale-price',
      };
    },
    detours: [],
  },
];

const g7NsNodes: CurriculumNode[] = [
  {
    id: 'g7-ns-1',
    title: 'Zero-Pair Chips & Additive Inverse',
    shortLabel: 'Zero Pairs',
    standardCode: '7.NS.1a / 7.NS.1b',
    description: 'Combine opposite quantities using zero-pair chips and number lines.',
    tutorTip: 'A number and its opposite always sum to 0!',
    generateProblem: () => {
      const a = -randInt(3, 7);
      const b = randInt(5, 10);
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: '7.NS.1b',
        prompt: `Combine ${a} + ${b} by cancelling zero pairs:`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a - b, -(Math.abs(a) + b), ans + 1], -20),
        inputMode: 'number',
        visualModel: 'algebra-tiles',
        alternateVisuals: ['algebra-tiles', 'number-line'],
        visualData: { algebraTerms: [{ coeff: a, label: '1' }, { coeff: b, label: '1' }] },
        nextStepPrompt: `${Math.abs(a)} pairs cancel to 0!`,
        hint: `${a} + ${b} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Zero Pairs', explanation: `${Math.abs(a)} cancel to 0.`, transformedExpression: `0 + ${ans}` },
          MAKE_10: { label: 'Bridge to 0', explanation: `${a} → 0 → ${ans}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Sum', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
  {
    id: 'g7-ns-2',
    title: 'Subtract Rational Numbers (p - q = p + (-q))',
    shortLabel: 'Sub Signed',
    standardCode: '7.NS.1c',
    description: 'Understand subtraction of rational numbers as adding the additive inverse.',
    tutorTip: 'Subtracting a negative (- (-q)) is the same as adding +q!',
    generateProblem: () => {
      const p = -randInt(3, 8);
      const q = randInt(4, 10);
      const ans = p + q;
      return {
        id: uid('prob'),
        standardCode: '7.NS.1c',
        prompt: `Rewrite subtraction as adding the opposite: ${p} - (-${q})`,
        expression: `${p} - (-${q}) = ${p} + ${q} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [p - q, -(Math.abs(p) + q), ans + 2], -20),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: p - 2, max: ans + 2, start: p, jumps: [Math.abs(p), ans] },
        nextStepPrompt: `Start at ${p} and jump +${q} RIGHT.`,
        hint: `${p} + ${q} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Add Opposite', explanation: `- (-${q}) = +${q}.`, transformedExpression: `${p} + ${q}` },
          MAKE_10: { label: 'Bridge 0', explanation: `${p} → 0 → ${ans}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Result', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
  {
    id: 'g7-ns-3',
    title: 'Multiply Signed Rational Numbers',
    shortLabel: 'Signed ×',
    standardCode: '7.NS.2a',
    description: 'Multiply positive and negative rational numbers using properties of operations.',
    tutorTip: 'Same signs = POSITIVE; opposite signs = NEGATIVE!',
    generateProblem: () => {
      const a = -randInt(3, 7);
      const b = -randInt(2, 6);
      const ans = a * b;
      return {
        id: uid('prob'),
        standardCode: '7.NS.2a',
        prompt: `Multiply (${a}) × (${b}):`,
        expression: `(${a}) × (${b}) = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [-ans, a + b, ans + 2], -50),
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `(${a})(${b})`, leftVal: ans, rightLabel: `+${ans}`, rightVal: ans } },
        nextStepPrompt: 'Negative × Negative = Positive!',
        hint: `(${a}) × (${b}) = +${ans}.`,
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
    id: 'g7-ns-4',
    title: 'Divide Signed Rational Numbers',
    shortLabel: 'Signed ÷',
    standardCode: '7.NS.2b',
    description: 'Divide signed integers and recognize -(p/q) = (-p)/q = p/(-q).',
    tutorTip: 'Opposite signs in division always yield a NEGATIVE quotient!',
    generateProblem: () => {
      const div = randInt(3, 8);
      const q = -randInt(2, 7);
      const dividend = div * Math.abs(q);
      return {
        id: uid('prob'),
        standardCode: '7.NS.2b',
        prompt: `Divide ${dividend} ÷ (-${div}):`,
        expression: `${dividend} ÷ (-${div}) = ?`,
        answer: String(q),
        choices: [String(q), String(Math.abs(q)), String(dividend - div), String(q - 1)],
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: dividend, partA: -div, partB: q },
        nextStepPrompt: 'Positive ÷ Negative = Negative!',
        hint: `${dividend} ÷ (-${div}) = ${q}.`,
        strategies: {
          SPLIT: { label: 'Sign Check', explanation: '(+) ÷ (-) = (-).', transformedExpression: String(q) },
          MAKE_10: { label: 'Inverse ×', explanation: `(-${div}) × (${q}) = ${dividend}.`, transformedExpression: String(q) },
          FRIENDLY_CHUNKS: { label: 'Quotient', explanation: String(q), transformedExpression: String(q) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
  {
    id: 'g7-ns-5',
    title: 'Terminating vs. Repeating Decimals',
    shortLabel: 'Frac → Dec',
    standardCode: '7.NS.2d',
    description: 'Convert rational numbers to decimals and distinguish terminating vs. repeating decimals.',
    tutorTip: 'Denominators with only 2s and 5s terminate; others like 1/3 or 2/3 repeat!',
    generateProblem: () => {
      const map = [
        { f: '3/4', d: '0.75' },
        { f: '2/5', d: '0.4' },
        { f: '1/8', d: '0.125' },
      ];
      const item = pickRandom(map);
      return {
        id: uid('prob'),
        standardCode: '7.NS.2d',
        prompt: `Convert ${item.f} to a decimal:`,
        expression: `${item.f} = ?`,
        answer: item.d,
        choices: [item.d, '0.333...', '0.5', '0.25'].filter((v, i, a) => a.indexOf(v) === i),
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: Number(item.f[0]), denominator: Number(item.f[2]), shape: 'rectangle' },
        nextStepPrompt: `Divide ${item.f[0]} ÷ ${item.f[2]} (or scale to /100).`,
        hint: `${item.f} = ${item.d}.`,
        strategies: {
          SPLIT: { label: 'Divide a ÷ b', explanation: `${item.f[0]} ÷ ${item.f[2]}.`, transformedExpression: item.d },
          MAKE_10: { label: 'Scale to 10/100', explanation: 'Equivalent decimal fraction.', transformedExpression: item.d },
          FRIENDLY_CHUNKS: { label: 'Decimal', explanation: item.d, transformedExpression: item.d },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-ns-6',
    title: 'Multi-Step Rational Operations',
    shortLabel: 'Rational Ops',
    standardCode: '7.NS.3',
    description: 'Solve real-world problems involving the four operations with signed rational numbers.',
    tutorTip: 'Track elevation/temperature changes step by step on a vertical or horizontal number line!',
    generateProblem: () => {
      const start = -randInt(10, 20);
      const rise = randInt(15, 25);
      const drop = randInt(4, 8);
      const ans = start + rise - drop;
      return {
        id: uid('prob'),
        standardCode: '7.NS.3',
        prompt: `A submarine starts at ${start} m, rises ${rise} m, then dives ${drop} m. Final depth?`,
        expression: `${start} + ${rise} - ${drop} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [start + rise + drop, start - rise, ans + 5], -40),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: start - 5, max: start + rise + 5, start, jumps: [rise, -drop] },
        nextStepPrompt: `${start} + ${rise} = ${start + rise}, then subtract ${drop}.`,
        hint: `${start + rise} - ${drop} = ${ans} m.`,
        strategies: {
          SPLIT: { label: 'Net Change', explanation: `+${rise} - ${drop} = +${rise - drop}.`, transformedExpression: `${start} + ${rise - drop}` },
          MAKE_10: { label: 'Step-by-Step', explanation: `${start + rise} - ${drop} = ${ans}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Final Depth', explanation: `${ans} m`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [signedNumberDetour],
  },
];

const g7EeNodes: CurriculumNode[] = [
  {
    id: 'g7-ee-1',
    title: 'Combine Like Terms (Algebra Tiles)',
    shortLabel: 'Like Terms',
    standardCode: '7.EE.1',
    description: 'Add and subtract linear expressions by grouping x-tiles and unit tiles.',
    tutorTip: 'Only tiles of the SAME shape (x-bars with x-bars, 1s with 1s) can combine!',
    generateProblem: () => {
      const a = randInt(3, 6);
      const b = randInt(2, 5);
      const c = randInt(2, 7);
      const ans = `${a + b}x + ${c}`;
      return {
        id: uid('prob'),
        standardCode: '7.EE.1',
        prompt: `Simplify using Algebra Tiles: ${a}x + ${c} + ${b}x`,
        expression: `${a}x + ${c} + ${b}x = ?`,
        answer: ans,
        choices: [ans, `${a + b + c}x`, `${a * b}x + ${c}`, `${a}x + ${b + c}`],
        inputMode: 'choice',
        visualModel: 'algebra-tiles',
        alternateVisuals: ['algebra-tiles'],
        visualData: { algebraTerms: [{ coeff: a + b, label: 'x' }, { coeff: c, label: '1' }] },
        nextStepPrompt: `Group the ${a}x and ${b}x bars together!`,
        hint: `${a + b}x + ${c}.`,
        strategies: {
          SPLIT: { label: 'Group x-Bars', explanation: `(${a}+${b})x + ${c}.`, transformedExpression: ans },
          MAKE_10: { label: 'Keep Constants', explanation: `+ ${c} stays separate.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Simplify', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [twoStepEqDetour],
  },
  {
    id: 'g7-ee-2',
    title: 'Factor & Expand Linear Expressions',
    shortLabel: 'Factor/Expand',
    standardCode: '7.EE.1',
    description: 'Factor and expand linear expressions with rational coefficients.',
    tutorTip: 'Watch negative signs when distributing: -2(x - 3) = -2x + 6!',
    generateProblem: () => {
      const k = randInt(2, 4);
      const b = randInt(2, 5);
      const ans = `${k}x - ${k * b}`;
      return {
        id: uid('prob'),
        standardCode: '7.EE.1',
        prompt: `Expand ${k}(x - ${b}):`,
        expression: `${k}(x - ${b}) = ?`,
        answer: ans,
        choices: [ans, `${k}x - ${b}`, `${k}x + ${k * b}`, `${k + b}x`],
        inputMode: 'choice',
        visualModel: 'algebra-tiles',
        alternateVisuals: ['algebra-tiles'],
        visualData: { algebraTerms: [{ coeff: k, label: 'x' }, { coeff: -(k * b), label: '1' }] },
        nextStepPrompt: `Multiply ${k} by x AND ${k} by -${b}.`,
        hint: `${k}x - ${k * b}.`,
        strategies: {
          SPLIT: { label: 'Distribute', explanation: `(${k}·x) - (${k}·${b}).`, transformedExpression: ans },
          MAKE_10: { label: 'Track Sign', explanation: 'Minus stays minus.', transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Expanded', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [],
  },
  {
    id: 'g7-ee-3',
    title: 'Rewrite Percents as Expressions',
    shortLabel: '1.05a Form',
    standardCode: '7.EE.2',
    description: 'Understand how rewriting a + 0.05a = 1.05a shows percent increase as multiplication.',
    tutorTip: '1a + 0.15a = 1.15a ("increase by 15%" = "multiply by 1.15")!',
    generateProblem: () => {
      const pct = pickRandom([5, 8, 12, 15]);
      const dec = pct < 10 ? `0.0${pct}` : `0.${pct}`;
      const mult = pct < 10 ? `1.0${pct}` : `1.${pct}`;
      return {
        id: uid('prob'),
        standardCode: '7.EE.2',
        prompt: `A price p increases by ${pct}%: p + ${dec}p. Write this as a SINGLE multiplication expression:`,
        expression: `p + ${dec}p = ?`,
        answer: `${mult}p`,
        choices: [`${mult}p`, `${dec}p`, `1.${pct}0p`, `p + ${pct}`],
        inputMode: 'choice',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram'],
        visualData: { tapeA: { label: 'ORIGINAL (1.00p)', parts: 1, partValue: '1p' }, tapeB: { label: `+${pct}% (${dec}p)`, parts: 1, partValue: `${dec}p` } },
        nextStepPrompt: `Combine 1p + ${dec}p!`,
        hint: `(1 + ${dec})p = ${mult}p.`,
        strategies: {
          SPLIT: { label: 'Factor Out p', explanation: `(1 + ${dec})p.`, transformedExpression: `${mult}p` },
          MAKE_10: { label: 'Single Factor', explanation: `Multiply by ${mult}.`, transformedExpression: `${mult}p` },
          FRIENDLY_CHUNKS: { label: 'Equivalent', explanation: `${mult}p`, transformedExpression: `${mult}p` },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [],
  },
  {
    id: 'g7-ee-4',
    title: '2-Step Equations (px + q = r)',
    shortLabel: 'px + q = r',
    standardCode: '7.EE.4a',
    description: 'Solve two-step equations px + q = r using an Algebra Balance Scale.',
    tutorTip: 'Undo +q first, then divide by p!',
    generateProblem: () => {
      const p = randInt(2, 5);
      const x = randInt(3, 8);
      const q = randInt(2, 9);
      const r = p * x + q;
      return {
        id: uid('prob'),
        standardCode: '7.EE.4a',
        prompt: `Solve on the Balance Scale: ${p}x + ${q} = ${r}`,
        expression: `${p}x + ${q} = ${r} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [r - q, x + 1, x - 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${p}x + ${q}`, leftVal: r, rightLabel: String(r), rightVal: r } },
        nextStepPrompt: `${r} - ${q} = ${p * x}, then ÷ ${p}!`,
        hint: `x = ${p * x} ÷ ${p} = ${x}.`,
        strategies: {
          SPLIT: { label: 'Undo + First', explanation: `Subtract ${q} from both sides.`, transformedExpression: `${p}x = ${p * x}` },
          MAKE_10: { label: `Divide by ${p}`, explanation: `${p * x} ÷ ${p} = ${x}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Solve', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [twoStepEqDetour],
  },
  {
    id: 'g7-ee-5',
    title: '2-Step Equations p(x + q) = r',
    shortLabel: 'p(x + q) = r',
    standardCode: '7.EE.4a',
    description: 'Solve equations of the form p(x + q) = r.',
    tutorTip: 'Divide both sides by p first when r is a multiple of p!',
    generateProblem: () => {
      const p = randInt(2, 4);
      const x = randInt(3, 7);
      const q = randInt(2, 5);
      const r = p * (x + q);
      return {
        id: uid('prob'),
        standardCode: '7.EE.4a',
        prompt: `Solve ${p}(x + ${q}) = ${r}:`,
        expression: `${p}(x + ${q}) = ${r} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [x + q, r / p, x + 2], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${p}(x+${q})`, leftVal: r, rightLabel: String(r), rightVal: r } },
        nextStepPrompt: `Divide ${r} ÷ ${p} = ${x + q}, then subtract ${q}!`,
        hint: `x = ${x + q} - ${q} = ${x}.`,
        strategies: {
          SPLIT: { label: `Divide by ${p}`, explanation: `x + ${q} = ${r / p}.`, transformedExpression: `x = ${r / p} - ${q}` },
          MAKE_10: { label: 'Check', explanation: `${p}(${x}+${q}) = ${r}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Solve', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [twoStepEqDetour],
  },
  {
    id: 'g7-ee-6',
    title: '2-Step Inequalities (px + q > r)',
    shortLabel: '2-Step Ineq',
    standardCode: '7.EE.4b',
    description: 'Write and solve two-step inequalities in real-world contexts.',
    tutorTip: '"At least $100" means ≥ 100!',
    generateProblem: () => {
      const base = 40;
      const perSale = 5;
      const goal = 90;
      const needed = (goal - base) / perSale;
      return {
        id: uid('prob'),
        standardCode: '7.EE.4b',
        prompt: `You earn \$${base}/week plus \$${perSale} per sale. How many sales s do you need to earn AT LEAST \$${goal}?`,
        expression: `${perSale}s + ${base} ≥ ${goal} → s ≥ ?`,
        answer: String(needed),
        choices: buildNumericChoices(needed, [goal / perSale, needed + 5, needed - 2], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: needed + 5, start: needed, jumps: [4] },
        nextStepPrompt: `${goal} - ${base} = ${goal - base}. Divide by ${perSale}!`,
        hint: `s ≥ ${goal - base} ÷ ${perSale} = ${needed} sales.`,
        strategies: {
          SPLIT: { label: 'Subtract Base', explanation: `${goal} - ${base} = ${goal - base}.`, transformedExpression: `${perSale}s ≥ ${goal - base}` },
          MAKE_10: { label: `Divide by ${perSale}`, explanation: `s ≥ ${needed}.`, transformedExpression: String(needed) },
          FRIENDLY_CHUNKS: { label: 'At Least', explanation: `s ≥ ${needed}`, transformedExpression: String(needed) },
        },
        diagnoseMisconception: () => 'divided-before-subtracting',
      };
    },
    detours: [twoStepEqDetour],
  },
];

const g7GSpNodes: CurriculumNode[] = [
  {
    id: 'g7-g-1',
    title: 'Scale Drawings (Lengths & Areas)',
    shortLabel: 'Scale Drawings',
    standardCode: '7.G.1',
    description: 'Compute actual lengths and areas from scale drawings.',
    tutorTip: 'Note: If side lengths scale by k, AREA scales by k²!',
    generateProblem: () => {
      const scale = randInt(3, 6);
      const mapLen = randInt(4, 8);
      const actual = scale * mapLen;
      return {
        id: uid('prob'),
        standardCode: '7.G.1',
        prompt: `On a blueprint, 1 cm = ${scale} meters. A wall is ${mapLen} cm on the drawing. Actual length in meters?`,
        expression: `${mapLen} cm × ${scale} m/cm = ? m`,
        answer: String(actual),
        choices: buildNumericChoices(actual, [mapLen + scale, actual + scale, actual - scale], 2),
        inputMode: 'number',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram'],
        visualData: { tapeA: { label: 'SCALE (1 cm)', parts: 1, partValue: `${scale}m` }, tapeB: { label: `WALL (${mapLen} cm)`, parts: mapLen, partValue: `${scale}m` } },
        nextStepPrompt: `Multiply ${mapLen} × ${scale}.`,
        hint: `${mapLen} × ${scale} = ${actual} meters.`,
        strategies: {
          SPLIT: { label: 'Scale Factor', explanation: `Multiply by ${scale}.`, transformedExpression: String(actual) },
          MAKE_10: { label: 'Unit Rate', explanation: `${scale} m per 1 cm.`, transformedExpression: String(actual) },
          FRIENDLY_CHUNKS: { label: 'Actual Length', explanation: `${actual} m`, transformedExpression: String(actual) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-g-2',
    title: 'Circle Circumference & Area',
    shortLabel: 'Circle C & A',
    standardCode: '7.G.4',
    description: 'Use C = πd and A = πr² to solve circle problems.',
    tutorTip: 'Watch radius (r) vs diameter (d = 2r)! For Area, square the radius first (r²)!',
    generateProblem: () => {
      const r = randInt(2, 5);
      const rSq = r * r;
      return {
        id: uid('prob'),
        standardCode: '7.G.4',
        prompt: `A circular radar has radius r = ${r} m. Using A = πr², what is the exact area in terms of π?`,
        expression: `A = π(${r})² = ?π sq m`,
        answer: `${rSq}π`,
        choices: [`${rSq}π`, `${2 * r}π`, `${r}π`, `${rSq * 2}π`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: 1, shape: 'circle' },
        nextStepPrompt: `Square the radius: ${r} × ${r} (NOT ${r} × 2)!`,
        hint: `A = π(${r}²) = ${rSq}π sq m.`,
        strategies: {
          SPLIT: { label: 'Square Radius', explanation: `${r}² = ${r} × ${r} = ${rSq}.`, transformedExpression: `${rSq}π` },
          MAKE_10: { label: 'C vs A', explanation: `C = ${2 * r}π, A = ${rSq}π.`, transformedExpression: `${rSq}π` },
          FRIENDLY_CHUNKS: { label: 'A = πr²', explanation: `${rSq}π`, transformedExpression: `${rSq}π` },
        },
        diagnoseMisconception: () => 'confused-2r-with-r-squared',
      };
    },
    detours: [],
  },
  {
    id: 'g7-g-3',
    title: 'Supplementary, Vertical & Adjacent Angles',
    shortLabel: 'Angle Rules',
    standardCode: '7.G.5',
    description: 'Use supplementary (180°), complementary (90°), and vertical (equal) angle facts.',
    tutorTip: 'Vertical angles across an X-intersection are ALWAYS equal!',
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
        nextStepPrompt: `${total} - ${a} = ?`,
        hint: `${total} - ${a} = ${b}°.`,
        strategies: {
          SPLIT: { label: `${total}° Total`, explanation: `${total} - ${a}.`, transformedExpression: `${b}°` },
          MAKE_10: { label: 'Bridge 10', explanation: `${a} → ${Math.ceil(a / 10) * 10} → ${total}.`, transformedExpression: `${b}°` },
          FRIENDLY_CHUNKS: { label: 'Missing Angle', explanation: `${b}°`, transformedExpression: `${b}°` },
        },
        diagnoseMisconception: () => 'confused-supp-and-comp',
      };
    },
    detours: [],
  },
  {
    id: 'g7-g-4',
    title: 'Surface Area & Volume of Prisms',
    shortLabel: 'Prism V & SA',
    standardCode: '7.G.6',
    description: 'Solve real-world problems involving volume and surface area of right prisms.',
    tutorTip: 'Volume of any right prism = (Base Area) × Height!',
    generateProblem: () => {
      const baseArea = randInt(12, 24);
      const h = randInt(3, 6);
      const vol = baseArea * h;
      return {
        id: uid('prob'),
        standardCode: '7.G.6',
        prompt: `A triangular prism has Base Area = ${baseArea} sq cm and Height = ${h} cm. Find Volume (V = B × h):`,
        expression: `V = ${baseArea} × ${h} = ? cu cm`,
        answer: String(vol),
        choices: buildNumericChoices(vol, [baseArea + h, vol + baseArea, vol - h], 10),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: h, cols: Math.min(baseArea, 12) },
        nextStepPrompt: `Split ${baseArea} into tens + ones and multiply by ${h}!`,
        hint: `${baseArea} × ${h} = ${vol} cu cm.`,
        strategies: {
          SPLIT: { label: 'Split Base', explanation: `(${Math.floor(baseArea / 10) * 10} + ${baseArea % 10}) × ${h}.`, transformedExpression: String(vol) },
          MAKE_10: { label: 'V = B × h', explanation: `${baseArea} × ${h} = ${vol}.`, transformedExpression: String(vol) },
          FRIENDLY_CHUNKS: { label: 'Volume', explanation: `${vol} cu cm`, transformedExpression: String(vol) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-sp-1',
    title: 'Random Sampling & Predictions',
    shortLabel: 'Sampling',
    standardCode: '7.SP.1 / 7.SP.2',
    description: 'Use data from a representative random sample to draw inferences about a population.',
    tutorTip: 'Scale the sample proportion up to the full population size!',
    generateProblem: () => {
      const sampleHit = randInt(4, 7);
      const sampleSize = 20;
      const pop = 200;
      const pred = sampleHit * (pop / sampleSize);
      return {
        id: uid('prob'),
        standardCode: '7.SP.2',
        prompt: `In a random sample of ${sampleSize} students, ${sampleHit} prefer dark mode. Out of ${pop} students, how many likely prefer dark mode?`,
        expression: `${sampleHit}/${sampleSize} = ?/${pop}`,
        answer: String(pred),
        choices: buildNumericChoices(pred, [sampleHit, sampleHit * 2, pred + 20], 5),
        inputMode: 'number',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram'],
        visualData: { tapeA: { label: `SAMPLE (${sampleSize})`, parts: 1, partValue: String(sampleHit) }, tapeB: { label: `POP (${pop})`, parts: 10, partValue: String(sampleHit) } },
        nextStepPrompt: `${pop} is 10 × ${sampleSize}, so multiply ${sampleHit} × 10!`,
        hint: `${sampleHit} × 10 = ${pred} students.`,
        strategies: {
          SPLIT: { label: 'Scale ×10', explanation: `${pop} ÷ ${sampleSize} = 10.`, transformedExpression: `${sampleHit} × 10` },
          MAKE_10: { label: 'Proportion', explanation: `${sampleHit}/${sampleSize} = ${pred}/${pop}.`, transformedExpression: String(pred) },
          FRIENDLY_CHUNKS: { label: 'Estimate', explanation: String(pred), transformedExpression: String(pred) },
        },
        diagnoseMisconception: () => 'signed-addition-error',
      };
    },
    detours: [],
  },
  {
    id: 'g7-sp-2',
    title: 'Compound Probability Models',
    shortLabel: 'Compound P()',
    standardCode: '7.SP.8',
    description: 'Find probabilities of compound events using sample spaces (lists, tables, trees).',
    tutorTip: 'Multiply the independent probabilities OR count outcomes in the sample space!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '7.SP.8b',
        prompt: 'You flip a fair coin (H, T) AND roll a 6-sided die (1–6). How many total outcomes are in the sample space?',
        expression: `2 × 6 = ? outcomes`,
        answer: '12',
        choices: ['12', '8', '6', '36'],
        inputMode: 'choice',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: 2, cols: 6 },
        nextStepPrompt: '2 coin outcomes × 6 die outcomes!',
        hint: '2 × 6 = 12 total outcomes (H1..H6, T1..T6).',
        strategies: {
          SPLIT: { label: '2 Rows of 6', explanation: 'Heads row (6) + Tails row (6).', transformedExpression: '6 + 6 = 12' },
          MAKE_10: { label: 'Counting Principle', explanation: '2 × 6 = 12.', transformedExpression: '12' },
          FRIENDLY_CHUNKS: { label: 'Sample Space', explanation: '12', transformedExpression: '12' },
        },
        diagnoseMisconception: () => 'added-outcomes-instead-of-multiplying',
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
      id: '7.RP',
      code: '7.RP',
      name: 'Proportional Relationships & Percents',
      description: 'Complex-fraction unit rates, y = kx, discounts, tax/tip, simple interest, and percent error.',
      nodes: g7RpNodes,
    },
    {
      id: '7.NS',
      code: '7.NS',
      name: 'Rational Number Operations',
      description: 'Zero-pair chips, signed +/−/×/÷, terminating/repeating decimals, and multi-step rational ops.',
      nodes: g7NsNodes,
    },
    {
      id: '7.EE',
      code: '7.EE',
      name: 'Linear Expressions, Equations & Inequalities',
      description: 'Algebra tiles, factoring/expanding, 1.05a percents, 2-step balance equations, and inequalities.',
      nodes: g7EeNodes,
    },
    {
      id: '7.G_SP',
      code: '7.G / 7.SP',
      name: 'Geometry, Sampling & Probability',
      description: 'Scale drawings, circles (C=πd, A=πr²), angle rules, prisms, random sampling, and compound events.',
      nodes: g7GSpNodes,
    },
  ],
};
