import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const ratioDetour: DetourNode = {
  id: 'g6-detour-ratio',
  misconceptionId: 'additive-ratio-error',
  title: 'Detour: Scale Tape Diagrams by Multiplying',
  misconceptionLabel: 'Added a constant instead of multiplying both parts of the ratio',
  description: 'Each box in a tape diagram holds the same value—multiply both quantities by the same factor.',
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
      visualModel: 'tape-diagram',
      alternateVisuals: ['tape-diagram', 'balance-scale'],
      visualData: { tapeA: { label: 'FIRST', parts: a, partValue: String(k) }, tapeB: { label: 'SECOND', parts: b, partValue: String(k) } },
      nextStepPrompt: `Each box equals ${k}, so ${b} boxes = ${b} × ${k}.`,
      hint: `${a} × ${k} = ${a * k}, so ${b} × ${k} = ${ans}.`,
      strategies: {
        SPLIT: { label: 'Tape Value', explanation: `Each box = ${k}.`, transformedExpression: `${b} × ${k}` },
        MAKE_10: { label: 'Proportional', explanation: 'Multiply both sides equally.', transformedExpression: String(ans) },
        FRIENDLY_CHUNKS: { label: 'Equivalent Ratio', explanation: `${a * k}:${ans}`, transformedExpression: String(ans) },
      },
    };
  },
};

const negativeDetour: DetourNode = {
  id: 'g6-detour-neg',
  misconceptionId: 'negative-magnitude-flip',
  title: 'Detour: Order vs. Absolute Value',
  misconceptionLabel: 'Confused larger absolute value with a greater number on the negative side',
  description: 'On the negative side, numbers closer to 0 are GREATER (warmer), even though their |absolute value| is smaller.',
  standardCode: '6.NS.7',
  generateProblem: () => {
    const a = -randInt(2, 5);
    const b = -randInt(8, 14);
    return {
      id: uid('prob'),
      standardCode: '6.NS.7d',
      prompt: `Which balance represents a LARGER debt (greater |absolute value|), and which is WARMER (${a}° vs ${b}°)? Compare ${a} and ${b}:`,
      expression: `${a}  [ ? ]  ${b}`,
      answer: '>',
      choices: ['>', '<', '='],
      inputMode: 'comparison',
      visualModel: 'number-line',
      alternateVisuals: ['number-line'],
      visualData: { min: b - 2, max: 0, start: b, jumps: [a - b] },
      nextStepPrompt: `${a} is further RIGHT (closer to 0) than ${b}.`,
      hint: `${a} > ${b} (even though |${b}| > |${a}|).`,
      strategies: {
        SPLIT: { label: 'Right = Greater', explanation: `${a} is right of ${b}.`, transformedExpression: `${a} > ${b}` },
        MAKE_10: { label: 'Zero Anchor', explanation: `${a} is closer to 0.`, transformedExpression: '>' },
        FRIENDLY_CHUNKS: { label: 'Order', explanation: '>', transformedExpression: '>' },
      },
    };
  },
};

const g6RpNodes: CurriculumNode[] = [
  {
    id: 'g6-rp-1',
    title: 'Ratios & Tape Diagrams',
    shortLabel: 'Tape Diagrams',
    standardCode: '6.RP.1 / 6.RP.3',
    description: 'Use ratio language and tape diagrams to model part-to-part and part-to-whole relationships.',
    tutorTip: 'Find the value of ONE equal box in the tape diagram first!',
    generateProblem: () => {
      const a = randInt(2, 3);
      const b = randInt(3, 5);
      const boxVal = randInt(4, 7);
      const total = (a + b) * boxVal;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3',
        prompt: `The ratio of cyan to amber bots is ${a}:${b}. There are ${total} bots total. How many AMBER bots?`,
        expression: `${a}:${b} (Total ${total}) → Amber = ?`,
        answer: String(b * boxVal),
        choices: buildNumericChoices(b * boxVal, [a * boxVal, boxVal, total], 2),
        inputMode: 'number',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram'],
        visualData: { tapeA: { label: 'CYAN', parts: a, partValue: '?' }, tapeB: { label: 'AMBER', parts: b, partValue: '?' } },
        nextStepPrompt: `${a + b} total boxes = ${total}, so 1 box = ${boxVal}. Amber has ${b} boxes!`,
        hint: `1 box = ${total} ÷ ${a + b} = ${boxVal}, so Amber = ${b} × ${boxVal} = ${b * boxVal}.`,
        strategies: {
          SPLIT: { label: 'Find 1 Box', explanation: `${total} ÷ ${a + b} = ${boxVal}.`, transformedExpression: `${b} × ${boxVal}` },
          MAKE_10: { label: 'Total Parts', explanation: `${a} + ${b} = ${a + b} equal parts.`, transformedExpression: String(b * boxVal) },
          FRIENDLY_CHUNKS: { label: 'Multiply', explanation: String(b * boxVal), transformedExpression: String(b * boxVal) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-2',
    title: 'Unit Rates ($ per Item / mph)',
    shortLabel: 'Unit Rates',
    standardCode: '6.RP.2 / 6.RP.3b',
    description: 'Compute unit rates a/b associated with a ratio and solve constant-speed problems.',
    tutorTip: 'Divide total cost or distance by the number of units to find the rate for 1.',
    generateProblem: () => {
      const qty = randInt(4, 9);
      const rate = randInt(4, 9);
      const total = qty * rate;
      return {
        id: uid('prob'),
        standardCode: '6.RP.2',
        prompt: `You paid \$${total} for ${qty} game passes. What is the unit rate (\$ per 1 pass)?`,
        expression: `\$${total} ÷ ${qty} = \$?`,
        answer: String(rate),
        choices: buildNumericChoices(rate, [total - qty, rate + 2, qty], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: total, partA: qty, partB: rate },
        nextStepPrompt: `Divide ${total} by ${qty}.`,
        hint: `${total} ÷ ${qty} = \$${rate}.`,
        strategies: {
          SPLIT: { label: 'Per 1 Unit', explanation: `${total} ÷ ${qty}.`, transformedExpression: String(rate) },
          MAKE_10: { label: 'Check ×', explanation: `${qty} × ${rate} = ${total}.`, transformedExpression: String(rate) },
          FRIENDLY_CHUNKS: { label: 'Unit Rate', explanation: String(rate), transformedExpression: String(rate) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-3',
    title: 'Double Number Lines & Ratio Tables',
    shortLabel: 'Double Line',
    standardCode: '6.RP.3a',
    description: 'Use double number lines and ratio tables to find missing equivalent values.',
    tutorTip: 'Jump forward by the same unit rate on both lines!',
    generateProblem: () => {
      const hrs = randInt(2, 4);
      const dist = hrs * 15;
      const targetHrs = hrs * 3;
      const ans = dist * 3;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3b',
        prompt: `A bike travels ${dist} miles in ${hrs} hours. At that rate, how far in ${targetHrs} hours?`,
        expression: `${dist} mi / ${hrs} hr = ? mi / ${targetHrs} hr`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [dist + (targetHrs - hrs), ans + 15, ans - 15], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'tape-diagram'],
        visualData: { min: 0, max: ans + 10, start: 0, jumps: [dist, dist, dist] },
        nextStepPrompt: `${hrs} × 3 = ${targetHrs}, so multiply ${dist} × 3!`,
        hint: `${dist} × 3 = ${ans} miles.`,
        strategies: {
          SPLIT: { label: 'Scale ×3', explanation: `3 chunks of ${dist}.`, transformedExpression: `${dist} × 3` },
          MAKE_10: { label: 'Unit Rate', explanation: `15 mph × ${targetHrs} hr.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Jump Along Line', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-4',
    title: 'Benchmark Percents (10%, 5%, 1%)',
    shortLabel: '10%/5%/1% %',
    standardCode: '6.RP.3c',
    description: 'Decompose percents into friendly 10%, 5%, and 1% chunks (e.g., 15% = 10% + 5%).',
    tutorTip: '10% = ÷10; 5% = half of 10%; 1% = ÷100!',
    generateProblem: () => {
      const base = pickRandom([60, 80, 120, 200]);
      const tenPct = base / 10;
      const fivePct = tenPct / 2;
      const ans = tenPct + fivePct;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3c',
        prompt: `Use Benchmark Decomposition (15% = 10% + 5%) to find 15% of ${base}:`,
        expression: `15% of ${base} = (10% + 5%) of ${base}`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [tenPct, fivePct, base - 15], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: ans, partA: tenPct, partB: fivePct },
        nextStepPrompt: `10% of ${base} = ${tenPct}. Half of ${tenPct} = ${fivePct}. Add them!`,
        hint: `${tenPct} + ${fivePct} = ${ans}.`,
        strategies: {
          SPLIT: { label: '10% + 5%', explanation: `${tenPct} + ${fivePct}.`, transformedExpression: `${tenPct} + ${fivePct}` },
          MAKE_10: { label: '10% Anchor', explanation: `${base} ÷ 10 = ${tenPct}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Half of 10%', explanation: `5% = ${fivePct}.`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-5',
    title: 'Find the Whole Given Part & %',
    shortLabel: 'Find Whole %',
    standardCode: '6.RP.3c',
    description: 'Solve percent problems finding the 100% whole given a part and a benchmark percent (25%, 50%).',
    tutorTip: '25% is 1/4 of the whole—so multiply the part by 4 to get 100%!',
    generateProblem: () => {
      const part = randInt(6, 18);
      const whole = part * 4;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3c',
        prompt: `25% of a battery's charge is ${part} minutes. How many minutes is a FULL 100% charge?`,
        expression: `25% = ${part} → 100% = ?`,
        answer: String(whole),
        choices: buildNumericChoices(whole, [part * 2, part + 75, whole + 10], 10),
        inputMode: 'number',
        visualModel: 'tape-diagram',
        alternateVisuals: ['tape-diagram', 'fraction-bar'],
        visualData: { tapeA: { label: '25% (1/4)', parts: 1, partValue: String(part) }, tapeB: { label: '100% (4/4)', parts: 4, partValue: String(part) } },
        nextStepPrompt: `4 quarters of 25% make 100% → multiply ${part} × 4.`,
        hint: `${part} × 4 = ${whole} minutes.`,
        strategies: {
          SPLIT: { label: '25% = 1/4', explanation: '4 chunks of 25% = 100%.', transformedExpression: `${part} × 4` },
          MAKE_10: { label: '50% Double', explanation: `50% = ${part * 2}, 100% = ${whole}.`, transformedExpression: String(whole) },
          FRIENDLY_CHUNKS: { label: 'Scale ×4', explanation: String(whole), transformedExpression: String(whole) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
  {
    id: 'g6-rp-6',
    title: 'Convert Measurement Units via Ratios',
    shortLabel: 'Ratio Units',
    standardCode: '6.RP.3d',
    description: 'Use ratio reasoning to convert measurement units.',
    tutorTip: 'Set up a unit ratio: 3 ft = 1 yd, 16 oz = 1 lb!',
    generateProblem: () => {
      const lbs = randInt(3, 7);
      const oz = lbs * 16;
      return {
        id: uid('prob'),
        standardCode: '6.RP.3d',
        prompt: `1 pound (lb) = 16 ounces (oz). Convert ${lbs} lbs into ounces:`,
        expression: `${lbs} lbs = ? oz`,
        answer: String(oz),
        choices: buildNumericChoices(oz, [lbs + 16, oz - 16, oz + 10], 10),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: lbs, cols: 16 },
        nextStepPrompt: `Multiply ${lbs} × 16 = (${lbs} × 10) + (${lbs} × 6).`,
        hint: `${lbs * 10} + ${lbs * 6} = ${oz} oz.`,
        strategies: {
          SPLIT: { label: 'Split 16 → 10+6', explanation: `(${lbs}×10) + (${lbs}×6).`, transformedExpression: `${lbs * 10} + ${lbs * 6}` },
          MAKE_10: { label: '10s First', explanation: `${lbs} × 10 = ${lbs * 10}.`, transformedExpression: String(oz) },
          FRIENDLY_CHUNKS: { label: 'Partial Products', explanation: String(oz), transformedExpression: String(oz) },
        },
        diagnoseMisconception: () => 'additive-ratio-error',
      };
    },
    detours: [ratioDetour],
  },
];

const g6NsNodes: CurriculumNode[] = [
  {
    id: 'g6-ns-1',
    title: 'Divide Fractions Visually',
    shortLabel: 'Frac ÷ Frac',
    standardCode: '6.NS.1',
    description: 'Compute quotients of fractions using visual fraction models and multiplicative inverses.',
    tutorTip: '(2/3) ÷ (1/6) asks: "How many 1/6ths fit inside 2/3 (= 4/6)?" → 4!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '6.NS.1',
        prompt: 'How many 1/6-cup scoops fit inside 2/3 of a cup? (Hint: 2/3 = 4/6!)',
        expression: `(2/3) ÷ (1/6) = ?`,
        answer: '4',
        choices: ['4', '2/18', '1/9', '6'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 4, denominator: 6, shape: 'rectangle' },
        nextStepPrompt: 'Rename 2/3 as 4/6, then divide 4 sixths by 1 sixth!',
        hint: '4/6 ÷ 1/6 = 4 scoops.',
        strategies: {
          SPLIT: { label: 'Common Denom', explanation: '2/3 = 4/6 → 4 ÷ 1 = 4.', transformedExpression: '4' },
          MAKE_10: { label: 'Invert & Multiply', explanation: '(2/3) × (6/1) = 12/3 = 4.', transformedExpression: '4' },
          FRIENDLY_CHUNKS: { label: 'Count Pieces', explanation: '4', transformedExpression: '4' },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [negativeDetour],
  },
  {
    id: 'g6-ns-2',
    title: 'Multi-Digit Decimal Fluency',
    shortLabel: 'Decimal Ops',
    standardCode: '6.NS.3',
    description: 'Fluently add, subtract, multiply, and divide multi-digit decimals.',
    tutorTip: 'Estimate with whole numbers first to place the decimal point accurately!',
    generateProblem: () => {
      const a = 2.5;
      const b = randInt(3, 7);
      const ans = Number((a * b).toFixed(1));
      return {
        id: uid('prob'),
        standardCode: '6.NS.3',
        prompt: `Multiply ${a} × ${b} by splitting 2.5 into (2 + 0.5):`,
        expression: `2.5 × ${b} = ?`,
        answer: String(ans),
        choices: [String(ans), String(ans * 10), String(2 * b + 0.5), String(ans + 1)],
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: ans, partA: 2 * b, partB: 0.5 * b },
        nextStepPrompt: `2 × ${b} = ${2 * b}, plus half of ${b} (${0.5 * b})!`,
        hint: `${2 * b} + ${0.5 * b} = ${ans}.`,
        strategies: {
          SPLIT: { label: '2 + 0.5 Split', explanation: `(2×${b}) + (0.5×${b}).`, transformedExpression: `${2 * b} + ${0.5 * b}` },
          MAKE_10: { label: 'Quarter of 10', explanation: '2.5 × 4 = 10!', transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Combine', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ns-3',
    title: 'GCF & Distributive Factoring',
    shortLabel: 'GCF & Dist',
    standardCode: '6.NS.4',
    description: 'Find GCF of two numbers ≤100 and rewrite a + b as GCF(p + q).',
    tutorTip: 'Pull out the largest common factor so the numbers inside ( ) share no common factor > 1.',
    generateProblem: () => {
      const gcf = pickRandom([4, 6, 8]);
      const p = 3;
      const q = 5;
      const t1 = gcf * p;
      const t2 = gcf * q;
      return {
        id: uid('prob'),
        standardCode: '6.NS.4',
        prompt: `Factor out the Greatest Common Factor (${gcf}) from ${t1} + ${t2}:`,
        expression: `${t1} + ${t2} = ${gcf}(? + ${q})`,
        answer: String(p),
        choices: buildNumericChoices(p, [t1, gcf, p + 1], 1),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: gcf, cols: p + q },
        nextStepPrompt: `${t1} ÷ ${gcf} = ?`,
        hint: `${gcf}(${p} + ${q}) = ${t1} + ${t2}.`,
        strategies: {
          SPLIT: { label: `Divide by ${gcf}`, explanation: `${t1} ÷ ${gcf} = ${p}.`, transformedExpression: `${gcf}(${p} + ${q})` },
          MAKE_10: { label: 'Distribute Back', explanation: `${gcf}×${p} = ${t1}.`, transformedExpression: String(p) },
          FRIENDLY_CHUNKS: { label: 'GCF Factor', explanation: String(p), transformedExpression: String(p) },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ns-4',
    title: 'Least Common Multiple (LCM)',
    shortLabel: 'LCM (≤12)',
    standardCode: '6.NS.4',
    description: 'Find the least common multiple of two whole numbers ≤12.',
    tutorTip: 'Skip-count by the LARGER number until you hit a multiple of the smaller number!',
    generateProblem: () => {
      const pairs = [
        { a: 4, b: 6, lcm: 12 },
        { a: 6, b: 8, lcm: 24 },
        { a: 4, b: 10, lcm: 20 },
        { a: 6, b: 9, lcm: 18 },
      ];
      const item = pickRandom(pairs);
      return {
        id: uid('prob'),
        standardCode: '6.NS.4',
        prompt: `Find the Least Common Multiple (LCM) of ${item.a} and ${item.b}:`,
        expression: `LCM(${item.a}, ${item.b}) = ?`,
        answer: String(item.lcm),
        choices: buildNumericChoices(item.lcm, [item.a * item.b, item.a + item.b, 2], 2),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: item.lcm + 2, start: 0, jumps: Array(item.lcm / item.b).fill(item.b) },
        nextStepPrompt: `List multiples of ${item.b}: ${item.b}, ${item.b * 2}... first one divisible by ${item.a}!`,
        hint: `LCM(${item.a}, ${item.b}) = ${item.lcm}.`,
        strategies: {
          SPLIT: { label: `Skip by ${item.b}`, explanation: 'Find first shared landing spot.', transformedExpression: String(item.lcm) },
          MAKE_10: { label: 'Check Smaller', explanation: `${item.lcm} ÷ ${item.a} = ${item.lcm / item.a}.`, transformedExpression: String(item.lcm) },
          FRIENDLY_CHUNKS: { label: 'LCM', explanation: String(item.lcm), transformedExpression: String(item.lcm) },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ns-5',
    title: 'Negative Numbers & Absolute Value',
    shortLabel: 'Negatives & |x|',
    standardCode: '6.NS.5 / 6.NS.7',
    description: 'Order negative rational numbers and interpret |x| as distance from 0.',
    tutorTip: '-3 > -7 because -3 is warmer/further right, while |-7| = 7 > |-3| = 3!',
    generateProblem: () => {
      const a = -randInt(2, 5);
      const b = -randInt(7, 12);
      return {
        id: uid('prob'),
        standardCode: '6.NS.7a',
        prompt: `Compare ${a}°C and ${b}°C on the number line:`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: '>',
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: b - 2, max: 0, start: b, jumps: [a - b] },
        nextStepPrompt: 'Which temperature is warmer (further right toward 0)?',
        hint: `${a} > ${b}.`,
        strategies: {
          SPLIT: { label: 'Number Line', explanation: `${a} is right of ${b}.`, transformedExpression: '>' },
          MAKE_10: { label: 'Zero Anchor', explanation: `${a} is closer to 0.`, transformedExpression: '>' },
          FRIENDLY_CHUNKS: { label: 'Compare', explanation: '>', transformedExpression: '>' },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [negativeDetour],
  },
  {
    id: 'g6-ns-6',
    title: 'All 4 Quadrants & Reflections',
    shortLabel: '4 Quadrants',
    standardCode: '6.NS.6 / 6.NS.8',
    description: 'Plot ordered pairs in all 4 quadrants and reflect points across axes.',
    tutorTip: 'Reflecting across the y-axis flips the sign of x; across the x-axis flips the sign of y!',
    generateProblem: () => {
      const x = randInt(2, 6);
      const y = randInt(2, 6);
      return {
        id: uid('prob'),
        standardCode: '6.NS.6b',
        prompt: `Reflect (${x}, ${y}) across the Y-AXIS! Which coordinate changes sign?`,
        expression: `Reflect (${x}, ${y}) across y-axis → ?`,
        answer: `(-${x}, ${y})`,
        choices: [`(-${x}, ${y})`, `(${x}, -${y})`, `(-${x}, -${y})`, `(${y}, ${x})`],
        inputMode: 'choice',
        visualModel: 'coordinate-plane',
        alternateVisuals: ['coordinate-plane'],
        visualData: { points: [{ x, y, label: `(${x},${y})` }, { x: -x, y, label: `(-${x},${y})` }] },
        nextStepPrompt: 'Crossing the vertical y-axis flips horizontal x from + to − (y stays the same).',
        hint: `Across y-axis: (${x}, ${y}) → (-${x}, ${y}).`,
        strategies: {
          SPLIT: { label: 'Flip X Sign', explanation: 'Left of y-axis means negative x.', transformedExpression: `(-${x}, ${y})` },
          MAKE_10: { label: 'Keep Y Same', explanation: `Height stays +${y}.`, transformedExpression: `(-${x}, ${y})` },
          FRIENDLY_CHUNKS: { label: 'Reflection', explanation: `(-${x}, ${y})`, transformedExpression: `(-${x}, ${y})` },
        },
        diagnoseMisconception: () => 'negative-magnitude-flip',
      };
    },
    detours: [negativeDetour],
  },
];

const g6EeNodes: CurriculumNode[] = [
  {
    id: 'g6-ee-1',
    title: 'Whole-Number Exponents',
    shortLabel: 'Exponents',
    standardCode: '6.EE.1',
    description: 'Write and evaluate numerical expressions with whole-number exponents.',
    tutorTip: 'Base^Exponent = repeated multiplication of the base!',
    generateProblem: () => {
      const base = pickRandom([2, 3, 4, 5]);
      const exp = base === 2 ? randInt(3, 4) : randInt(2, 3);
      const ans = Math.pow(base, exp);
      return {
        id: uid('prob'),
        standardCode: '6.EE.1',
        prompt: `Evaluate ${base}^${exp} (NOT ${base} × ${exp}!):`,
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
          SPLIT: { label: 'Expand', explanation: Array(exp).fill(base).join(' × '), transformedExpression: String(ans) },
          MAKE_10: { label: 'Step ×', explanation: `${base} × ${base} = ${base * base}...`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Power', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'multiplied-base-by-exponent',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-2',
    title: 'Parts of an Expression & Evaluate',
    shortLabel: 'Eval & Terms',
    standardCode: '6.EE.2',
    description: 'Identify coefficients, terms, and evaluate expressions at given variable values.',
    tutorTip: 'Substitute the number in parentheses, then multiply before adding.',
    generateProblem: () => {
      const x = randInt(3, 7);
      const k = randInt(2, 5);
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
        visualModel: 'algebra-tiles',
        alternateVisuals: ['algebra-tiles'],
        visualData: { algebraTerms: [{ coeff: k, label: `(${x})` }, { coeff: c, label: '1' }] },
        nextStepPrompt: `${k} × ${x} = ${k * x}, then + ${c}.`,
        hint: `${k * x} + ${c} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Substitute', explanation: `${k}(${x}) + ${c}.`, transformedExpression: `${k * x} + ${c}` },
          MAKE_10: { label: 'Order of Ops', explanation: 'Multiply before add.', transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Result', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'multiplied-base-by-exponent',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-3',
    title: 'Distributive Property Expressions',
    shortLabel: 'Distribute',
    standardCode: '6.EE.3 / 6.EE.4',
    description: 'Apply the distributive property to produce equivalent expressions.',
    tutorTip: 'Multiply the outside factor by EVERY term inside the parentheses.',
    generateProblem: () => {
      const k = randInt(2, 5);
      const a = randInt(2, 6);
      const ans = `${k * a} + ${k}x`;
      return {
        id: uid('prob'),
        standardCode: '6.EE.3',
        prompt: `Expand ${k}(${a} + x):`,
        expression: `${k}(${a} + x) = ?`,
        answer: ans,
        choices: [ans, `${k * a} + x`, `${k + a} + ${k}x`, `${k * a}x`],
        inputMode: 'choice',
        visualModel: 'algebra-tiles',
        alternateVisuals: ['algebra-tiles', 'array-grid'],
        visualData: { algebraTerms: [{ coeff: k, label: 'x' }, { coeff: k * a, label: '1' }] },
        nextStepPrompt: `${k} × ${a} AND ${k} × x!`,
        hint: `${k * a} + ${k}x.`,
        strategies: {
          SPLIT: { label: 'Distribute Both', explanation: `(${k}×${a}) + (${k}×x).`, transformedExpression: ans },
          MAKE_10: { label: 'Area Model', explanation: `Width ${k}, parts ${a} & x.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Expand', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'forgot-to-distribute-second-term',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-4',
    title: '1-Step Equations (x + p = q)',
    shortLabel: 'x + p = q',
    standardCode: '6.EE.7',
    description: 'Solve x + p = q using inverse subtraction on a balance scale.',
    tutorTip: 'Subtract p from both sides to keep the scale level!',
    generateProblem: () => {
      const x = randInt(5, 16);
      const p = randInt(4, 12);
      const q = x + p;
      return {
        id: uid('prob'),
        standardCode: '6.EE.7',
        prompt: `Balance the scale! Solve x + ${p} = ${q}:`,
        expression: `x + ${p} = ${q} → x = ?`,
        answer: String(x),
        choices: buildNumericChoices(x, [q + p, x + 1, x - 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `x + ${p}`, leftVal: q, rightLabel: String(q), rightVal: q } },
        nextStepPrompt: `${q} - ${p} = ?`,
        hint: `x = ${q} - ${p} = ${x}.`,
        strategies: {
          SPLIT: { label: 'Inverse −', explanation: `Subtract ${p} from both sides.`, transformedExpression: `${q} - ${p}` },
          MAKE_10: { label: 'Check', explanation: `${x} + ${p} = ${q}.`, transformedExpression: String(x) },
          FRIENDLY_CHUNKS: { label: 'Solve', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'added-instead-of-subtracted',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-5',
    title: '1-Step Equations (px = q)',
    shortLabel: 'px = q',
    standardCode: '6.EE.7',
    description: 'Solve px = q by dividing both sides by p.',
    tutorTip: 'Divide both sides by the coefficient p!',
    generateProblem: () => {
      const p = randInt(3, 9);
      const x = randInt(4, 12);
      const q = p * x;
      return {
        id: uid('prob'),
        standardCode: '6.EE.7',
        prompt: `Solve ${p}x = ${q}:`,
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
          FRIENDLY_CHUNKS: { label: 'Solve', explanation: String(x), transformedExpression: String(x) },
        },
        diagnoseMisconception: () => 'subtracted-coefficient-instead-of-dividing',
      };
    },
    detours: [],
  },
  {
    id: 'g6-ee-6',
    title: 'Inequalities (x > c, x < c)',
    shortLabel: 'Inequalities',
    standardCode: '6.EE.8',
    description: 'Write and interpret inequalities representing constraints with infinitely many solutions.',
    tutorTip: '"At least 10" means ≥ 10; "more than 10" means > 10!',
    generateProblem: () => {
      const c = randInt(12, 24);
      return {
        id: uid('prob'),
        standardCode: '6.EE.8',
        prompt: `You must score MORE than ${c} points to unlock the bonus level. Which inequality fits?`,
        expression: `Score x > ${c}?`,
        answer: `x > ${c}`,
        choices: [`x > ${c}`, `x < ${c}`, `x = ${c}`, `x ≤ ${c}`],
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: c - 4, max: c + 6, start: c, jumps: [4] },
        nextStepPrompt: '"More than" means strictly greater (>).',
        hint: `x > ${c} has infinitely many solutions above ${c}.`,
        strategies: {
          SPLIT: { label: 'Key Phrase', explanation: '"More than" → >.', transformedExpression: `x > ${c}` },
          MAKE_10: { label: 'Test a Value', explanation: `${c + 1} > ${c} is true.`, transformedExpression: `x > ${c}` },
          FRIENDLY_CHUNKS: { label: 'Inequality', explanation: `x > ${c}`, transformedExpression: `x > ${c}` },
        },
        diagnoseMisconception: () => 'symbol-direction-flip',
      };
    },
    detours: [],
  },
];

const g6GSpNodes: CurriculumNode[] = [
  {
    id: 'g6-g-1',
    title: 'Area of Triangles & Parallelograms',
    shortLabel: 'Triangle Area',
    standardCode: '6.G.1',
    description: 'Find area of triangles by decomposing or halving a b × h rectangle.',
    tutorTip: 'Triangle Area = 1/2 × base × height!',
    generateProblem: () => {
      const b = randInt(4, 10);
      const h = randInt(2, 5) * 2;
      const area = (b * h) / 2;
      return {
        id: uid('prob'),
        standardCode: '6.G.1',
        prompt: `Triangle base = ${b}, height = ${h}. Find Area = 1/2 × ${b} × ${h}:`,
        expression: `Area = 1/2 × ${b} × ${h} = ?`,
        answer: String(area),
        choices: buildNumericChoices(area, [b * h, b + h, area + 2], 2),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: h, cols: b },
        nextStepPrompt: `Half of (${b} × ${h} = ${b * h}).`,
        hint: `${b * h} ÷ 2 = ${area}.`,
        strategies: {
          SPLIT: { label: 'Half Rectangle', explanation: `1/2 of ${b * h}.`, transformedExpression: String(area) },
          MAKE_10: { label: 'Halve Even First', explanation: `${b} × ${h / 2} = ${area}.`, transformedExpression: String(area) },
          FRIENDLY_CHUNKS: { label: '1/2 bh', explanation: String(area), transformedExpression: String(area) },
        },
        diagnoseMisconception: () => 'forgot-to-halve-triangle-area',
      };
    },
    detours: [],
  },
  {
    id: 'g6-g-2',
    title: 'Fractional Edge-Length Volume',
    shortLabel: 'Frac Volume',
    standardCode: '6.G.2',
    description: 'Find the volume of a right rectangular prism with fractional edge lengths.',
    tutorTip: 'V = l × w × h works for fractions too—multiply tops and bottoms!',
    generateProblem: () => {
      const l = randInt(2, 5);
      const w = 2;
      const h = '1/2';
      const vol = l * w * 0.5;
      return {
        id: uid('prob'),
        standardCode: '6.G.2',
        prompt: `A prism is ${l} ft long, ${w} ft wide, and ${h} ft tall. Find Volume = l × w × h:`,
        expression: `V = ${l} × ${w} × 1/2 = ? cu ft`,
        answer: String(vol),
        choices: buildNumericChoices(vol, [l * w, l + w, vol + 2], 1),
        inputMode: 'number',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: 2, shape: 'rectangle' },
        nextStepPrompt: `Group (${w} × 1/2 = 1) first, then × ${l}!`,
        hint: `${l} × (${w} × 1/2) = ${l} × 1 = ${vol} cu ft.`,
        strategies: {
          SPLIT: { label: 'Associative', explanation: `${w} × 1/2 = 1.`, transformedExpression: `${l} × 1` },
          MAKE_10: { label: 'V = lwh', explanation: `${vol} cu ft.`, transformedExpression: String(vol) },
          FRIENDLY_CHUNKS: { label: 'Volume', explanation: String(vol), transformedExpression: String(vol) },
        },
        diagnoseMisconception: () => 'added-dimensions-for-volume',
      };
    },
    detours: [],
  },
  {
    id: 'g6-g-3',
    title: 'Surface Area via 3D Nets',
    shortLabel: '3D Nets Area',
    standardCode: '6.G.4',
    description: 'Use nets made up of rectangles and triangles to find the surface area of 3D figures.',
    tutorTip: 'A cube has 6 identical square faces—find 1 face area (s²), then × 6!',
    generateProblem: () => {
      const s = randInt(2, 5);
      const face = s * s;
      const sa = 6 * face;
      return {
        id: uid('prob'),
        standardCode: '6.G.4',
        prompt: `A cube has side length ${s} cm (each of the 6 square faces has area ${face} sq cm). Total Surface Area?`,
        expression: `6 × ${face} = ? sq cm`,
        answer: String(sa),
        choices: buildNumericChoices(sa, [s * s * s, face, sa + 6], 6),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: 6, cols: face },
        nextStepPrompt: `Multiply 6 faces × ${face} sq cm.`,
        hint: `6 × ${face} = ${sa} sq cm.`,
        strategies: {
          SPLIT: { label: '5 + 1 Faces', explanation: `(5×${face}) + ${face}.`, transformedExpression: `${5 * face} + ${face}` },
          MAKE_10: { label: 'Net Sum', explanation: `Add all 6 squares.`, transformedExpression: String(sa) },
          FRIENDLY_CHUNKS: { label: 'Surface Area', explanation: String(sa), transformedExpression: String(sa) },
        },
        diagnoseMisconception: () => 'confused-volume-with-surface-area',
      };
    },
    detours: [],
  },
  {
    id: 'g6-sp-1',
    title: 'Statistical Questions',
    shortLabel: 'Stat Questions',
    standardCode: '6.SP.1',
    description: 'Recognize a statistical question as one that anticipates variability in the data.',
    tutorTip: 'If everyone gives the exact same answer (like "How old am I?"), it is NOT statistical!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '6.SP.1',
        prompt: 'Which question is a STATISTICAL question (anticipates variability in answers)?',
        expression: 'Pick the Statistical Question',
        answer: 'How many hours did students in our class sleep last night?',
        choices: [
          'How many hours did students in our class sleep last night?',
          'How many minutes are in 1 hour?',
          'What year was our school built?',
          'How tall is the Eiffel Tower?',
        ],
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'line-plot', linePlotData: [6, 7, 7, 8, 8, 8, 9] },
        nextStepPrompt: 'Look for the question where different people give different numbers!',
        hint: 'Students sleep different numbers of hours → variability → statistical!',
        strategies: {
          SPLIT: { label: 'Variability Test', explanation: 'Multiple different answers expected.', transformedExpression: 'Statistical' },
          MAKE_10: { label: 'Single Fact vs Data', explanation: '1 fixed fact ≠ statistical.', transformedExpression: 'Statistical' },
          FRIENDLY_CHUNKS: { label: 'Check Spread', explanation: 'Data varies across students.', transformedExpression: 'Statistical' },
        },
        diagnoseMisconception: () => 'picked-non-statistical-fact',
      };
    },
    detours: [],
  },
  {
    id: 'g6-sp-2',
    title: 'Mean as Fair-Share Balance Point',
    shortLabel: 'Mean (Avg)',
    standardCode: '6.SP.3 / 6.SP.5c',
    description: 'Compute the mean by redistributing values equally (sum ÷ count).',
    tutorTip: 'Mean = "If everyone pooled their scores and shared equally, how much would each get?"',
    generateProblem: () => {
      const m = randInt(5, 10);
      const d = randInt(2, 3);
      const a = m - d;
      const b = m;
      const c = m + d;
      return {
        id: uid('prob'),
        standardCode: '6.SP.5c',
        prompt: `Find the MEAN (fair share) of the scores: ${a}, ${b}, ${c}`,
        expression: `(${a} + ${b} + ${c}) ÷ 3 = ?`,
        answer: String(m),
        choices: buildNumericChoices(m, [a + b + c, a, c], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: `${a}+${b}+${c}`, leftVal: m * 3, rightLabel: `3 × ${m}`, rightVal: m * 3 } },
        nextStepPrompt: `Notice ${c} can give ${d} to ${a} so all three equal ${m}!`,
        hint: `(${a} + ${b} + ${c}) ÷ 3 = ${m * 3} ÷ 3 = ${m}.`,
        strategies: {
          SPLIT: { label: 'Level the Bars', explanation: `Move ${d} from ${c} to ${a}.`, transformedExpression: `${m}, ${m}, ${m}` },
          MAKE_10: { label: 'Sum ÷ Count', explanation: `${m * 3} ÷ 3 = ${m}.`, transformedExpression: String(m) },
          FRIENDLY_CHUNKS: { label: 'Mean', explanation: String(m), transformedExpression: String(m) },
        },
        diagnoseMisconception: () => 'forgot-to-divide-for-mean',
      };
    },
    detours: [],
  },
  {
    id: 'g6-sp-3',
    title: 'Median & Interquartile Range (IQR)',
    shortLabel: 'Median & IQR',
    standardCode: '6.SP.5c',
    description: 'Find median (middle value) and range/IQR to summarize center and spread.',
    tutorTip: 'ALWAYS sort the numbers from least to greatest BEFORE finding the median!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '6.SP.5c',
        prompt: `Data (sorted): 2, 5, 7, 9, 14. What is the MEDIAN (middle value)?`,
        expression: `Median(2, 5, 7, 9, 14) = ?`,
        answer: '7',
        choices: ['7', '5', '9', '12'],
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: 15, start: 7, jumps: [0] },
        nextStepPrompt: 'Cross off outer pairs (2 & 14, then 5 & 9) to find the middle!',
        hint: 'The middle value of 5 sorted numbers is the 3rd number: 7.',
        strategies: {
          SPLIT: { label: 'Peel Ends', explanation: '2, 14 → 5, 9 → 7 left.', transformedExpression: '7' },
          MAKE_10: { label: 'Middle Index', explanation: '3rd of 5 values.', transformedExpression: '7' },
          FRIENDLY_CHUNKS: { label: 'Median', explanation: '7', transformedExpression: '7' },
        },
        diagnoseMisconception: () => 'forgot-to-sort-for-median',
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
  statusNote: 'Active — MDE 6.RP, 6.NS, 6.EE, 6.G, 6.SP',
  domains: [
    {
      id: '6.RP',
      code: '6.RP',
      name: 'Ratios & Proportional Relationships',
      description: 'Tape diagrams, double number lines, unit rates, and 10%/5%/1% benchmark percents.',
      nodes: g6RpNodes,
    },
    {
      id: '6.NS',
      code: '6.NS',
      name: 'The Number System',
      description: 'Dividing fractions, decimal fluency, GCF/LCM, negative numbers, |x|, and 4-quadrant reflections.',
      nodes: g6NsNodes,
    },
    {
      id: '6.EE',
      code: '6.EE',
      name: 'Expressions & Equations',
      description: 'Exponents, evaluating & expanding expressions, 1-step equations, and inequalities.',
      nodes: g6EeNodes,
    },
    {
      id: '6.G_SP',
      code: '6.G / 6.SP',
      name: 'Geometry & Statistics',
      description: 'Triangle/prism area, 3D nets, fractional volume, statistical questions, mean, median & IQR.',
      nodes: g6GSpNodes,
    },
  ],
};
