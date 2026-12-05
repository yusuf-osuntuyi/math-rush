import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const distributiveDetour: DetourNode = {
  id: 'g3-detour-distributive',
  misconceptionId: 'distributive-forgot-second-part',
  title: 'Detour: Add BOTH Partial Products',
  misconceptionLabel: 'Multiplied only the 5-chunk or added factors instead of partial products',
  description: 'Split the array into a friendly 5-row chunk and the leftover rows, then add both products.',
  standardCode: '3.OA.5',
  generateProblem: () => {
    const b = randInt(6, 9);
    const extra = randInt(1, 3);
    const a = 5 + extra;
    const p1 = 5 * b;
    const p2 = extra * b;
    const ans = p1 + p2;
    return {
      id: uid('prob'),
      standardCode: '3.OA.5',
      prompt: `Split ${a} × ${b} into (5 × ${b}) + (${extra} × ${b}). Add ${p1} + ${p2}!`,
      expression: `${p1} + ${p2} = ?`,
      answer: String(ans),
      choices: buildNumericChoices(ans, [p1, p2, a + b], 10),
      inputMode: 'number',
      visualModel: 'array-grid',
      alternateVisuals: ['array-grid', 'number-bond'],
      visualData: { rows: a, cols: b },
      nextStepPrompt: `Combine the 5-chunk (${p1}) and the ${extra}-chunk (${p2}).`,
      hint: `${p1} + ${p2} = ${ans}.`,
      strategies: {
        SPLIT: { label: '5-Split', explanation: `${a} = 5 + ${extra}.`, transformedExpression: `(5 × ${b}) + (${extra} × ${b})` },
        MAKE_10: { label: 'Friendly 5s', explanation: `5 × ${b} = ${p1} is a friendly anchor.`, transformedExpression: `${p1} + ${p2} = ${ans}` },
        FRIENDLY_CHUNKS: { label: 'Partial Products', explanation: `Add both parts: ${ans}.`, transformedExpression: `${ans}` },
      },
    };
  },
};

const fractionCompareDetour: DetourNode = {
  id: 'g3-detour-frac-compare',
  misconceptionId: 'bigger-denominator-bigger-fraction',
  title: 'Detour: More Cuts = Smaller Pieces',
  misconceptionLabel: 'Assumed a larger denominator means a larger fraction',
  description: 'Compare visual fraction bars to see that splitting a whole into more pieces makes each piece smaller.',
  standardCode: '3.NF.3d',
  generateProblem: () => {
    const d1 = pickRandom([2, 3]);
    const d2 = pickRandom([6, 8]);
    return {
      id: uid('prob'),
      standardCode: '3.NF.3d',
      prompt: `Which piece is LARGER: 1/${d1} or 1/${d2}? (Remember: more cuts = smaller pieces!)`,
      expression: `1/${d1}  [ ? ]  1/${d2}`,
      answer: '>',
      choices: ['>', '<', '='],
      inputMode: 'comparison',
      visualModel: 'fraction-bar',
      alternateVisuals: ['fraction-bar'],
      visualData: { numerator: 1, denominator: d1, shape: 'rectangle' },
      nextStepPrompt: `1/${d1} has only ${d1} large shares; 1/${d2} has ${d2} tiny shares.`,
      hint: `1/${d1} > 1/${d2}.`,
      strategies: {
        SPLIT: { label: 'Compare Cuts', explanation: `${d1} cuts vs ${d2} cuts.`, transformedExpression: `1/${d1} > 1/${d2}` },
        MAKE_10: { label: 'Same Whole', explanation: 'Both bars are the exact same whole.', transformedExpression: `>` },
        FRIENDLY_CHUNKS: { label: 'Share Size', explanation: 'Fewer shares = bigger share.', transformedExpression: `>` },
      },
    };
  },
};

const perimeterAreaDetour: DetourNode = {
  id: 'g3-detour-perim-area',
  misconceptionId: 'confused-perimeter-and-area',
  title: 'Detour: Inside Squares (Area) vs. Outside Rim (Perimeter)',
  misconceptionLabel: 'Confused area (L × W) with perimeter (add all 4 sides)',
  description: 'Distinguish covering the inside with unit squares (Area) from walking around the border (Perimeter).',
  standardCode: '3.MD.8',
  generateProblem: () => {
    const l = randInt(4, 6);
    const w = randInt(2, 4);
    const perim = 2 * (l + w);
    return {
      id: uid('prob'),
      standardCode: '3.MD.8',
      prompt: `Find the PERIMETER (all 4 outside sides) of a ${l} × ${w} rectangle: ${l} + ${w} + ${l} + ${w}`,
      expression: `Perimeter = ${l} + ${w} + ${l} + ${w} = ?`,
      answer: String(perim),
      choices: buildNumericChoices(perim, [l * w, l + w, perim + 2], 4),
      inputMode: 'number',
      visualModel: 'array-grid',
      alternateVisuals: ['array-grid'],
      visualData: { rows: w, cols: l },
      nextStepPrompt: `Add opposite sides: (${l} + ${l}) + (${w} + ${w}).`,
      hint: `Perimeter = ${2 * l} + ${2 * w} = ${perim}. (Area would be ${l * w}.)`,
      strategies: {
        SPLIT: { label: '4 Sides', explanation: `Two lengths (${l}+${l}) + two widths (${w}+${w}).`, transformedExpression: `${2 * l} + ${2 * w}` },
        MAKE_10: { label: 'Half-Perim × 2', explanation: `(${l} + ${w}) × 2 = ${perim}.`, transformedExpression: `${perim}` },
        FRIENDLY_CHUNKS: { label: 'Walk the Rim', explanation: `Total border = ${perim}.`, transformedExpression: `${perim}` },
      },
    };
  },
};

const g3OaNodes: CurriculumNode[] = [
  {
    id: 'g3-oa-1',
    title: 'Equal Groups & Arrays',
    shortLabel: 'Equal Groups',
    standardCode: '3.OA.1 / 3.OA.3',
    description: 'Interpret products as total objects in equal groups or rectangular arrays.',
    tutorTip: 'Connect "groups of" directly to rows × columns.',
    generateProblem: () => {
      const groups = randInt(3, 7);
      const size = randInt(4, 8);
      const ans = groups * size;
      return {
        id: uid('prob'),
        standardCode: '3.OA.1',
        prompt: `${groups} crates each hold ${size} power cells. How many power cells total?`,
        expression: `${groups} × ${size} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [groups + size, ans - size, ans + size], 4),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'number-line'],
        visualData: { rows: Math.min(groups, 6), cols: Math.min(size, 8) },
        nextStepPrompt: `Multiply ${groups} groups of ${size}.`,
        hint: `${groups} × ${size} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Split Groups', explanation: `Break ${groups} into smaller groups.`, transformedExpression: `${groups} × ${size}` },
          MAKE_10: { label: '10-Anchor', explanation: size === 5 ? `Pairs of 5 make 10!` : `Compare to 10 × ${size}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: `Skip by ${size}s`, explanation: Array.from({ length: groups }, (_, i) => (i + 1) * size).join(', '), transformedExpression: `${ans}` },
        },
        diagnoseMisconception: (w) => (Number(w) === groups + size ? 'added-factors-instead-of-multiplying' : 'distributive-forgot-second-part'),
      };
    },
    detours: [distributiveDetour],
  },
  {
    id: 'g3-oa-2',
    title: 'Distributive Breakdown (7 × 8)',
    shortLabel: 'Distributive',
    standardCode: '3.OA.5',
    description: 'Break hard multiplication facts into friendly 5s and 2s (e.g., 7 × 8 = (5 × 8) + (2 × 8)).',
    tutorTip: 'Greg Tang core strategy: Every factor 6, 7, 8, 9 can split into 5 + something!',
    generateProblem: () => {
      const a = pickRandom([6, 7, 8, 9]);
      const b = pickRandom([6, 7, 8, 9]);
      const extra = a - 5;
      const ans = a * b;
      return {
        id: uid('prob'),
        standardCode: '3.OA.5',
        prompt: `Use the Distributive Property! Split ${a} into 5 + ${extra} to solve ${a} × ${b}.`,
        expression: `${a} × ${b} = (5 × ${b}) + (${extra} × ${b})`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [5 * b, a + b, ans - b], 10),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'number-bond'],
        visualData: { rows: a, cols: b },
        nextStepPrompt: `5 × ${b} = ${5 * b}, and ${extra} × ${b} = ${extra * b}. Add them!`,
        hint: `${5 * b} + ${extra * b} = ${ans}.`,
        strategies: {
          SPLIT: { label: `Split ${a} → 5 + ${extra}`, explanation: `Break into 5 rows + ${extra} rows.`, transformedExpression: `(5 × ${b}) + (${extra} × ${b})` },
          MAKE_10: { label: '10-Anchor', explanation: a === 9 ? `(10 × ${b}) - ${b} = ${10 * b - b}` : `${5 * b} + ${extra * b}`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Add Partial Products', explanation: `${5 * b} + ${extra * b} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'distributive-forgot-second-part',
      };
    },
    detours: [distributiveDetour],
  },
  {
    id: 'g3-oa-3',
    title: 'Division as Unknown Factor',
    shortLabel: 'Div = ? × b',
    standardCode: '3.OA.2 / 3.OA.6',
    description: 'Solve division (e.g., 32 ÷ 8) by finding the unknown factor (? × 8 = 32).',
    tutorTip: 'Think: "8 times WHAT makes 32?"',
    generateProblem: () => {
      const divisor = randInt(4, 9);
      const quotient = randInt(3, 9);
      const dividend = divisor * quotient;
      return {
        id: uid('prob'),
        standardCode: '3.OA.6',
        prompt: `Think multiplication! Find the missing factor: ${dividend} ÷ ${divisor} = ?`,
        expression: `${dividend} ÷ ${divisor} = ?  (? × ${divisor} = ${dividend})`,
        answer: String(quotient),
        choices: buildNumericChoices(quotient, [dividend - divisor, quotient + 1, quotient - 1], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'array-grid'],
        visualData: { whole: dividend, partA: divisor, partB: quotient },
        nextStepPrompt: `How many groups of ${divisor} make ${dividend}?`,
        hint: `${quotient} × ${divisor} = ${dividend}.`,
        strategies: {
          SPLIT: { label: 'Unknown Factor', explanation: `? × ${divisor} = ${dividend}.`, transformedExpression: `? × ${divisor} = ${dividend}` },
          MAKE_10: { label: '5-Benchmark', explanation: `Check 5 × ${divisor} = ${5 * divisor}.`, transformedExpression: `${quotient}` },
          FRIENDLY_CHUNKS: { label: `Skip by ${divisor}`, explanation: `Count groups up to ${dividend}.`, transformedExpression: `${quotient}` },
        },
        diagnoseMisconception: () => 'distributive-forgot-second-part',
      };
    },
    detours: [distributiveDetour],
  },
  {
    id: 'g3-oa-4',
    title: 'Fluently Multiply & Divide ≤100',
    shortLabel: 'Fluency ≤100',
    standardCode: '3.OA.7',
    description: 'Fluently multiply and divide within 100 using fact families and properties.',
    tutorTip: 'Use 9 = 10 - 1 or doubles (4× = double-double) for instant mental math.',
    generateProblem: () => {
      const a = pickRandom([4, 6, 7, 8, 9]);
      const b = randInt(4, 9);
      const ans = a * b;
      return {
        id: uid('prob'),
        standardCode: '3.OA.7',
        prompt: `Mental Fluency! Compute ${a} × ${b} using friendly chunks.`,
        expression: `${a} × ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - b, ans + b, a + b], 4),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: a, cols: b },
        nextStepPrompt: a === 9 ? `Try (10 × ${b}) - ${b}!` : `Split ${a} into friendly parts.`,
        hint: `${a} × ${b} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Split Factor', explanation: `${a} = ${Math.floor(a / 2)} + ${Math.ceil(a / 2)}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: '10-Anchor', explanation: a === 9 ? `10×${b} - ${b} = ${ans}` : `5×${b} + ${a - 5}×${b}`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Doubles', explanation: a === 4 ? `Double ${b} twice!` : `Use known facts.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'distributive-forgot-second-part',
      };
    },
    detours: [distributiveDetour],
  },
  {
    id: 'g3-oa-5',
    title: 'Unknown in × or ÷ Equations',
    shortLabel: 'Missing Factor',
    standardCode: '3.OA.4',
    description: 'Determine the unknown whole number in equations like 8 × ? = 48 or 5 = [] ÷ 3.',
    tutorTip: 'Check whether the missing number is the TOTAL (product/dividend) or a FACTOR.',
    generateProblem: () => {
      const f1 = randInt(4, 9);
      const f2 = randInt(3, 8);
      const prod = f1 * f2;
      return {
        id: uid('prob'),
        standardCode: '3.OA.4',
        prompt: `Find the unknown number that makes the equation true:`,
        expression: `${f1} × ? = ${prod}`,
        answer: String(f2),
        choices: buildNumericChoices(f2, [prod - f1, f2 + 1, f2 - 1], 1),
        inputMode: 'number',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'number-bond'],
        visualData: { comparisonItems: { leftLabel: `${f1} × ?`, leftVal: prod, rightLabel: String(prod), rightVal: prod } },
        nextStepPrompt: `Divide ${prod} by ${f1}.`,
        hint: `${f1} × ${f2} = ${prod}.`,
        strategies: {
          SPLIT: { label: 'Inverse ÷', explanation: `${prod} ÷ ${f1} = ?`, transformedExpression: `${prod} ÷ ${f1}` },
          MAKE_10: { label: '5-Check', explanation: `Compare ${prod} to ${f1} × 5 = ${f1 * 5}.`, transformedExpression: `${f2}` },
          FRIENDLY_CHUNKS: { label: 'Fact Family', explanation: `${f1}, ${f2}, ${prod}.`, transformedExpression: `${f2}` },
        },
        diagnoseMisconception: () => 'distributive-forgot-second-part',
      };
    },
    detours: [distributiveDetour],
  },
  {
    id: 'g3-oa-6',
    title: '2-Step Word Problems (4 Ops)',
    shortLabel: '2-Step 4 Ops',
    standardCode: '3.OA.8 / 3.OA.9',
    description: 'Solve two-step word problems using the four operations and assess reasonableness.',
    tutorTip: 'Multiply/divide groups first, then add or subtract the extra!',
    generateProblem: () => {
      const packs = randInt(3, 6);
      const perPack = randInt(4, 8);
      const bonus = randInt(3, 9);
      const ans = packs * perPack + bonus;
      return {
        id: uid('prob'),
        standardCode: '3.OA.8',
        prompt: `You buy ${packs} packs of ${perPack} cards, plus ${bonus} single cards. How many cards total?`,
        expression: `(${packs} × ${perPack}) + ${bonus} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [packs * perPack, packs + perPack + bonus, ans - bonus], 5),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'array-grid'],
        visualData: { min: 0, max: ans + 5, start: 0, jumps: [packs * perPack, bonus] },
        nextStepPrompt: `Step 1: ${packs} × ${perPack} = ${packs * perPack}. Step 2: Add ${bonus}.`,
        hint: `${packs * perPack} + ${bonus} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Two Steps', explanation: `First ×, then +.`, transformedExpression: `${packs * perPack} + ${bonus}` },
          MAKE_10: { label: 'Estimate Check', explanation: `Roughly ${packs * perPack} + ${bonus}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Equal + Extra', explanation: `${packs} groups of ${perPack}, then +${bonus}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'distributive-forgot-second-part',
      };
    },
    detours: [distributiveDetour],
  },
];

const g3NbtNodes: CurriculumNode[] = [
  {
    id: 'g3-nbt-1',
    title: 'Round to Nearest 10',
    shortLabel: 'Round 10',
    standardCode: '3.NBT.1',
    description: 'Use place value and a number line to round whole numbers to the nearest 10.',
    tutorTip: 'Find the two benchmark tens on either side, then check the midpoint (5)!',
    generateProblem: () => {
      const tens = randInt(12, 68);
      const ones = randInt(1, 9);
      const n = tens * 10 + ones;
      const ans = ones >= 5 ? (tens + 1) * 10 : tens * 10;
      return {
        id: uid('prob'),
        standardCode: '3.NBT.1',
        prompt: `Round ${n} to the nearest 10! Which benchmark ten is closer?`,
        expression: `Round(${n}) → nearest 10`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ones >= 5 ? tens * 10 : (tens + 1) * 10, Math.round(n / 100) * 100, n], 10),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: tens * 10, max: (tens + 1) * 10, start: n, jumps: [ans - n] },
        nextStepPrompt: `Look at the ones digit (${ones}). Is it 5 or more?`,
        hint: `${n} is between ${tens * 10} and ${(tens + 1) * 10}. Since ones = ${ones}, it rounds to ${ans}.`,
        strategies: {
          SPLIT: { label: 'Two Benchmarks', explanation: `Between ${tens * 10} and ${(tens + 1) * 10}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: 'Midpoint 5', explanation: `${ones} ${ones >= 5 ? '≥' : '<'} 5.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Distance Check', explanation: `${Math.abs(ans - n)} away from ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'rounding-direction-error',
      };
    },
    detours: [],
  },
  {
    id: 'g3-nbt-2',
    title: 'Round to Nearest 100',
    shortLabel: 'Round 100',
    standardCode: '3.NBT.1',
    description: 'Round 3-digit numbers to the nearest 100 using midpoint 50.',
    tutorTip: 'Check the TENS digit (or last two digits vs 50) to decide which hundred is closer!',
    generateProblem: () => {
      const h = randInt(2, 8);
      const rem = randInt(12, 89);
      const n = h * 100 + rem;
      const ans = rem >= 50 ? (h + 1) * 100 : h * 100;
      return {
        id: uid('prob'),
        standardCode: '3.NBT.1',
        prompt: `Round ${n} to the nearest 100!`,
        expression: `Round(${n}) → nearest 100`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [rem >= 50 ? h * 100 : (h + 1) * 100, Math.round(n / 10) * 10, n], 100),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: h * 100, max: (h + 1) * 100, start: n, jumps: [ans - n] },
        nextStepPrompt: `Midpoint is ${h * 100 + 50}. Is ${n} above or below?`,
        hint: `${rem} ${rem >= 50 ? '≥ 50, round UP' : '< 50, round DOWN'} → ${ans}.`,
        strategies: {
          SPLIT: { label: 'Hundred Bounds', explanation: `Between ${h * 100} and ${(h + 1) * 100}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: 'Midpoint 50', explanation: `Compare ${rem} to 50.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Closest 100', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'rounding-direction-error',
      };
    },
    detours: [],
  },
  {
    id: 'g3-nbt-3',
    title: 'Add Within 1,000 (Place-Value Split)',
    shortLabel: 'Add ≤1000',
    standardCode: '3.NBT.2',
    description: 'Fluently add within 1,000 using place-value decomposition.',
    tutorTip: 'Add hundreds, tens, and ones separately, then recombine!',
    generateProblem: () => {
      const a = randInt(235, 568);
      const b = randInt(125, 389);
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: '3.NBT.2',
        prompt: `Add ${a} + ${b} by decomposing into hundreds, tens, and ones:`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 10, ans + 10, ans - 100], 100),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: {
          hundreds: Math.floor(a / 100),
          tens: Math.floor((a % 100) / 10),
          ones: a % 10,
          secondNumber: {
            hundreds: Math.floor(b / 100),
            tens: Math.floor((b % 100) / 10),
            ones: b % 10,
          },
        },
        nextStepPrompt: 'Combine hundreds + hundreds, tens + tens, ones + ones.',
        hint: `${a} + ${b} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'H + T + O', explanation: 'Split both numbers by place value.', transformedExpression: `${ans}` },
          MAKE_10: { label: 'Round & Adjust', explanation: 'Jump to nearest 100 first.', transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Open Line', explanation: `Start at ${a}, jump +${b}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'place-value-carry-error',
      };
    },
    detours: [],
  },
  {
    id: 'g3-nbt-4',
    title: 'Subtract Within 1,000 (Open Line)',
    shortLabel: 'Sub ≤1000',
    standardCode: '3.NBT.2',
    description: 'Subtract within 1,000 using counting up or friendly compensation.',
    tutorTip: 'Count UP from the smaller number to the larger number on an open number line!',
    generateProblem: () => {
      const a = randInt(505, 850);
      const b = randInt(185, 398);
      const ans = a - b;
      return {
        id: uid('prob'),
        standardCode: '3.NBT.2',
        prompt: `Find the difference ${a} - ${b} using an open number line or compensation!`,
        expression: `${a} - ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans + 10, ans - 10, ans + 100], 50),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: b - 10, max: a + 10, start: b, jumps: [Math.ceil(b / 100) * 100 - b, a - Math.ceil(b / 100) * 100] },
        nextStepPrompt: `Hop from ${b} up to the next hundred, then to ${a}.`,
        hint: `${a} - ${b} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Count Up', explanation: `From ${b} to ${a}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: 'Next 100', explanation: `Bridge through ${Math.ceil(b / 100) * 100}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Compensate', explanation: 'Shift both numbers equally.', transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'subtraction-borrow-flip',
      };
    },
    detours: [],
  },
  {
    id: 'g3-nbt-5',
    title: 'Multiply 1-Digit × Multiples of 10',
    shortLabel: 'n × 10s',
    standardCode: '3.NBT.3',
    description: 'Multiply 1-digit numbers by 10–90 (e.g., 9 × 80) using place value.',
    tutorTip: '9 × 8 tens = 72 tens = 720!',
    generateProblem: () => {
      const a = randInt(3, 9);
      const tens = randInt(2, 9);
      const b = tens * 10;
      const ans = a * b;
      return {
        id: uid('prob'),
        standardCode: '3.NBT.3',
        prompt: `Think of ${b} as ${tens} tens! Multiply ${a} × ${b}:`,
        expression: `${a} × ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a * tens, ans + 100, ans - 10], 20),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10'],
        visualData: { hundreds: Math.floor(ans / 100), tens: Math.floor((ans % 100) / 10), ones: 0 },
        nextStepPrompt: `Multiply ${a} × ${tens} = ${a * tens} tens, then × 10.`,
        hint: `${a} × ${tens} tens = ${a * tens} tens = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Factor Out 10', explanation: `${a} × (${tens} × 10) = (${a} × ${tens}) × 10.`, transformedExpression: `${a * tens} × 10` },
          MAKE_10: { label: 'Place Shift', explanation: 'Shift 1 place left (× 10).', transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Base Fact', explanation: `${a} × ${tens} = ${a * tens} → ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'forgot-trailing-zero',
      };
    },
    detours: [],
  },
  {
    id: 'g3-nbt-6',
    title: 'Estimate & Check Reasonableness',
    shortLabel: 'Estimate Sum',
    standardCode: '3.NBT.1 / 3.OA.8',
    description: 'Use rounding to the nearest 100 to estimate sums before calculating.',
    tutorTip: 'Rounding first catches silly calculation errors immediately.',
    generateProblem: () => {
      const a = randInt(2, 5) * 100 + randInt(10, 40);
      const b = randInt(2, 4) * 100 + randInt(60, 89);
      const estA = Math.floor(a / 100) * 100;
      const estB = (Math.floor(b / 100) + 1) * 100;
      const est = estA + estB;
      return {
        id: uid('prob'),
        standardCode: '3.NBT.1',
        prompt: `Estimate ${a} + ${b} by rounding each number to the nearest 100 first!`,
        expression: `~${a} + ~${b} ≈ ?`,
        answer: String(est),
        choices: buildNumericChoices(est, [est - 100, est + 100, est - 200], 200),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line'],
        visualData: { min: 0, max: est + 100, start: estA, jumps: [estB] },
        nextStepPrompt: `${a} → ${estA}, ${b} → ${estB}. Add ${estA} + ${estB}!`,
        hint: `${estA} + ${estB} = ${est}.`,
        strategies: {
          SPLIT: { label: 'Round Both', explanation: `${a}≈${estA}, ${b}≈${estB}.`, transformedExpression: `${estA} + ${estB}` },
          MAKE_10: { label: '100-Benchmarks', explanation: 'Add friendly hundreds.', transformedExpression: `${est}` },
          FRIENDLY_CHUNKS: { label: 'Quick Est', explanation: `${est}`, transformedExpression: `${est}` },
        },
        diagnoseMisconception: () => 'rounding-direction-error',
      };
    },
    detours: [],
  },
];

const g3NfNodes: CurriculumNode[] = [
  {
    id: 'g3-nf-1',
    title: 'Unit Fractions 1/b & a/b',
    shortLabel: 'Unit Fractions',
    standardCode: '3.NF.1',
    description: 'Understand 1/b as 1 part of b equal parts, and a/b as a parts of size 1/b.',
    tutorTip: 'Read 3/4 as "three one-fourth pieces"!',
    generateProblem: () => {
      const denom = pickRandom([3, 4, 6, 8]);
      const num = randInt(2, denom - 1);
      return {
        id: uid('prob'),
        standardCode: '3.NF.1',
        prompt: `The bar has ${denom} equal parts and ${num} parts are lit. What fraction is lit?`,
        expression: `${num} parts of 1/${denom} = ?`,
        answer: `${num}/${denom}`,
        choices: [`${num}/${denom}`, `${denom}/${num}`, `1/${denom}`, `${num}/${denom - num || 1}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: num, denominator: denom, shape: 'rectangle' },
        nextStepPrompt: `Numerator = lit parts (${num}), Denominator = total equal parts (${denom}).`,
        hint: `${num} parts of size 1/${denom} = ${num}/${denom}.`,
        strategies: {
          SPLIT: { label: 'Unit Sum', explanation: `${num} copies of 1/${denom}.`, transformedExpression: `${num}/${denom}` },
          MAKE_10: { label: 'Whole Check', explanation: `${denom}/${denom} = 1 whole.`, transformedExpression: `${num}/${denom}` },
          FRIENDLY_CHUNKS: { label: 'Lit / Total', explanation: `Top = lit, Bottom = total.`, transformedExpression: `${num}/${denom}` },
        },
        diagnoseMisconception: () => 'swapped-numerator-denominator',
      };
    },
    detours: [fractionCompareDetour],
  },
  {
    id: 'g3-nf-2',
    title: 'Fractions on the Number Line',
    shortLabel: 'Fraction Line',
    standardCode: '3.NF.2',
    description: 'Locate a/b on a number line from 0 to 1 by partitioning into b equal intervals.',
    tutorTip: 'Count the SPACES (jumps) from 0, not the tick marks!',
    generateProblem: () => {
      const denom = pickRandom([4, 6, 8]);
      const num = randInt(1, denom - 1);
      return {
        id: uid('prob'),
        standardCode: '3.NF.2b',
        prompt: `Starting at 0 on a 0-to-1 line split into ${denom} equal spaces, you hop ${num} spaces of 1/${denom}. Where do you land?`,
        expression: `0 + ${num} hops of 1/${denom} = ?`,
        answer: `${num}/${denom}`,
        choices: [`${num}/${denom}`, `${num + 1}/${denom}`, `1/${num}`, `${denom}/${num}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar', 'number-line'],
        visualData: { numerator: num, denominator: denom, shape: 'rectangle' },
        nextStepPrompt: `Each hop is 1/${denom}. After ${num} hops, you are at...`,
        hint: `${num} lengths of 1/${denom} from 0 lands at ${num}/${denom}.`,
        strategies: {
          SPLIT: { label: 'Count Spaces', explanation: `${num} equal intervals of 1/${denom}.`, transformedExpression: `${num}/${denom}` },
          MAKE_10: { label: 'Compare to 1/2', explanation: `Halfway is ${denom / 2}/${denom}.`, transformedExpression: `${num}/${denom}` },
          FRIENDLY_CHUNKS: { label: 'Hop 1/b', explanation: `Endpoint = ${num}/${denom}.`, transformedExpression: `${num}/${denom}` },
        },
        diagnoseMisconception: () => 'counted-ticks-not-spaces',
      };
    },
    detours: [fractionCompareDetour],
  },
  {
    id: 'g3-nf-3',
    title: 'Equivalent Fractions (1/2 = 2/4)',
    shortLabel: 'Equiv Fractions',
    standardCode: '3.NF.3a / 3.NF.3b',
    description: 'Recognize and generate simple equivalent fractions using visual models.',
    tutorTip: 'Doubling both numerator and denominator cuts each piece in half—the total shaded size stays identical!',
    generateProblem: () => {
      const pairs = [
        { a: '1/2', b: '2/4', num: 1, den: 2, choices: ['2/4', '1/4', '3/4', '2/3'] },
        { a: '1/2', b: '3/6', num: 1, den: 2, choices: ['3/6', '2/6', '1/6', '4/6'] },
        { a: '2/3', b: '4/6', num: 2, den: 3, choices: ['4/6', '2/6', '3/6', '5/6'] },
        { a: '3/4', b: '6/8', num: 3, den: 4, choices: ['6/8', '3/8', '4/8', '5/8'] },
      ];
      const item = pickRandom(pairs);
      return {
        id: uid('prob'),
        standardCode: '3.NF.3b',
        prompt: `Which fraction covers the EXACT same amount of the whole as ${item.a}?`,
        expression: `${item.a} = ?`,
        answer: item.b,
        choices: item.choices,
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: item.num, denominator: item.den, shape: 'rectangle' },
        nextStepPrompt: 'Split each piece into 2 smaller equal pieces!',
        hint: `Multiply top and bottom by 2: ${item.a} = ${item.b}.`,
        strategies: {
          SPLIT: { label: 'Subdivide ×2', explanation: 'Cut each piece in half.', transformedExpression: item.b },
          MAKE_10: { label: 'Same Size', explanation: 'Total shaded area is unchanged.', transformedExpression: item.b },
          FRIENDLY_CHUNKS: { label: 'Scale Top & Bot', explanation: `×2 on top and bottom.`, transformedExpression: item.b },
        },
        diagnoseMisconception: () => 'bigger-denominator-bigger-fraction',
      };
    },
    detours: [fractionCompareDetour],
  },
  {
    id: 'g3-nf-4',
    title: 'Whole Numbers as Fractions',
    shortLabel: 'Wholes = a/b',
    standardCode: '3.NF.3c',
    description: 'Express whole numbers as fractions (3 = 3/1, 4/4 = 1).',
    tutorTip: '4/4 means 4 pieces of 1/4, which fills 1 whole!',
    generateProblem: () => {
      const whole = randInt(2, 6);
      return {
        id: uid('prob'),
        standardCode: '3.NF.3c',
        prompt: `How do you write the whole number ${whole} as a fraction with denominator 1?`,
        expression: `${whole} = ?/1`,
        answer: `${whole}/1`,
        choices: [`${whole}/1`, `1/${whole}`, `${whole}/${whole}`, `${whole * 2}/1`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: whole, denominator: whole, shape: 'rectangle' },
        nextStepPrompt: `Each whole has size 1/1. You have ${whole} wholes!`,
        hint: `${whole} = ${whole}/1 (whereas ${whole}/${whole} = 1).`,
        strategies: {
          SPLIT: { label: 'Whole Units', explanation: `${whole} wholes of size 1/1.`, transformedExpression: `${whole}/1` },
          MAKE_10: { label: 'Division Link', explanation: `${whole} ÷ 1 = ${whole}.`, transformedExpression: `${whole}/1` },
          FRIENDLY_CHUNKS: { label: 'Over 1', explanation: `Any whole n = n/1.`, transformedExpression: `${whole}/1` },
        },
        diagnoseMisconception: () => 'bigger-denominator-bigger-fraction',
      };
    },
    detours: [fractionCompareDetour],
  },
  {
    id: 'g3-nf-5',
    title: 'Compare: Same Denominator',
    shortLabel: 'Same Denom',
    standardCode: '3.NF.3d',
    description: 'Compare two fractions with the same denominator (same-size pieces).',
    tutorTip: 'When denominators match, the pieces are the same size—just compare how many pieces!',
    generateProblem: () => {
      const denom = pickRandom([4, 6, 8]);
      const n1 = randInt(1, denom - 1);
      let n2 = randInt(1, denom - 1);
      if (n2 === n1) n2 = n1 === 1 ? 2 : n1 - 1;
      const sym = n1 > n2 ? '>' : '<';
      return {
        id: uid('prob'),
        standardCode: '3.NF.3d',
        prompt: `Both fractions have ${denom}ths (same-size pieces). Compare ${n1}/${denom} and ${n2}/${denom}:`,
        expression: `${n1}/${denom}  [ ? ]  ${n2}/${denom}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar', 'balance-scale'],
        visualData: { numerator: n1, denominator: denom, shape: 'rectangle' },
        nextStepPrompt: `Compare ${n1} pieces vs ${n2} pieces of size 1/${denom}.`,
        hint: `${n1}/${denom} ${sym} ${n2}/${denom}.`,
        strategies: {
          SPLIT: { label: 'Same Size Pieces', explanation: `Both use 1/${denom}.`, transformedExpression: `${n1} vs ${n2}` },
          MAKE_10: { label: 'Compare to Whole', explanation: `Closer to ${denom}/${denom} is bigger.`, transformedExpression: sym },
          FRIENDLY_CHUNKS: { label: 'More Pieces', explanation: `${Math.max(n1, n2)} > ${Math.min(n1, n2)}.`, transformedExpression: sym },
        },
        diagnoseMisconception: () => 'bigger-denominator-bigger-fraction',
      };
    },
    detours: [fractionCompareDetour],
  },
  {
    id: 'g3-nf-6',
    title: 'Compare: Same Numerator',
    shortLabel: 'Same Numer',
    standardCode: '3.NF.3d',
    description: 'Compare two fractions with the same numerator by reasoning about piece size.',
    tutorTip: 'Same number of pieces, so compare the SIZE of each piece (smaller denominator = larger piece)!',
    generateProblem: () => {
      const num = pickRandom([1, 2, 3]);
      const d1 = pickRandom([3, 4]);
      const d2 = pickRandom([6, 8]);
      return {
        id: uid('prob'),
        standardCode: '3.NF.3d',
        prompt: `Both have ${num} pieces! Compare piece sizes: ${num}/${d1} vs ${num}/${d2}`,
        expression: `${num}/${d1}  [ ? ]  ${num}/${d2}`,
        answer: '>',
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: num, denominator: d1, shape: 'rectangle' },
        nextStepPrompt: `Are ${d1}ths larger or smaller than ${d2}ths?`,
        hint: `Fewer cuts (${d1}) means BIGGER pieces, so ${num}/${d1} > ${num}/${d2}!`,
        strategies: {
          SPLIT: { label: 'Piece Size', explanation: `1/${d1} > 1/${d2}.`, transformedExpression: `${num}/${d1} > ${num}/${d2}` },
          MAKE_10: { label: 'Same Whole', explanation: `${d1} parts vs ${d2} parts of same whole.`, transformedExpression: '>' },
          FRIENDLY_CHUNKS: { label: 'Fewer Cuts = Bigger', explanation: `${d1} < ${d2} → larger pieces.`, transformedExpression: '>' },
        },
        diagnoseMisconception: () => 'bigger-denominator-bigger-fraction',
      };
    },
    detours: [fractionCompareDetour],
  },
];

const g3MdGNodes: CurriculumNode[] = [
  {
    id: 'g3-md-1',
    title: 'Elapsed Time in Minutes',
    shortLabel: 'Elapsed Time',
    standardCode: '3.MD.1',
    description: 'Tell time to the nearest minute and solve elapsed-time problems on a number line.',
    tutorTip: 'Jump to the next friendly hour or 10-minute mark on a time number line!',
    generateProblem: () => {
      const startMin = pickRandom([15, 20, 25]);
      const addMin = pickRandom([20, 25, 30]);
      const endMin = startMin + addMin;
      return {
        id: uid('prob'),
        standardCode: '3.MD.1',
        prompt: `Math Rush starts at 2:${startMin} and lasts ${addMin} minutes. What minute does it end at (2:__)?`,
        expression: `2:${startMin} + ${addMin} min = 2:?`,
        answer: String(endMin),
        choices: buildNumericChoices(endMin, [endMin + 10, endMin - 5, addMin], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'measurement-ruler'],
        visualData: { min: 0, max: 60, start: startMin, jumps: [addMin] },
        nextStepPrompt: `Start at ${startMin} minutes and jump +${addMin} minutes.`,
        hint: `${startMin} + ${addMin} = ${endMin} → 2:${endMin}.`,
        strategies: {
          SPLIT: { label: 'Jump by 10s', explanation: `Hop 10s from ${startMin}.`, transformedExpression: `${endMin}` },
          MAKE_10: { label: 'Friendly 30', explanation: 'Bridge through :30 if helpful.', transformedExpression: `${endMin}` },
          FRIENDLY_CHUNKS: { label: 'Add Minutes', explanation: `${startMin} + ${addMin} = ${endMin}.`, transformedExpression: `${endMin}` },
        },
        diagnoseMisconception: () => 'elapsed-time-hour-error',
      };
    },
    detours: [],
  },
  {
    id: 'g3-md-2',
    title: 'Liquid Volume (L) & Mass (g, kg)',
    shortLabel: 'Mass & Volume',
    standardCode: '3.MD.2',
    description: 'Solve one-step word problems involving masses (g, kg) and liquid volumes (L).',
    tutorTip: 'Look for equal-group or part-whole structure in measurement units.',
    generateProblem: () => {
      const beakers = randInt(4, 7);
      const litersEach = randInt(3, 6);
      const total = beakers * litersEach;
      return {
        id: uid('prob'),
        standardCode: '3.MD.2',
        prompt: `${beakers} identical tanks each hold ${litersEach} liters (L) of coolant. Total liters?`,
        expression: `${beakers} × ${litersEach} L = ? L`,
        answer: String(total),
        choices: buildNumericChoices(total, [beakers + litersEach, total - litersEach, total + litersEach], 5),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'number-line'],
        visualData: { rows: beakers, cols: litersEach },
        nextStepPrompt: `Multiply ${beakers} tanks × ${litersEach} L.`,
        hint: `${beakers} × ${litersEach} = ${total} L.`,
        strategies: {
          SPLIT: { label: 'Split Tanks', explanation: `${beakers} groups of ${litersEach}.`, transformedExpression: `${total}` },
          MAKE_10: { label: '5-Anchor', explanation: beakers >= 5 ? `5×${litersEach} + ${beakers - 5}×${litersEach}` : `${total}`, transformedExpression: `${total}` },
          FRIENDLY_CHUNKS: { label: `Skip by ${litersEach}`, explanation: `Total = ${total} L.`, transformedExpression: `${total}` },
        },
        diagnoseMisconception: () => 'distributive-forgot-second-part',
      };
    },
    detours: [distributiveDetour],
  },
  {
    id: 'g3-md-3',
    title: 'Scaled Bar Graphs',
    shortLabel: 'Scaled Graphs',
    standardCode: '3.MD.3',
    description: 'Solve one- and two-step problems using scaled bar graphs (each square = 5 or 10).',
    tutorTip: 'Always check the SCALE first (1 square = 5 items, not 1)!',
    generateProblem: () => {
      const scale = 5;
      const bars = randInt(3, 7);
      const total = bars * scale;
      return {
        id: uid('prob'),
        standardCode: '3.MD.3',
        prompt: `On a scaled graph where EACH square = ${scale} students, a bar has ${bars} squares. How many students?`,
        expression: `${bars} squares × ${scale} = ?`,
        answer: String(total),
        choices: buildNumericChoices(total, [bars, bars + scale, total + 5], 3),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: bars, cols: scale },
        nextStepPrompt: `Skip-count by ${scale}s for ${bars} squares.`,
        hint: `${bars} × ${scale} = ${total} students.`,
        strategies: {
          SPLIT: { label: 'Check Scale', explanation: `1 square = ${scale}.`, transformedExpression: `${bars} × ${scale}` },
          MAKE_10: { label: 'Pairs of 5 = 10', explanation: 'Every 2 squares = 10!', transformedExpression: `${total}` },
          FRIENDLY_CHUNKS: { label: 'Skip by 5s', explanation: `${total}`, transformedExpression: `${total}` },
        },
        diagnoseMisconception: () => 'ignored-graph-scale',
      };
    },
    detours: [],
  },
  {
    id: 'g3-md-4',
    title: 'Area via Tiling (L × W)',
    shortLabel: 'Area (L × W)',
    standardCode: '3.MD.5 / 3.MD.7b',
    description: 'Find the area of a rectangle by tiling unit squares and multiplying side lengths.',
    tutorTip: 'Area counts the unit squares INSIDE the rectangle (rows × columns).',
    generateProblem: () => {
      const l = randInt(4, 8);
      const w = randInt(3, 6);
      const area = l * w;
      return {
        id: uid('prob'),
        standardCode: '3.MD.7b',
        prompt: `Find the AREA (square units) of a rectangle that is ${w} units wide and ${l} units long:`,
        expression: `Area = ${w} × ${l} = ?`,
        answer: String(area),
        choices: buildNumericChoices(area, [2 * (l + w), l + w, area + l], 6),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Multiply rows (${w}) × columns (${l}).`,
        hint: `Area = ${w} × ${l} = ${area} square units.`,
        strategies: {
          SPLIT: { label: 'Tile Rows', explanation: `${w} rows of ${l} unit squares.`, transformedExpression: `${w} × ${l}` },
          MAKE_10: { label: '5-Split', explanation: l > 5 ? `${w}×5 + ${w}×${l - 5}` : `${area}`, transformedExpression: `${area}` },
          FRIENDLY_CHUNKS: { label: 'L × W', explanation: `${area} sq units.`, transformedExpression: `${area}` },
        },
        diagnoseMisconception: () => 'confused-perimeter-and-area',
      };
    },
    detours: [perimeterAreaDetour],
  },
  {
    id: 'g3-md-5',
    title: 'Additive Rectilinear Area',
    shortLabel: 'Split Area',
    standardCode: '3.MD.7d',
    description: 'Decompose rectilinear figures into non-overlapping rectangles and add their areas.',
    tutorTip: 'Slice L-shapes into two clean rectangles, find each L×W, then add!',
    generateProblem: () => {
      const a1 = randInt(3, 5) * randInt(3, 5);
      const a2 = randInt(2, 4) * randInt(2, 4);
      const total = a1 + a2;
      return {
        id: uid('prob'),
        standardCode: '3.MD.7d',
        prompt: `An L-shaped floor splits into Rectangle A (area ${a1} sq ft) and Rectangle B (area ${a2} sq ft). Total area?`,
        expression: `${a1} + ${a2} = ? sq ft`,
        answer: String(total),
        choices: buildNumericChoices(total, [a1 * a2, Math.abs(a1 - a2), total + 4], 5),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond'],
        visualData: { whole: total, partA: a1, partB: a2 },
        nextStepPrompt: `Add the two non-overlapping rectangle areas: ${a1} + ${a2}.`,
        hint: `${a1} + ${a2} = ${total} sq ft.`,
        strategies: {
          SPLIT: { label: 'Two Rectangles', explanation: `Area A (${a1}) + Area B (${a2}).`, transformedExpression: `${a1} + ${a2}` },
          MAKE_10: { label: 'Make Friendly 10', explanation: 'Combine tens and ones.', transformedExpression: `${total}` },
          FRIENDLY_CHUNKS: { label: 'Additive Area', explanation: `${total} sq ft.`, transformedExpression: `${total}` },
        },
        diagnoseMisconception: () => 'confused-perimeter-and-area',
      };
    },
    detours: [perimeterAreaDetour],
  },
  {
    id: 'g3-md-6',
    title: 'Perimeter vs. Area',
    shortLabel: 'Perimeter',
    standardCode: '3.MD.8',
    description: 'Find the perimeter of polygons and distinguish linear perimeter from square area.',
    tutorTip: 'Perimeter = fence around the outside (add all sides); Area = carpet inside (L × W).',
    generateProblem: () => {
      const l = randInt(5, 9);
      const w = randInt(2, 5);
      const perim = 2 * (l + w);
      return {
        id: uid('prob'),
        standardCode: '3.MD.8',
        prompt: `Find the PERIMETER (distance around the outside) of a ${l} × ${w} rectangle:`,
        expression: `P = ${l} + ${w} + ${l} + ${w} = ?`,
        answer: String(perim),
        choices: buildNumericChoices(perim, [l * w, l + w, perim + 2], 6),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Add all 4 sides: (${l} + ${w}) × 2.`,
        hint: `${l} + ${w} = ${l + w}, doubled = ${perim}.`,
        strategies: {
          SPLIT: { label: '2L + 2W', explanation: `${2 * l} + ${2 * w}.`, transformedExpression: `${2 * l} + ${2 * w}` },
          MAKE_10: { label: '(L+W) × 2', explanation: `Half perimeter = ${l + w}.`, transformedExpression: `${perim}` },
          FRIENDLY_CHUNKS: { label: 'Outside Rim', explanation: `Perimeter = ${perim}.`, transformedExpression: `${perim}` },
        },
        diagnoseMisconception: () => 'confused-perimeter-and-area',
      };
    },
    detours: [perimeterAreaDetour],
  },
  {
    id: 'g3-g-1',
    title: 'Quadrilaterals & Equal Area Parts',
    shortLabel: 'Quads & Area',
    standardCode: '3.G.1 / 3.G.2',
    description: 'Classify quadrilaterals (rhombuses, rectangles, squares) and express equal parts as unit fractions.',
    tutorTip: 'Every square is a rectangle AND a rhombus AND a quadrilateral!',
    generateProblem: () => {
      const parts = pickRandom([3, 4, 6, 8]);
      return {
        id: uid('prob'),
        standardCode: '3.G.2',
        prompt: `A rectangle is partitioned into ${parts} parts with EQUAL area. What fraction of the whole is 1 part?`,
        expression: `1 of ${parts} equal-area parts = ?`,
        answer: `1/${parts}`,
        choices: [`1/${parts}`, `${parts}/1`, `1/${parts - 1}`, `2/${parts}`],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: parts, shape: 'rectangle' },
        nextStepPrompt: `1 equal part out of ${parts} total equal parts.`,
        hint: `Each part has area 1/${parts} of the shape.`,
        strategies: {
          SPLIT: { label: 'Equal Areas', explanation: `${parts} equal parts.`, transformedExpression: `1/${parts}` },
          MAKE_10: { label: 'Whole = 1', explanation: `${parts} × (1/${parts}) = 1.`, transformedExpression: `1/${parts}` },
          FRIENDLY_CHUNKS: { label: 'Unit Fraction', explanation: `1/${parts}`, transformedExpression: `1/${parts}` },
        },
        diagnoseMisconception: () => 'bigger-denominator-bigger-fraction',
      };
    },
    detours: [fractionCompareDetour],
  },
];

export const grade3Curriculum: GradeCurriculum = {
  grade: '3',
  label: 'Grade 3',
  shortLabel: 'G3',
  isActive: true,
  statusNote: 'Active — MDE 3.OA, 3.NBT, 3.NF, 3.MD, 3.G',
  domains: [
    {
      id: '3.OA',
      code: '3.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Equal groups, distributive breakdown (7×8), unknown-factor division, and 2-step problems.',
      nodes: g3OaNodes,
    },
    {
      id: '3.NBT',
      code: '3.NBT',
      name: 'Number & Operations in Base Ten',
      description: 'Rounding to 10/100, ± within 1,000 via decomposition, and multiplying by multiples of 10.',
      nodes: g3NbtNodes,
    },
    {
      id: '3.NF',
      code: '3.NF',
      name: 'Fractions as Numbers',
      description: 'Unit fractions on number lines, equivalent fractions, and comparing same numerator/denominator.',
      nodes: g3NfNodes,
    },
    {
      id: '3.MD_G',
      code: '3.MD / 3.G',
      name: 'Measurement, Area, Perimeter & Geometry',
      description: 'Elapsed time, mass/volume, scaled graphs, tiling area, rectilinear split, perimeter vs area, and quadrilaterals.',
      nodes: g3MdGNodes,
    },
  ],
};
