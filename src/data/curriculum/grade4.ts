import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const areaModelDetour: DetourNode = {
  id: 'g4-detour-area-model',
  misconceptionId: 'area-model-missing-zeros',
  title: 'Detour: Keep Place-Value Zeros in Partial Products',
  misconceptionLabel: 'Multiplied digits without their place-value zeros (e.g., 20 × 30 = 60 instead of 600)',
  description: 'Break tens × tens carefully: 10 × 10 = 100!',
  standardCode: '4.NBT.5',
  generateProblem: () => {
    const t1 = randInt(2, 5);
    const t2 = randInt(2, 4);
    const a = t1 * 10;
    const b = t2 * 10;
    const ans = a * b;
    return {
      id: uid('prob'),
      standardCode: '4.NBT.5',
      prompt: `Multiply the tens box of an Area Model: ${a} × ${b} = ? (Remember: 10 × 10 = 100!)`,
      expression: `${a} × ${b} = ?`,
      answer: String(ans),
      choices: [String(ans), String(t1 * t2 * 10), String(t1 * t2), String(ans + 100)],
      inputMode: 'choice',
      visualModel: 'array-grid',
      alternateVisuals: ['array-grid', 'base-10'],
      visualData: { rows: t1, cols: t2 },
      nextStepPrompt: `${t1} × ${t2} = ${t1 * t2}, times 100 = ?`,
      hint: `${t1} tens × ${t2} tens = ${t1 * t2} hundreds = ${ans}.`,
      strategies: {
        SPLIT: { label: 'Factor 10s', explanation: `(${t1}×${t2}) × (10×10).`, transformedExpression: `${t1 * t2} × 100` },
        MAKE_10: { label: '10 × 10 = 100', explanation: 'Two zeros in the factors → two zeros in product.', transformedExpression: `${ans}` },
        FRIENDLY_CHUNKS: { label: 'Hundreds Box', explanation: `${ans}`, transformedExpression: `${ans}` },
      },
    };
  },
};

const fractionAddDetour: DetourNode = {
  id: 'g4-detour-frac-add',
  misconceptionId: 'added-denominators',
  title: 'Detour: Keep the Denominator Same!',
  misconceptionLabel: 'Added both numerators AND denominators (e.g., 2/5 + 1/5 = 3/10)',
  description: 'The denominator names the size of the piece—only count how many pieces you have!',
  standardCode: '4.NF.3a',
  generateProblem: () => {
    const d = pickRandom([5, 6, 8]);
    const a = randInt(1, 2);
    const b = randInt(1, d - a - 1);
    return {
      id: uid('prob'),
      standardCode: '4.NF.3a',
      prompt: `Add ${a}/${d} + ${b}/${d}. Keep the piece size (${d}ths) the SAME!`,
      expression: `${a}/${d} + ${b}/${d} = ?`,
      answer: `${a + b}/${d}`,
      choices: [`${a + b}/${d}`, `${a + b}/${d * 2}`, `${a * b}/${d}`, `${a + b + 1}/${d}`],
      inputMode: 'choice',
      visualModel: 'fraction-bar',
      alternateVisuals: ['fraction-bar'],
      visualData: { numerator: a + b, denominator: d, shape: 'rectangle' },
      nextStepPrompt: `${a} pieces + ${b} pieces of size 1/${d}.`,
      hint: `${a}/${d} + ${b}/${d} = ${a + b}/${d} (NOT ${a + b}/${d * 2}!).`,
      strategies: {
        SPLIT: { label: 'Unit Pieces', explanation: `(${a} + ${b}) copies of 1/${d}.`, transformedExpression: `${a + b}/${d}` },
        MAKE_10: { label: 'Same Whole', explanation: 'Piece size stays 1/' + d + '.', transformedExpression: `${a + b}/${d}` },
        FRIENDLY_CHUNKS: { label: 'Add Tops Only', explanation: `${a} + ${b} = ${a + b}.`, transformedExpression: `${a + b}/${d}` },
      },
    };
  },
};

const g4OaNodes: CurriculumNode[] = [
  {
    id: 'g4-oa-1',
    title: 'Multiplicative Comparisons',
    shortLabel: 'Times as Many',
    standardCode: '4.OA.1 / 4.OA.2',
    description: 'Interpret multiplication equations as multiplicative comparisons ("4 times as many").',
    tutorTip: 'Distinguish "4 times as many" (× 4) from "4 more" (+ 4).',
    generateProblem: () => {
      const base = randInt(4, 9);
      const mult = randInt(3, 7);
      const ans = base * mult;
      return {
        id: uid('prob'),
        standardCode: '4.OA.2',
        prompt: `Liam scored ${base} points. Maya scored ${mult} TIMES as many points as Liam. How many points did Maya score?`,
        expression: `${mult} × ${base} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [base + mult, ans - base, ans + base], 5),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'number-line'],
        visualData: { rows: mult, cols: base },
        nextStepPrompt: `"${mult} times as many" means ${mult} equal bars of ${base}.`,
        hint: `${mult} × ${base} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Equal Bars', explanation: `${mult} bars of ${base}.`, transformedExpression: `${mult} × ${base}` },
          MAKE_10: { label: 'Friendly Split', explanation: `Split ${mult} or ${base} if needed.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: `Skip by ${base}`, explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'additive-instead-of-multiplicative',
      };
    },
    detours: [areaModelDetour],
  },
  {
    id: 'g4-oa-2',
    title: 'Multiplicative Inverse Comparison',
    shortLabel: 'Compare ÷',
    standardCode: '4.OA.2',
    description: 'Solve multiplicative comparison problems where the smaller quantity or multiplier is unknown.',
    tutorTip: 'Draw a bar model: Big Bar = k × Small Bar.',
    generateProblem: () => {
      const small = randInt(5, 9);
      const mult = randInt(4, 8);
      const big = small * mult;
      return {
        id: uid('prob'),
        standardCode: '4.OA.2',
        prompt: `A pro rig costs \$${big}, which is ${mult} times as much as a starter rig. How much is the starter rig?`,
        expression: `${big} ÷ ${mult} = ?`,
        answer: String(small),
        choices: buildNumericChoices(small, [big - mult, big * mult, small + 2], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: big, partA: mult, partB: small },
        nextStepPrompt: `${mult} × ? = ${big}.`,
        hint: `${big} ÷ ${mult} = ${small}.`,
        strategies: {
          SPLIT: { label: 'Bar Model', explanation: `${big} split into ${mult} equal parts.`, transformedExpression: `${big} ÷ ${mult}` },
          MAKE_10: { label: 'Think ×', explanation: `${mult} × ? = ${big}.`, transformedExpression: `${small}` },
          FRIENDLY_CHUNKS: { label: 'Known Fact', explanation: `${small}`, transformedExpression: `${small}` },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [areaModelDetour],
  },
  {
    id: 'g4-oa-3',
    title: 'Factor Pairs (1–100)',
    shortLabel: 'Factor Pairs',
    standardCode: '4.OA.4',
    description: 'Find all factor pairs for whole numbers 1–100 and recognize multiples.',
    tutorTip: 'Test divisors in order: 1, 2, 3, 4, 5... until they meet in the middle!',
    generateProblem: () => {
      const targets = [
        { n: 24, missing: '6', pair: '4 × ?' },
        { n: 36, missing: '9', pair: '4 × ?' },
        { n: 42, missing: '7', pair: '6 × ?' },
        { n: 48, missing: '8', pair: '6 × ?' },
      ];
      const item = pickRandom(targets);
      return {
        id: uid('prob'),
        standardCode: '4.OA.4',
        prompt: `Complete the factor pair for ${item.n}: ${item.pair} = ${item.n}`,
        expression: `${item.pair} = ${item.n}`,
        answer: item.missing,
        choices: buildNumericChoices(Number(item.missing), [Number(item.missing) + 1, Number(item.missing) - 1, 12], 1),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: item.n / Number(item.missing), cols: Number(item.missing) },
        nextStepPrompt: `What factor multiplies to ${item.n}?`,
        hint: `${item.n / Number(item.missing)} × ${item.missing} = ${item.n}.`,
        strategies: {
          SPLIT: { label: 'Factor Tree', explanation: `Break ${item.n} into factors.`, transformedExpression: item.missing },
          MAKE_10: { label: 'Check Divisibility', explanation: 'Even? Ends in 0/5?', transformedExpression: item.missing },
          FRIENDLY_CHUNKS: { label: 'Array Pair', explanation: `${item.missing}`, transformedExpression: item.missing },
        },
        diagnoseMisconception: () => 'confused-factors-and-multiples',
      };
    },
    detours: [],
  },
  {
    id: 'g4-oa-4',
    title: 'Prime vs. Composite',
    shortLabel: 'Prime/Comp',
    standardCode: '4.OA.4',
    description: 'Determine whether a whole number (1–100) is prime (exactly 2 factors) or composite.',
    tutorTip: 'Prime = only 1 × itself! Watch out for 9, 15, 21, 27 (odd but composite!).',
    generateProblem: () => {
      const primes = [7, 11, 13, 17];
      const composites = [
        { n: 15, rows: 3, cols: 5 },
        { n: 21, rows: 3, cols: 7 },
        { n: 27, rows: 3, cols: 9 },
        { n: 35, rows: 5, cols: 7 },
      ];
      const isPrime = randInt(0, 1) === 1;
      const chosenComp = pickRandom(composites);
      const n = isPrime ? pickRandom(primes) : chosenComp.n;
      const rows = isPrime ? 1 : chosenComp.rows;
      const cols = isPrime ? n : chosenComp.cols;
      return {
        id: uid('prob'),
        standardCode: '4.OA.4',
        prompt: `Is ${n} PRIME (only factors 1 and ${n}) or COMPOSITE (more than 2 factors)?`,
        expression: `${n} → PRIME or COMPOSITE?`,
        answer: isPrime ? 'PRIME' : 'COMPOSITE',
        choices: ['PRIME', 'COMPOSITE'],
        inputMode: 'choice',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows, cols },
        nextStepPrompt: `Check if 2, 3, or 5 divides ${n} evenly.`,
        hint: isPrime ? `${n} only has 1 × ${n} → PRIME.` : `${n} is divisible by 3 or 5 → COMPOSITE.`,
        strategies: {
          SPLIT: { label: 'Test 2, 3, 5', explanation: `Check small prime divisors.`, transformedExpression: isPrime ? 'PRIME' : 'COMPOSITE' },
          MAKE_10: { label: 'Sum of Digits (÷3)', explanation: 'If digits sum to a multiple of 3, it is ÷ by 3!', transformedExpression: isPrime ? 'PRIME' : 'COMPOSITE' },
          FRIENDLY_CHUNKS: { label: 'Rectangle Test', explanation: 'Only 1×n = Prime; ≥2 rectangles = Composite.', transformedExpression: isPrime ? 'PRIME' : 'COMPOSITE' },
        },
        diagnoseMisconception: () => 'assumed-all-odd-numbers-are-prime',
      };
    },
    detours: [],
  },
  {
    id: 'g4-oa-5',
    title: 'Multi-Step & Interpret Remainders',
    shortLabel: 'Remainders',
    standardCode: '4.OA.3',
    description: 'Solve multistep word problems including interpreting remainders in context.',
    tutorTip: 'Ask: Do we round UP for an extra van/box, DROP the remainder, or IS the remainder the answer?',
    generateProblem: () => {
      const kids = randInt(25, 34);
      const vanCap = 6;
      const vans = Math.ceil(kids / vanCap);
      return {
        id: uid('prob'),
        standardCode: '4.OA.3',
        prompt: `${kids} students need vans that hold ${vanCap} students each. How many vans are needed so EVERYONE rides?`,
        expression: `${kids} ÷ ${vanCap} → Vans needed?`,
        answer: String(vans),
        choices: buildNumericChoices(vans, [Math.floor(kids / vanCap), kids % vanCap, vans + 1], 1),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'array-grid'],
        visualData: { min: 0, max: kids + 2, start: 0, jumps: Array(Math.floor(kids / vanCap)).fill(vanCap) },
        nextStepPrompt: `${Math.floor(kids / vanCap)} full vans hold ${Math.floor(kids / vanCap) * vanCap}. What about the remaining ${kids % vanCap}?`,
        hint: `You need 1 extra van for the leftover ${kids % vanCap} students → ${vans} vans!`,
        strategies: {
          SPLIT: { label: 'Full + Leftover', explanation: `${Math.floor(kids / vanCap)} full vans + ${kids % vanCap} kids.`, transformedExpression: `${vans} vans` },
          MAKE_10: { label: 'Round Up', explanation: 'Nobody gets left behind → round up!', transformedExpression: `${vans}` },
          FRIENDLY_CHUNKS: { label: `Count by ${vanCap}s`, explanation: `${vans * vanCap} ≥ ${kids}.`, transformedExpression: `${vans}` },
        },
        diagnoseMisconception: () => 'dropped-remainder-when-needed',
      };
    },
    detours: [],
  },
  {
    id: 'g4-oa-6',
    title: 'Number Patterns & Rules',
    shortLabel: 'Patterns',
    standardCode: '4.OA.5',
    description: 'Generate a number pattern following a given rule and identify implicit features.',
    tutorTip: 'Notice alternating odd/even or repeating last-digit patterns!',
    generateProblem: () => {
      const start = randInt(2, 7);
      const rule = pickRandom([4, 6, 7]);
      const t2 = start + rule;
      const t3 = t2 + rule;
      const t4 = t3 + rule;
      return {
        id: uid('prob'),
        standardCode: '4.OA.5',
        prompt: `Rule: "Add ${rule}" starting at ${start}. What is the 4th term?`,
        expression: `${start}, ${t2}, ${t3}, ?`,
        answer: String(t4),
        choices: buildNumericChoices(t4, [t3 + 1, t4 + rule, t4 - 2], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: start, max: t4 + 2, start, jumps: [rule, rule, rule] },
        nextStepPrompt: `Add ${rule} to ${t3}.`,
        hint: `${t3} + ${rule} = ${t4}.`,
        strategies: {
          SPLIT: { label: 'Repeated +', explanation: `Each step +${rule}.`, transformedExpression: `${t3} + ${rule}` },
          MAKE_10: { label: 'Bridge 10', explanation: 'Use Make-10 to add quickly.', transformedExpression: `${t4}` },
          FRIENDLY_CHUNKS: { label: 'Shortcut', explanation: `${start} + 3×${rule} = ${t4}.`, transformedExpression: `${t4}` },
        },
        diagnoseMisconception: () => 'pattern-step-miscount',
      };
    },
    detours: [],
  },
];

const g4NbtNodes: CurriculumNode[] = [
  {
    id: 'g4-nbt-1',
    title: '10× Place Value Rule (to 1,000,000)',
    shortLabel: '10× Rule',
    standardCode: '4.NBT.1',
    description: 'Recognize that a digit in one place represents 10 times what it represents in the place to its right.',
    tutorTip: '700 ÷ 70 = 10 because hundreds are 10× tens!',
    generateProblem: () => {
      const d = randInt(3, 9);
      const mult = pickRandom([10, 100]);
      const big = d * mult * 10;
      const small = d * mult;
      return {
        id: uid('prob'),
        standardCode: '4.NBT.1',
        prompt: `How many times greater is ${big.toLocaleString()} than ${small.toLocaleString()}?`,
        expression: `${big} ÷ ${small} = ?`,
        answer: '10',
        choices: ['10', '100', '1', '1000'],
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10'],
        visualData: { hundreds: d, tens: 0, ones: 0 },
        nextStepPrompt: 'Count how many places left the digit shifted.',
        hint: 'Shifting 1 place to the left multiplies by 10!',
        strategies: {
          SPLIT: { label: 'Place Shift', explanation: '1 place left = ×10.', transformedExpression: '10' },
          MAKE_10: { label: 'Zero Count', explanation: 'One extra zero = ×10.', transformedExpression: '10' },
          FRIENDLY_CHUNKS: { label: 'Ratio', explanation: `${big} = 10 × ${small}.`, transformedExpression: '10' },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [areaModelDetour],
  },
  {
    id: 'g4-nbt-2',
    title: 'Compare Multi-Digit Numbers',
    shortLabel: 'Compare ≤1M',
    standardCode: '4.NBT.2',
    description: 'Read, write, and compare multi-digit whole numbers up to 1,000,000.',
    tutorTip: 'Align places from the leftmost digit (ten-thousands / hundred-thousands)!',
    generateProblem: () => {
      const a = randInt(12, 85) * 1000 + randInt(100, 999);
      const b = a + pickRandom([100, -100, 1000, -1000]);
      const sym = a > b ? '>' : '<';
      return {
        id: uid('prob'),
        standardCode: '4.NBT.2',
        prompt: `Compare ${a.toLocaleString()} and ${b.toLocaleString()}:`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: String(a), leftVal: a, rightLabel: String(b), rightVal: b } },
        nextStepPrompt: 'Find the first place from the left where digits differ.',
        hint: `${a} ${sym} ${b}.`,
        strategies: {
          SPLIT: { label: 'Expanded Compare', explanation: 'Compare thousands, then hundreds.', transformedExpression: sym },
          MAKE_10: { label: 'Place Alignment', explanation: 'Leftmost difference wins.', transformedExpression: sym },
          FRIENDLY_CHUNKS: { label: 'Difference', explanation: `${Math.abs(a - b)} apart.`, transformedExpression: sym },
        },
        diagnoseMisconception: () => 'place-value-compare-error',
      };
    },
    detours: [],
  },
  {
    id: 'g4-nbt-3',
    title: 'Round to Any Place (≤1,000,000)',
    shortLabel: 'Round Any Place',
    standardCode: '4.NBT.3',
    description: 'Use place value understanding to round multi-digit whole numbers to any place.',
    tutorTip: 'Underline the target place, look one digit to the right (≥5 up, <5 stay).',
    generateProblem: () => {
      const k = randInt(12, 45);
      const rem = randInt(100, 899);
      const n = k * 1000 + rem;
      const ans = rem >= 500 ? (k + 1) * 1000 : k * 1000;
      return {
        id: uid('prob'),
        standardCode: '4.NBT.3',
        prompt: `Round ${n.toLocaleString()} to the nearest THOUSAND:`,
        expression: `Round(${n}) → nearest 1,000`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [rem >= 500 ? k * 1000 : (k + 1) * 1000, Math.round(n / 100) * 100, n], 1000),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: k * 1000, max: (k + 1) * 1000, start: n, jumps: [ans - n] },
        nextStepPrompt: `Compare ${rem} to the 500 midpoint!`,
        hint: `${rem} ${rem >= 500 ? '≥ 500 → round UP' : '< 500 → round DOWN'} to ${ans}.`,
        strategies: {
          SPLIT: { label: 'Bounds', explanation: `${k * 1000} and ${(k + 1) * 1000}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: '500 Midpoint', explanation: `${rem} vs 500.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Nearest 1,000', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'rounding-direction-error',
      };
    },
    detours: [],
  },
  {
    id: 'g4-nbt-4',
    title: 'Area Model: 2/3-Digit × 1-Digit',
    shortLabel: 'Area × 1-Digit',
    standardCode: '4.NBT.5',
    description: 'Multiply multi-digit numbers by 1-digit numbers using partial products and area models.',
    tutorTip: 'Split 34 × 6 into (30 × 6) + (4 × 6) = 180 + 24 = 204!',
    generateProblem: () => {
      const t = randInt(2, 6) * 10;
      const o = randInt(3, 8);
      const a = t + o;
      const b = randInt(3, 7);
      const p1 = t * b;
      const p2 = o * b;
      const ans = p1 + p2;
      return {
        id: uid('prob'),
        standardCode: '4.NBT.5',
        prompt: `Use Partial Products (Area Model) to multiply ${a} × ${b}:`,
        expression: `${a} × ${b} = (${t} × ${b}) + (${o} × ${b})`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [p1 + o, (t / 10) * b + p2, ans + 10], 20),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'array-grid'],
        visualData: { whole: ans, partA: p1, partB: p2 },
        nextStepPrompt: `${t} × ${b} = ${p1}, and ${o} × ${b} = ${p2}. Add ${p1} + ${p2}!`,
        hint: `${p1} + ${p2} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Expanded ×', explanation: `(${t} + ${o}) × ${b}.`, transformedExpression: `${p1} + ${p2}` },
          MAKE_10: { label: '10s Place', explanation: `${t} × ${b} = ${p1}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Sum Boxes', explanation: `${p1} + ${p2} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [areaModelDetour],
  },
  {
    id: 'g4-nbt-5',
    title: 'Area Model: 2-Digit × 2-Digit',
    shortLabel: '2D × 2D Area',
    standardCode: '4.NBT.5',
    description: 'Multiply two 2-digit numbers using a 4-box Area Model / Partial Products.',
    tutorTip: 'Break 23 × 14 into (20+3) × (10+4) → 4 friendly boxes: 200 + 80 + 30 + 12!',
    generateProblem: () => {
      const t1 = randInt(1, 3) * 10;
      const o1 = randInt(2, 6);
      const t2 = randInt(1, 2) * 10;
      const o2 = randInt(2, 5);
      const a = t1 + o1;
      const b = t2 + o2;
      const ans = a * b;
      return {
        id: uid('prob'),
        standardCode: '4.NBT.5',
        prompt: `4-Box Area Model! Multiply ${a} × ${b} = (${t1}+${o1}) × (${t2}+${o2}):`,
        expression: `${a} × ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [t1 * t2 + o1 * o2, ans + 10, ans - 10], 50),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'number-bond'],
        visualData: { rows: 2, cols: 2 },
        nextStepPrompt: `Add all 4 boxes: ${t1 * t2} + ${t1 * o2} + ${o1 * t2} + ${o1 * o2}.`,
        hint: `${t1 * t2} + ${t1 * o2} + ${o1 * t2} + ${o1 * o2} = ${ans}.`,
        strategies: {
          SPLIT: { label: '4 Partial Boxes', explanation: `(${t1}×${t2}) + (${t1}×${o2}) + (${o1}×${t2}) + (${o1}×${o2}).`, transformedExpression: `${t1 * t2} + ${t1 * o2} + ${o1 * t2} + ${o1 * o2}` },
          MAKE_10: { label: 'Hundreds Box', explanation: `${t1} × ${t2} = ${t1 * t2}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Combine Rows', explanation: `${a * t2} + ${a * o2} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [areaModelDetour],
  },
  {
    id: 'g4-nbt-6',
    title: 'Division via Partial Quotients',
    shortLabel: 'Partial Quot',
    standardCode: '4.NBT.6',
    description: 'Divide multi-digit dividends by 1-digit divisors using friendly Partial Quotients.',
    tutorTip: 'Pull out a big friendly chunk first (like 10 × divisor or 20 × divisor), then divide the rest!',
    generateProblem: () => {
      const div = randInt(3, 6);
      const q1 = 10;
      const q2 = randInt(2, 8);
      const dividend = div * (q1 + q2);
      const ans = q1 + q2;
      return {
        id: uid('prob'),
        standardCode: '4.NBT.6',
        prompt: `Use Partial Quotients! Pull out 10 × ${div} (${10 * div}) from ${dividend}, then divide the leftover ${q2 * div} by ${div}:`,
        expression: `${dividend} ÷ ${div} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [q2, ans + 10, ans - 1], 2),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: dividend, partA: 10 * div, partB: q2 * div },
        nextStepPrompt: `10 groups + ${q2} groups = ?`,
        hint: `${dividend} = ${10 * div} + ${q2 * div}, so ${ans} groups of ${div}.`,
        strategies: {
          SPLIT: { label: 'Split Dividend', explanation: `${10 * div} + ${q2 * div}.`, transformedExpression: `10 + ${q2}` },
          MAKE_10: { label: '10× Chunk', explanation: `10 × ${div} = ${10 * div}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Add Quotients', explanation: `10 + ${q2} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [areaModelDetour],
  },
];

const g4NfNodes: CurriculumNode[] = [
  {
    id: 'g4-nf-1',
    title: 'Equivalent Fractions (n×a)/(n×b)',
    shortLabel: 'Scale Frac',
    standardCode: '4.NF.1',
    description: 'Explain and generate equivalent fractions by multiplying numerator and denominator by n.',
    tutorTip: 'Multiplying top and bottom by n is the same as multiplying by 1 (n/n)!',
    generateProblem: () => {
      const n = pickRandom([2, 3, 4]);
      const a = randInt(1, 3);
      const b = a + randInt(1, 3);
      const newNum = a * n;
      const newDen = b * n;
      return {
        id: uid('prob'),
        standardCode: '4.NF.1',
        prompt: `Find the missing numerator to make an equivalent fraction:`,
        expression: `${a}/${b} = ?/${newDen}`,
        answer: String(newNum),
        choices: buildNumericChoices(newNum, [a, n, newNum + 1], 1),
        inputMode: 'number',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: a, denominator: b, shape: 'rectangle' },
        nextStepPrompt: `Since ${b} × ${n} = ${newDen}, multiply ${a} × ${n}!`,
        hint: `(${a} × ${n}) / (${b} × ${n}) = ${newNum}/${newDen}.`,
        strategies: {
          SPLIT: { label: `Scale ×${n}`, explanation: `Split each 1/${b} into ${n} smaller parts.`, transformedExpression: `${newNum}/${newDen}` },
          MAKE_10: { label: 'Multiply by 1', explanation: `× ${n}/${n} = × 1.`, transformedExpression: `${newNum}` },
          FRIENDLY_CHUNKS: { label: 'Match Factor', explanation: `${a} × ${n} = ${newNum}.`, transformedExpression: `${newNum}` },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
  {
    id: 'g4-nf-2',
    title: 'Compare via Benchmark 1/2',
    shortLabel: 'Benchmark 1/2',
    standardCode: '4.NF.2',
    description: 'Compare fractions with unlike denominators using benchmark 1/2 or common denominators.',
    tutorTip: 'Check if one fraction is LESS than 1/2 and the other is GREATER than 1/2!',
    generateProblem: () => {
      const lessHalf = pickRandom(['1/3', '2/5', '3/8']);
      const greaterHalf = pickRandom(['3/4', '5/6', '7/10']);
      return {
        id: uid('prob'),
        standardCode: '4.NF.2',
        prompt: `Use benchmark 1/2! Compare ${lessHalf} and ${greaterHalf}:`,
        expression: `${lessHalf}  [ ? ]  ${greaterHalf}`,
        answer: '<',
        choices: ['<', '>', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'fraction-bar'],
        visualData: { comparisonItems: { leftLabel: lessHalf, leftVal: 3, rightLabel: greaterHalf, rightVal: 8 } },
        nextStepPrompt: `Is ${lessHalf} below 1/2? Is ${greaterHalf} above 1/2?`,
        hint: `${lessHalf} < 1/2 < ${greaterHalf}, so ${lessHalf} < ${greaterHalf}.`,
        strategies: {
          SPLIT: { label: 'Benchmark 1/2', explanation: 'Compare each to 1/2.', transformedExpression: '<' },
          MAKE_10: { label: 'Distance to 1', explanation: 'Compare how close to 1 whole.', transformedExpression: '<' },
          FRIENDLY_CHUNKS: { label: 'Quick Compare', explanation: `${lessHalf} < ${greaterHalf}.`, transformedExpression: '<' },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
  {
    id: 'g4-nf-3',
    title: 'Decompose into Unit Fractions',
    shortLabel: 'Split Fractions',
    standardCode: '4.NF.3a / 4.NF.3b',
    description: 'Decompose a fraction into a sum of fractions with the same denominator.',
    tutorTip: '3/8 = 1/8 + 1/8 + 1/8 = 1/8 + 2/8!',
    generateProblem: () => {
      const d = pickRandom([5, 6, 8]);
      const a = randInt(1, 2);
      const b = randInt(2, d - a);
      const sum = a + b;
      return {
        id: uid('prob'),
        standardCode: '4.NF.3b',
        prompt: `Complete the fraction decomposition: ${sum}/${d} = ${a}/${d} + ?`,
        expression: `${sum}/${d} = ${a}/${d} + ?`,
        answer: `${b}/${d}`,
        choices: [`${b}/${d}`, `${b}/${d * 2}`, `${a}/${d}`, `${sum + a}/${d}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: sum, denominator: d, shape: 'rectangle' },
        nextStepPrompt: `${a} + ? = ${sum} (keep denominator ${d}).`,
        hint: `${a}/${d} + ${b}/${d} = ${sum}/${d}.`,
        strategies: {
          SPLIT: { label: 'Part + Part', explanation: `Split ${sum} pieces into ${a} + ${b}.`, transformedExpression: `${b}/${d}` },
          MAKE_10: { label: 'Same Denom', explanation: 'Denominator stays ' + d + '.', transformedExpression: `${b}/${d}` },
          FRIENDLY_CHUNKS: { label: 'Unit Count', explanation: `${b} copies of 1/${d}.`, transformedExpression: `${b}/${d}` },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
  {
    id: 'g4-nf-4',
    title: 'Add Mixed Numbers (Like Denom)',
    shortLabel: 'Mixed Numbers',
    standardCode: '4.NF.3c',
    description: 'Add and subtract mixed numbers with like denominators by grouping wholes and fractions.',
    tutorTip: 'Add whole numbers together, then add fraction parts together!',
    generateProblem: () => {
      const w1 = randInt(1, 3);
      const w2 = randInt(1, 2);
      const d = pickRandom([4, 5, 8]);
      const n1 = randInt(1, 2);
      const n2 = randInt(1, d - n1 - 1);
      const ans = `${w1 + w2} ${n1 + n2}/${d}`;
      return {
        id: uid('prob'),
        standardCode: '4.NF.3c',
        prompt: `Add wholes + wholes and fractions + fractions:`,
        expression: `${w1} ${n1}/${d} + ${w2} ${n2}/${d} = ?`,
        answer: ans,
        choices: [ans, `${w1 + w2} ${n1 + n2}/${d * 2}`, `${w1 + w2 + 1} ${n1}/${d}`, `${w1} ${n1 + n2}/${d}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: n1 + n2, denominator: d, shape: 'rectangle' },
        nextStepPrompt: `Wholes: ${w1} + ${w2} = ${w1 + w2}. Fractions: ${n1}/${d} + ${n2}/${d}.`,
        hint: `${w1 + w2} and ${n1 + n2}/${d} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Wholes + Parts', explanation: `(${w1}+${w2}) + (${n1}/${d}+${n2}/${d}).`, transformedExpression: ans },
          MAKE_10: { label: 'Make a Whole', explanation: 'Check if fraction sum ≥ 1.', transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Combine', explanation: ans, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
  {
    id: 'g4-nf-5',
    title: 'Multiply Fraction × Whole Number',
    shortLabel: 'n × (a/b)',
    standardCode: '4.NF.4',
    description: 'Multiply a fraction by a whole number using n × (a/b) = (n × a)/b.',
    tutorTip: '3 × (2/5) means 3 groups of 2 fifths = 6 fifths (6/5)!',
    generateProblem: () => {
      const n = randInt(2, 4);
      const a = randInt(2, 3);
      const b = pickRandom([5, 7, 8]);
      const ans = `${n * a}/${b}`;
      return {
        id: uid('prob'),
        standardCode: '4.NF.4b',
        prompt: `Multiply ${n} groups of ${a}/${b}:`,
        expression: `${n} × (${a}/${b}) = ?`,
        answer: ans,
        choices: [ans, `${n * a}/${n * b}`, `${n + a}/${b}`, `${a}/${b * n}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: a, denominator: b, shape: 'rectangle' },
        nextStepPrompt: `Multiply ONLY the numerator (${n} × ${a}) copies of 1/${b}.`,
        hint: `${n} × ${a} fifths/eighths = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Unit Multiple', explanation: `(${n} × ${a}) × (1/${b}).`, transformedExpression: ans },
          MAKE_10: { label: 'Whole Check', explanation: `Compare ${n * a} to ${b}.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Repeated +', explanation: `${a}/${b} added ${n} times.`, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
  {
    id: 'g4-nf-6',
    title: 'Tenths + Hundredths Decimals',
    shortLabel: '0.ab Decimals',
    standardCode: '4.NF.5 / 4.NF.6',
    description: 'Convert tenths to hundredths (3/10 = 30/100) to add and write as decimals.',
    tutorTip: 'Think of money: 3 dimes (3/10) + 4 pennies (4/100) = 34 cents (34/100 = 0.34)!',
    generateProblem: () => {
      const t = randInt(2, 7);
      const h = randInt(1, 9);
      const sum = t * 10 + h;
      const ans = `0.${sum}`;
      return {
        id: uid('prob'),
        standardCode: '4.NF.5',
        prompt: `Convert ${t}/10 to hundredths, add ${h}/100, and write as a decimal:`,
        expression: `${t}/10 + ${h}/100 = ?`,
        answer: ans,
        choices: [ans, `0.${t + h}`, `${t}.${h}`, `0.0${t + h}`],
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10'],
        visualData: { tens: t, ones: h },
        nextStepPrompt: `${t}/10 = ${t * 10}/100. Add ${h}/100!`,
        hint: `${t * 10}/100 + ${h}/100 = ${sum}/100 = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Scale ×10', explanation: `${t}/10 = ${t * 10}/100.`, transformedExpression: `${t * 10}/100 + ${h}/100` },
          MAKE_10: { label: 'Dimes + Pennies', explanation: `${t} dimes + ${h} pennies = ${sum}¢.`, transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Decimal Form', explanation: `${sum}/100 = ${ans}.`, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
];

const g4MdGNodes: CurriculumNode[] = [
  {
    id: 'g4-md-1',
    title: 'Unit Conversions (Larger → Smaller)',
    shortLabel: 'Convert Units',
    standardCode: '4.MD.1 / 4.MD.2',
    description: 'Convert measurements from a larger unit to a smaller unit (ft→in, m→cm, hr→min).',
    tutorTip: 'Larger unit → smaller unit means MORE pieces, so MULTIPLY!',
    generateProblem: () => {
      const ft = randInt(2, 6);
      const ans = ft * 12;
      return {
        id: uid('prob'),
        standardCode: '4.MD.1',
        prompt: `1 foot = 12 inches. How many inches are in ${ft} feet?`,
        expression: `${ft} ft = ? in`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ft + 12, ans + 12, ans - 12], 12),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: ans + 6, start: 0, jumps: Array(ft).fill(12) },
        nextStepPrompt: `Multiply ${ft} × 12 (split 12 into 10 + 2!).`,
        hint: `${ft} × 10 = ${ft * 10}, plus ${ft} × 2 = ${ft * 2} → ${ans} in.`,
        strategies: {
          SPLIT: { label: 'Split 12 → 10+2', explanation: `(${ft}×10) + (${ft}×2).`, transformedExpression: `${ft * 10} + ${ft * 2}` },
          MAKE_10: { label: '10s First', explanation: `${ft} × 10 = ${ft * 10}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Jump by 12', explanation: `${ans} inches.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [areaModelDetour],
  },
  {
    id: 'g4-md-2',
    title: 'Area Formula: Find Unknown Side',
    shortLabel: 'Unknown Side',
    standardCode: '4.MD.3',
    description: 'Apply area and perimeter formulas to find an unknown width or length.',
    tutorTip: 'Area = L × W, so W = Area ÷ L!',
    generateProblem: () => {
      const l = randInt(6, 12);
      const w = randInt(4, 8);
      const area = l * w;
      return {
        id: uid('prob'),
        standardCode: '4.MD.3',
        prompt: `A rectangular server room has Area = ${area} sq m and Length = ${l} m. What is its Width?`,
        expression: `${l} × ? = ${area}`,
        answer: String(w),
        choices: buildNumericChoices(w, [area - l, w + 1, w - 1], 1),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Divide ${area} by ${l}.`,
        hint: `${l} × ${w} = ${area}, so Width = ${w} m.`,
        strategies: {
          SPLIT: { label: 'Inverse ÷', explanation: `${area} ÷ ${l} = ?`, transformedExpression: `${area} ÷ ${l}` },
          MAKE_10: { label: 'Factor Check', explanation: `${l} × ? = ${area}.`, transformedExpression: `${w}` },
          FRIENDLY_CHUNKS: { label: 'Known Fact', explanation: `${w} m.`, transformedExpression: `${w}` },
        },
        diagnoseMisconception: () => 'area-model-missing-zeros',
      };
    },
    detours: [],
  },
  {
    id: 'g4-md-3',
    title: 'Line Plots with 1/2, 1/4, 1/8',
    shortLabel: 'Frac Line Plot',
    standardCode: '4.MD.4',
    description: 'Solve addition and subtraction problems of fractions using line plots.',
    tutorTip: 'Subtract the shortest measurement from the longest measurement!',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '4.MD.4',
        prompt: 'In an insect line plot, the longest bug is 7/8 in and the shortest is 3/8 in. What is the difference?',
        expression: `7/8 - 3/8 = ?`,
        answer: '4/8',
        acceptableAnswers: ['4/8', '1/2'],
        choices: ['4/8', '4/16', '10/8', '3/8'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 4, denominator: 8, shape: 'rectangle' },
        nextStepPrompt: 'Subtract numerators (7 - 3) and keep 8ths!',
        hint: '7/8 - 3/8 = 4/8 (which also equals 1/2).',
        strategies: {
          SPLIT: { label: 'Max - Min', explanation: '7 eighths - 3 eighths.', transformedExpression: '4/8' },
          MAKE_10: { label: 'Equiv 1/2', explanation: '4/8 = 1/2.', transformedExpression: '4/8' },
          FRIENDLY_CHUNKS: { label: 'Keep 8ths', explanation: '4/8 in.', transformedExpression: '4/8' },
        },
        diagnoseMisconception: () => 'added-denominators',
      };
    },
    detours: [fractionAddDetour],
  },
  {
    id: 'g4-md-4',
    title: 'Angle Measure (Degrees of Circle)',
    shortLabel: 'Angle Degrees',
    standardCode: '4.MD.5 / 4.MD.6',
    description: 'Understand angles as fractions of a 360° circle (90° right, 180° straight).',
    tutorTip: 'A full circle = 360°, so 1/4 turn = 90° and 1/2 turn = 180°!',
    generateProblem: () => {
      const turns = [
        { frac: '1/4', deg: 90, name: 'Right Angle' },
        { frac: '1/2', deg: 180, name: 'Straight Angle' },
        { frac: '3/4', deg: 270, name: 'Three-Quarter Turn' },
      ];
      const item = pickRandom(turns);
      return {
        id: uid('prob'),
        standardCode: '4.MD.5',
        prompt: `A full circle is 360°. How many degrees is a ${item.frac} turn (${item.name})?`,
        expression: `${item.frac} of 360° = ?°`,
        answer: String(item.deg),
        choices: ['90', '180', '270', '360'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: item.deg / 90, denominator: 4, shape: 'circle' },
        nextStepPrompt: `Each 1/4 of 360° is 90°.`,
        hint: `${item.frac} of 360° = ${item.deg}°.`,
        strategies: {
          SPLIT: { label: '90° Quarters', explanation: '360° ÷ 4 = 90° per quarter.', transformedExpression: `${item.deg}°` },
          MAKE_10: { label: 'Circle Benchmark', explanation: '1/2 = 180°, 1/4 = 90°.', transformedExpression: `${item.deg}°` },
          FRIENDLY_CHUNKS: { label: 'Multiply 90°', explanation: `${item.deg}°`, transformedExpression: `${item.deg}°` },
        },
        diagnoseMisconception: () => 'angle-circle-confusion',
      };
    },
    detours: [],
  },
  {
    id: 'g4-md-5',
    title: 'Additive Angle Measure',
    shortLabel: 'Split Angles',
    standardCode: '4.MD.7',
    description: 'Decompose angles into non-overlapping parts and solve for unknown angle measures.',
    tutorTip: 'Whole Angle = Part A + Part B (just like a Number Bond)!',
    generateProblem: () => {
      const whole = pickRandom([90, 180]);
      const partA = randInt(25, 65);
      const partB = whole - partA;
      return {
        id: uid('prob'),
        standardCode: '4.MD.7',
        prompt: `Two angles form a ${whole}° ${whole === 90 ? 'Right' : 'Straight'} Angle. One angle is ${partA}°. Find the missing angle:`,
        expression: `${partA}° + ?° = ${whole}°`,
        answer: String(partB),
        choices: buildNumericChoices(partB, [whole + partA, partB + 10, partB - 10], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole, partA, partB },
        nextStepPrompt: `Subtract ${partA} from ${whole} (make the next ten first!).`,
        hint: `${whole} - ${partA} = ${partB}°.`,
        strategies: {
          SPLIT: { label: 'Part-Whole', explanation: `${whole}° - ${partA}°.`, transformedExpression: `${partB}°` },
          MAKE_10: { label: 'Count Up to 90/180', explanation: `${partA} → ${Math.ceil(partA / 10) * 10} → ${whole}.`, transformedExpression: `${partB}°` },
          FRIENDLY_CHUNKS: { label: 'Subtract Tens', explanation: `${partB}°`, transformedExpression: `${partB}°` },
        },
        diagnoseMisconception: () => 'added-instead-of-subtracted',
      };
    },
    detours: [],
  },
  {
    id: 'g4-g-1',
    title: 'Lines, Angles & Symmetry',
    shortLabel: 'Symmetry & Lines',
    standardCode: '4.G.1 / 4.G.3',
    description: 'Identify parallel/perpendicular lines, right triangles, and lines of symmetry.',
    tutorTip: 'Perpendicular lines meet at 90°; parallel lines never intersect!',
    generateProblem: () => {
      const shapes = [
        { name: 'Square', lines: '4' },
        { name: 'Rectangle (non-square)', lines: '2' },
        { name: 'Equilateral Triangle', lines: '3' },
      ];
      const item = pickRandom(shapes);
      return {
        id: uid('prob'),
        standardCode: '4.G.3',
        prompt: `How many lines of symmetry (mirror folds) does a ${item.name} have?`,
        expression: `Symmetry lines of ${item.name} = ?`,
        answer: item.lines,
        choices: ['1', '2', '3', '4'],
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer'],
        visualData: { subtype: 'shapes', shapeNames: [item.name.includes('Triangle') ? 'Triangle' : item.name.includes('Square') ? 'Square' : 'Rectangle'] },
        nextStepPrompt: 'Imagine folding the shape so both halves match exactly.',
        hint: `A ${item.name} has ${item.lines} lines of symmetry.`,
        strategies: {
          SPLIT: { label: 'Fold Test', explanation: 'Vertical, horizontal, and diagonal folds.', transformedExpression: item.lines },
          MAKE_10: { label: 'Check Diagonals', explanation: 'Do corners match when folded diagonally?', transformedExpression: item.lines },
          FRIENDLY_CHUNKS: { label: 'Count Folds', explanation: item.lines, transformedExpression: item.lines },
        },
        diagnoseMisconception: () => 'symmetry-diagonal-trap',
      };
    },
    detours: [],
  },
];

export const grade4Curriculum: GradeCurriculum = {
  grade: '4',
  label: 'Grade 4',
  shortLabel: 'G4',
  isActive: true,
  statusNote: 'Active — MDE 4.OA, 4.NBT, 4.NF, 4.MD, 4.G',
  domains: [
    {
      id: '4.OA',
      code: '4.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Multiplicative comparisons, factor pairs, prime/composite, remainders, and patterns.',
      nodes: g4OaNodes,
    },
    {
      id: '4.NBT',
      code: '4.NBT',
      name: 'Multi-Digit Place Value & Ops',
      description: '10× rule to 1,000,000, rounding, Area Model multiplication, and Partial Quotients division.',
      nodes: g4NbtNodes,
    },
    {
      id: '4.NF',
      code: '4.NF',
      name: 'Fractions & Decimal Notation',
      description: 'Equivalent fractions, benchmark 1/2, mixed numbers, n × a/b, and tenths/hundredths decimals.',
      nodes: g4NfNodes,
    },
    {
      id: '4.MD_G',
      code: '4.MD / 4.G',
      name: 'Conversions, Angles & Symmetry',
      description: 'Unit conversions, unknown sides, fractional line plots, angle degrees, and symmetry.',
      nodes: g4MdGNodes,
    },
  ],
};
