import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const expandedFormDetour: DetourNode = {
  id: 'g2-detour-expanded',
  misconceptionId: 'place-value-zero-drop',
  title: 'Detour: Zero Holds the Place!',
  misconceptionLabel: 'Dropped zero placeholder or concatenated digits',
  description: 'Decompose 3-digit numbers into hundreds + tens + ones so every place keeps its true value.',
  standardCode: '2.NBT.1',
  generateProblem: () => {
    const h = randInt(2, 8);
    const o = randInt(1, 9);
    const val = h * 100 + o;
    return {
      id: uid('prob'),
      standardCode: '2.NBT.1',
      prompt: `Careful! There are 0 tens. What number is ${h} hundreds + 0 tens + ${o} ones?`,
      expression: `${h * 100} + 0 + ${o} = ?`,
      answer: String(val),
      choices: [String(val), `${h}${o}`, `${h * 10 + o}`, `${h}00${o}`],
      inputMode: 'choice',
      visualModel: 'base-10',
      alternateVisuals: ['base-10'],
      visualData: { hundreds: h, tens: 0, ones: o },
      nextStepPrompt: 'Keep the 0 in the tens place!',
      hint: `${h} hundreds = ${h * 100}, plus ${o} ones = ${val} (not ${h}${o}!).`,
      strategies: {
        SPLIT: { label: 'H + T + O', explanation: `${h * 100} + 00 + ${o}.`, transformedExpression: `${val}` },
        MAKE_10: { label: '3-Digit Frame', explanation: 'Hundreds always need 3 digits.', transformedExpression: `${val}` },
        FRIENDLY_CHUNKS: { label: 'Zero Guard', explanation: '0 tens holds the middle spot.', transformedExpression: `${val}` },
      },
    };
  },
};

const arrayRowColDetour: DetourNode = {
  id: 'g2-detour-array',
  misconceptionId: 'counted-only-perimeter',
  title: 'Detour: Equal Rows Inside the Array',
  misconceptionLabel: 'Miscounted rows or added rows + columns instead of equal groups',
  description: 'Skip-count by the size of each row to find the total objects in a rectangular array.',
  standardCode: '2.OA.4',
  generateProblem: () => {
    const rows = randInt(2, 4);
    const cols = randInt(3, 5);
    const total = rows * cols;
    return {
      id: uid('prob'),
      standardCode: '2.OA.4',
      prompt: `There are ${rows} rows with ${cols} dots in EACH row. Add ${Array(rows).fill(cols).join(' + ')}!`,
      expression: `${Array(rows).fill(cols).join(' + ')} = ?`,
      answer: String(total),
      choices: buildNumericChoices(total, [rows + cols, total + cols, total - 1], 2),
      inputMode: 'choice',
      visualModel: 'array-grid',
      alternateVisuals: ['array-grid'],
      visualData: { rows, cols },
      nextStepPrompt: `Skip-count by ${cols}s, ${rows} times!`,
      hint: `${rows} groups of ${cols} = ${total}.`,
      strategies: {
        SPLIT: { label: 'Row by Row', explanation: `${rows} rows of ${cols}.`, transformedExpression: Array(rows).fill(cols).join(' + ') },
        MAKE_10: { label: 'Group to 10', explanation: 'Look for 10s inside the grid.', transformedExpression: `${total}` },
        FRIENDLY_CHUNKS: { label: `Skip by ${cols}s`, explanation: Array.from({ length: rows }, (_, i) => (i + 1) * cols).join(', '), transformedExpression: `${total}` },
      },
    };
  },
};

const g2OaNodes: CurriculumNode[] = [
  {
    id: 'g2-oa-1',
    title: 'Doubles & Near-Doubles ≤20',
    shortLabel: 'Near-Doubles',
    standardCode: '2.OA.2',
    description: 'Build fluency within 20 using doubles + 1 or doubles - 1 (e.g., 6 + 7 = 6 + 6 + 1).',
    tutorTip: 'Greg Tang trick: Spot consecutive numbers like 7 + 8 → double 7 + 1 = 15!',
    generateProblem: () => {
      const n = randInt(5, 9);
      const ans = n + (n + 1);
      return {
        id: uid('prob'),
        standardCode: '2.OA.2',
        prompt: `Use Near-Doubles! Turn ${n} + ${n + 1} into a double plus 1.`,
        expression: `${n} + ${n + 1} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [n * 2, ans + 1, ans - 1], 5),
        inputMode: 'number',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a: n, b: n + 1, target: 20 },
        nextStepPrompt: `Split ${n + 1} into ${n} + 1, then double ${n}!`,
        hint: `${n} + ${n} = ${n * 2}, plus 1 = ${ans}.`,
        strategies: {
          SPLIT: { label: `Split ${n + 1}`, explanation: `${n + 1} = ${n} + 1.`, transformedExpression: `(${n} + ${n}) + 1` },
          MAKE_10: { label: 'Make 10 Check', explanation: `Also ${10} + ${ans - 10}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: `Double ${n} + 1`, explanation: `${n * 2} + 1 = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'near-double-off-by-one',
      };
    },
    detours: [arrayRowColDetour],
  },
  {
    id: 'g2-oa-2',
    title: 'Compensation Within 20 (9 + n)',
    shortLabel: 'Compensate',
    standardCode: '2.OA.2',
    description: 'Shift 1 from one addend to turn 9 into 10 (e.g., 9 + 6 = 10 + 5 = 15).',
    tutorTip: 'Give 1 to 9 to make 10, and take 1 from the other number!',
    generateProblem: () => {
      const a = pickRandom([8, 9]);
      const give = 10 - a;
      const b = randInt(4, 8);
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: '2.OA.2',
        prompt: `Compensate! Give ${give} to ${a} to make 10, and subtract ${give} from ${b}.`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [10 + b, ans - 1, ans + 1], 10),
        inputMode: 'number',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-line'],
        visualData: { a, b, target: 20 },
        nextStepPrompt: `10 + ${b - give} = ?`,
        hint: `${a} + ${b} = 10 + ${b - give} = ${ans}.`,
        strategies: {
          SPLIT: { label: `Shift ${give}`, explanation: `Take ${give} from ${b} → ${b - give}.`, transformedExpression: `(${a} + ${give}) + ${b - give}` },
          MAKE_10: { label: 'Make 10', explanation: `10 + ${b - give} = ${ans}.`, transformedExpression: `10 + ${b - give} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Keep Sum Same', explanation: 'Adding 1 & subtracting 1 keeps total equal.', transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'forgot-to-reduce-second-addend',
      };
    },
    detours: [],
  },
  {
    id: 'g2-oa-3',
    title: '2-Step Word Problems Within 100',
    shortLabel: '2-Step Stories',
    standardCode: '2.OA.1',
    description: 'Solve two-step addition and subtraction word problems within 100.',
    tutorTip: 'Break the story into Step 1 and Step 2 using a number line or number bond.',
    generateProblem: () => {
      const start = randInt(25, 45);
      const gain = randInt(12, 20);
      const lose = randInt(5, 11);
      const ans = start + gain - lose;
      return {
        id: uid('prob'),
        standardCode: '2.OA.1',
        prompt: `You had ${start} points, earned ${gain} more, then spent ${lose} points. How many points now?`,
        expression: `${start} + ${gain} - ${lose} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [start + gain + lose, start + gain, ans + 10], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: start - 5, max: start + gain + 5, start, jumps: [gain, -lose] },
        nextStepPrompt: `Step 1: ${start} + ${gain} = ${start + gain}. Step 2: Subtract ${lose}.`,
        hint: `${start} + ${gain} = ${start + gain}, then ${start + gain} - ${lose} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Two Steps', explanation: `First +${gain}, then -${lose}.`, transformedExpression: `(${start} + ${gain}) - ${lose}` },
          MAKE_10: { label: 'Net Change', explanation: `${gain} - ${lose} = +${gain - lose}.`, transformedExpression: `${start} + ${gain - lose} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Friendly Tens', explanation: 'Add tens then ones.', transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'stopped-after-step-one',
      };
    },
    detours: [],
  },
  {
    id: 'g2-oa-4',
    title: 'Even vs. Odd & Equal Addends',
    shortLabel: 'Even & Odd',
    standardCode: '2.OA.3',
    description: 'Determine whether a group (up to 20) is odd or even by pairing; write even numbers as doubles.',
    tutorTip: 'Even numbers always split into two equal whole teams (n + n)!',
    generateProblem: () => {
      const half = randInt(3, 9);
      const isEven = randInt(0, 1) === 1;
      const n = isEven ? half * 2 : half * 2 + 1;
      return {
        id: uid('prob'),
        standardCode: '2.OA.3',
        prompt: `Can ${n} dots be paired up into 2s with ZERO leftovers? Is ${n} EVEN or ODD?`,
        expression: `${n} → EVEN or ODD?`,
        answer: isEven ? 'EVEN' : 'ODD',
        choices: ['EVEN', 'ODD'],
        inputMode: 'choice',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a: half, b: isEven ? half : half + 1, target: 20 },
        nextStepPrompt: `Check if ${n} = equal + equal (${half} + ${half} = ${half * 2}).`,
        hint: isEven ? `${n} = ${half} + ${half} (no leftover → EVEN).` : `${n} = ${half} + ${half} + 1 (1 leftover → ODD).`,
        strategies: {
          SPLIT: { label: 'Pair by 2s', explanation: `Make ${half} pairs of 2.`, transformedExpression: isEven ? `${half} + ${half}` : `${half} + ${half} + 1` },
          MAKE_10: { label: 'Ones Digit Check', explanation: 'Ends in 0,2,4,6,8 = Even; 1,3,5,7,9 = Odd.', transformedExpression: isEven ? 'EVEN' : 'ODD' },
          FRIENDLY_CHUNKS: { label: 'Equal Teams', explanation: 'Can 2 teams tie?', transformedExpression: isEven ? 'EVEN' : 'ODD' },
        },
        diagnoseMisconception: () => 'even-odd-digit-confusion',
      };
    },
    detours: [],
  },
  {
    id: 'g2-oa-5',
    title: 'Rectangular Arrays (Up to 5×5)',
    shortLabel: 'Arrays ≤5×5',
    standardCode: '2.OA.4',
    description: 'Find the total objects in a rectangular array (up to 5 rows × 5 columns) using equal addends.',
    tutorTip: 'This is the direct bridge to Grade 3 multiplication!',
    generateProblem: () => {
      const rows = randInt(2, 5);
      const cols = randInt(2, 5);
      const total = rows * cols;
      return {
        id: uid('prob'),
        standardCode: '2.OA.4',
        prompt: `How many total tiles are in this ${rows} × ${cols} array? (${rows} rows of ${cols})`,
        expression: `${Array(rows).fill(cols).join(' + ')} = ?`,
        answer: String(total),
        choices: buildNumericChoices(total, [rows + cols, total + cols, total - cols], 2),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows, cols },
        nextStepPrompt: `Skip-count by ${cols}s across ${rows} rows!`,
        hint: `${rows} rows of ${cols} = ${total}.`,
        strategies: {
          SPLIT: { label: 'Split Rows', explanation: `Break ${rows} rows into smaller chunks.`, transformedExpression: Array(rows).fill(cols).join(' + ') },
          MAKE_10: { label: 'Spot 10s', explanation: cols === 5 ? `2 rows of 5 = 10!` : `Group rows near 10.`, transformedExpression: `${total}` },
          FRIENDLY_CHUNKS: { label: `Skip by ${cols}`, explanation: Array.from({ length: rows }, (_, i) => (i + 1) * cols).join(', '), transformedExpression: `${total}` },
        },
        diagnoseMisconception: (w) => (Number(w) === rows + cols ? 'counted-only-perimeter' : 'array-skip-count-error'),
      };
    },
    detours: [arrayRowColDetour],
  },
  {
    id: 'g2-oa-6',
    title: 'Write Array Equal-Addend Equations',
    shortLabel: 'Array Equations',
    standardCode: '2.OA.4',
    description: 'Express the total of a rectangular array as a sum of equal addends.',
    tutorTip: 'Show that 3 rows of 4 (4+4+4) and 4 columns of 3 (3+3+3+3) give the same total!',
    generateProblem: () => {
      const rows = randInt(3, 4);
      const cols = randInt(3, 5);
      const eq = Array(rows).fill(cols).join(' + ');
      return {
        id: uid('prob'),
        standardCode: '2.OA.4',
        prompt: `Which equal-addend equation matches ${rows} rows with ${cols} tiles in each row?`,
        expression: `${rows} rows of ${cols} = ?`,
        answer: eq,
        choices: [
          eq,
          `${rows} + ${cols}`,
          Array(cols).fill(rows + 1).join(' + '),
          `${rows * cols} + ${rows}`,
        ],
        inputMode: 'choice',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows, cols },
        nextStepPrompt: `Add ${cols} once for each of the ${rows} rows.`,
        hint: `${rows} rows of ${cols} = ${eq}.`,
        strategies: {
          SPLIT: { label: 'Count Rows', explanation: `${rows} rows, each has ${cols}.`, transformedExpression: eq },
          MAKE_10: { label: 'Total Check', explanation: `Sum = ${rows * cols}.`, transformedExpression: eq },
          FRIENDLY_CHUNKS: { label: 'Equal Groups', explanation: `Repeat ${cols} ${rows} times.`, transformedExpression: eq },
        },
        diagnoseMisconception: () => 'counted-only-perimeter',
      };
    },
    detours: [arrayRowColDetour],
  },
];

const g2NbtNodes: CurriculumNode[] = [
  {
    id: 'g2-nbt-1',
    title: '3-Digit Place Value & Expanded Form',
    shortLabel: 'H-T-O ≤1000',
    standardCode: '2.NBT.1 / 2.NBT.3',
    description: 'Understand 3-digit numbers as hundreds, tens, and ones (e.g., 706 = 700 + 0 + 6).',
    tutorTip: 'Watch out for 0 in the tens place (like 407 or 706)!',
    generateProblem: () => {
      const h = randInt(2, 8);
      const t = pickRandom([0, randInt(1, 9)]);
      const o = randInt(1, 9);
      const val = h * 100 + t * 10 + o;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.3',
        prompt: `Build the 3-digit number from expanded form:`,
        expression: `${h * 100} + ${t * 10} + ${o} = ?`,
        answer: String(val),
        choices: buildNumericChoices(val, [h * 10 + o, h * 100 + o * 10 + t, val + 10], 100),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10'],
        visualData: { hundreds: h, tens: t, ones: o },
        nextStepPrompt: `Combine ${h} hundreds, ${t} tens, and ${o} ones.`,
        hint: `${h * 100} + ${t * 10} + ${o} = ${val}.`,
        strategies: {
          SPLIT: { label: 'H | T | O', explanation: `${h} hundreds, ${t} tens, ${o} ones.`, transformedExpression: `${val}` },
          MAKE_10: { label: '10 Tens = 100', explanation: 'Each flat is 100.', transformedExpression: `${val}` },
          FRIENDLY_CHUNKS: { label: 'Place Value', explanation: `Standard form is ${val}.`, transformedExpression: `${val}` },
        },
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
  {
    id: 'g2-nbt-2',
    title: 'Skip-Count by 5s, 10s, 100s',
    shortLabel: 'Skip ≤1000',
    standardCode: '2.NBT.2',
    description: 'Count within 1,000 by 5s, 10s, and 100s.',
    tutorTip: 'Ask which place value digit changes when skip-counting by 10s vs 100s.',
    generateProblem: () => {
      const step = pickRandom([5, 10, 100]);
      const start = step === 100 ? randInt(2, 6) * 100 + randInt(1, 8) * 10 : randInt(20, 60) * 5;
      const ans = start + step;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.2',
        prompt: `Skip-counting by ${step}s: what number comes next?`,
        expression: `${start - step}, ${start}, ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [start + 1, start + 10, start + 100], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: start - step, max: ans + step, start, jumps: [step] },
        nextStepPrompt: `Jump +${step} from ${start}.`,
        hint: `${start} + ${step} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Place Shift', explanation: step === 100 ? 'Hundreds +1' : step === 10 ? 'Tens +1' : 'Ones +5', transformedExpression: `${ans}` },
          MAKE_10: { label: 'Benchmark', explanation: 'Watch for decade/century crossings.', transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: `Jump +${step}`, explanation: `${start} + ${step} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
  {
    id: 'g2-nbt-3',
    title: 'Compare 3-Digit Numbers',
    shortLabel: 'Compare ≤999',
    standardCode: '2.NBT.4',
    description: 'Compare two 3-digit numbers using >, =, and < based on hundreds, tens, and ones.',
    tutorTip: 'Compare hundreds first! Only look at tens if hundreds are tied.',
    generateProblem: () => {
      const h1 = randInt(2, 8);
      const h2 = pickRandom([h1, h1 + 1, h1 - 1]);
      const a = h1 * 100 + randInt(10, 95);
      const b = h2 * 100 + randInt(10, 95);
      const sym = a > b ? '>' : a < b ? '<' : '=';
      return {
        id: uid('prob'),
        standardCode: '2.NBT.4',
        prompt: `Compare ${a} and ${b}. Start with the HUNDREDS place!`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'base-10'],
        visualData: { comparisonItems: { leftLabel: String(a), leftVal: a, rightLabel: String(b), rightVal: b } },
        nextStepPrompt: 'Compare hundreds first, then tens, then ones.',
        hint: `${a} ${sym} ${b}.`,
        strategies: {
          SPLIT: { label: 'Hundreds First', explanation: `${h1 * 100} vs ${h2 * 100}.`, transformedExpression: `${a} ${sym} ${b}` },
          MAKE_10: { label: 'Tie-Breaker', explanation: h1 === h2 ? 'Hundreds tied → check tens!' : 'Hundreds decide it!', transformedExpression: `${a} ${sym} ${b}` },
          FRIENDLY_CHUNKS: { label: 'Scale Balance', explanation: 'Larger value tips down.', transformedExpression: `${a} ${sym} ${b}` },
        },
        diagnoseMisconception: () => 'compared-ones-instead-of-hundreds',
      };
    },
    detours: [],
  },
  {
    id: 'g2-nbt-4',
    title: 'Fluent Add ≤100 (Split & Jump)',
    shortLabel: 'Add ≤100',
    standardCode: '2.NBT.5',
    description: 'Fluently add within 100 using place-value decomposition and open number lines.',
    tutorTip: 'Add tens to tens, ones to ones, OR jump by tens then ones on the number line!',
    generateProblem: () => {
      const a = randInt(24, 58);
      const b = randInt(15, 38);
      const ans = a + b;
      const tA = Math.floor(a / 10) * 10;
      const oA = a % 10;
      const tB = Math.floor(b / 10) * 10;
      const oB = b % 10;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.5',
        prompt: `Add ${a} + ${b} by splitting into tens and ones (no rote carrying!).`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 10, ans + 10, ans - 1], 20),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: a - 2, max: ans + 5, start: a, jumps: [tB, oB] },
        nextStepPrompt: `Add tens (${tA} + ${tB} = ${tA + tB}) + ones (${oA} + ${oB} = ${oA + oB}).`,
        hint: `${tA + tB} + ${oA + oB} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Expanded Split', explanation: `(${tA}+${tB}) + (${oA}+${oB}).`, transformedExpression: `${tA + tB} + ${oA + oB}` },
          MAKE_10: { label: 'Next Decade', explanation: `Jump from ${a} to next 10 first.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Open Line Jumps', explanation: `${a} + ${tB} = ${a + tB}, + ${oB} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'forgot-regrouped-ten',
      };
    },
    detours: [],
  },
  {
    id: 'g2-nbt-5',
    title: 'Add Within 1,000 (Expanded Form)',
    shortLabel: 'Add ≤1000',
    standardCode: '2.NBT.7',
    description: 'Add 3-digit numbers within 1,000 by decomposing hundreds, tens, and ones.',
    tutorTip: 'Add hundreds + hundreds, tens + tens, ones + ones, then recombine!',
    generateProblem: () => {
      const h1 = randInt(1, 4);
      const t1 = randInt(2, 6);
      const o1 = randInt(3, 8);
      const h2 = randInt(1, 4);
      const t2 = randInt(2, 5);
      const o2 = randInt(2, 7);
      const a = h1 * 100 + t1 * 10 + o1;
      const b = h2 * 100 + t2 * 10 + o2;
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.7',
        prompt: `Decompose by place value to add ${a} + ${b}:`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 10, ans + 10, ans - 100], 100),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: { hundreds: h1, tens: t1, ones: o1, secondNumber: { hundreds: h2, tens: t2, ones: o2 } },
        nextStepPrompt: `Hundreds: ${(h1 + h2) * 100}. Tens: ${(t1 + t2) * 10}. Ones: ${o1 + o2}.`,
        hint: `${(h1 + h2) * 100} + ${(t1 + t2) * 10} + ${o1 + o2} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'H + T + O', explanation: `${(h1 + h2) * 100} + ${(t1 + t2) * 10} + ${o1 + o2}.`, transformedExpression: `${(h1 + h2) * 100} + ${(t1 + t2) * 10} + ${o1 + o2}` },
          MAKE_10: { label: 'Compose 10/100', explanation: 'Bundle any 10 ones into 1 ten, or 10 tens into 100.', transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Open Number Line', explanation: `${a} + ${h2 * 100} + ${t2 * 10} + ${o2}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
  {
    id: 'g2-nbt-6',
    title: 'Subtract ≤1,000 (Open Number Line)',
    shortLabel: 'Sub ≤1000',
    standardCode: '2.NBT.7',
    description: 'Subtract within 1,000 using open number line jumps or compensation (e.g. 400 - 198).',
    tutorTip: 'For numbers near 100 (like 198), subtract 200 and add 2 back!',
    generateProblem: () => {
      const h = randInt(3, 7);
      const a = h * 100 + randInt(10, 45);
      const subH = randInt(1, h - 1);
      const b = subH * 100 - randInt(2, 5); // e.g., 197, 296
      const ans = a - b;
      const friendlyB = subH * 100;
      const adjust = friendlyB - b;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.7',
        prompt: `Use Friendly Compensation! ${b} is just ${adjust} away from ${friendlyB}.`,
        expression: `${a} - ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a - friendlyB, ans - adjust, ans + 10], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: ans - 20, max: a + 20, start: a, jumps: [-friendlyB, adjust] },
        nextStepPrompt: `Subtract ${friendlyB} first (${a - friendlyB}), then add back ${adjust}!`,
        hint: `${a} - ${friendlyB} = ${a - friendlyB}, plus ${adjust} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Jump Back', explanation: `Subtract ${friendlyB}, then adjust.`, transformedExpression: `${a} - ${friendlyB} + ${adjust}` },
          MAKE_10: { label: `Benchmark ${friendlyB}`, explanation: `Round ${b} up to ${friendlyB}.`, transformedExpression: `${a - friendlyB} + ${adjust} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Count Up', explanation: `From ${b} to ${friendlyB} (+${adjust}) to ${a}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'compensation-direction-error',
      };
    },
    detours: [],
  },
  {
    id: 'g2-nbt-7',
    title: 'Mentally ±10 or ±100 (100–900)',
    shortLabel: '±10 / ±100',
    standardCode: '2.NBT.8',
    description: 'Mentally add or subtract 10 or 100 to any 3-digit number.',
    tutorTip: 'Only the hundreds or tens digit changes by 1!',
    generateProblem: () => {
      const base = randInt(2, 7) * 100 + randInt(2, 7) * 10 + randInt(1, 9);
      const delta = pickRandom([10, -10, 100, -100]);
      const ans = base + delta;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.8',
        prompt: `Mental Math! Find ${base} ${delta > 0 ? `+ ${delta}` : `- ${Math.abs(delta)}`}:`,
        expression: `${base} ${delta > 0 ? '+' : '-'} ${Math.abs(delta)} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [base + (delta > 0 ? -10 : 10), base + (Math.abs(delta) === 100 ? 10 : 100), ans + 1], 50),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: { hundreds: Math.floor(base / 100), tens: Math.floor((base % 100) / 10), ones: base % 10 },
        nextStepPrompt: `Change ONLY the ${Math.abs(delta) === 100 ? 'hundreds' : 'tens'} digit!`,
        hint: `${base} ${delta > 0 ? '+' : '-'} ${Math.abs(delta)} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Target Place', explanation: `Only ${Math.abs(delta) === 100 ? 'H' : 'T'} changes.`, transformedExpression: `${ans}` },
          MAKE_10: { label: 'Place Shift', explanation: `${delta > 0 ? 'Add' : 'Remove'} 1 block.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Mental Hop', explanation: `${ans}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'wrong-place-value-shifted',
      };
    },
    detours: [],
  },
];

const g2MdGNodes: CurriculumNode[] = [
  {
    id: 'g2-md-1',
    title: 'Standard Units (in, ft, cm, m)',
    shortLabel: 'Units (in/cm)',
    standardCode: '2.MD.2 / 2.MD.3',
    description: 'Understand how unit size relates to measurement count (smaller units = more iterations).',
    tutorTip: 'Since 1 cm is smaller than 1 inch, it takes MORE centimeters than inches to measure the same object.',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: '2.MD.2',
        prompt: 'A keyboard is measured in INCHES and in CENTIMETERS. Which unit gives a LARGER number?',
        expression: 'Inches vs Centimeters',
        answer: 'Centimeters (smaller unit)',
        choices: ['Centimeters (smaller unit)', 'Inches (larger unit)', 'Both give the exact same number'],
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'ruler', lengthValue: 10, secondLengthValue: 4, unit: 'cm' },
        nextStepPrompt: 'Smaller units take MORE copies to cover the same length!',
        hint: '1 cm < 1 inch, so you need MORE centimeters.',
        strategies: {
          SPLIT: { label: 'Unit Size', explanation: 'Smaller unit → larger count.', transformedExpression: 'cm < in → more cm' },
          MAKE_10: { label: 'Benchmark', explanation: '1 in ≈ 2.5 cm.', transformedExpression: 'Centimeters (smaller unit)' },
          FRIENDLY_CHUNKS: { label: 'Visual Check', explanation: 'Count the smaller ticks.', transformedExpression: 'Centimeters (smaller unit)' },
        },
        diagnoseMisconception: () => 'bigger-unit-bigger-number-trap',
      };
    },
    detours: [],
  },
  {
    id: 'g2-md-2',
    title: 'Length Difference Problems',
    shortLabel: 'Length Diff',
    standardCode: '2.MD.4 / 2.MD.5',
    description: 'Measure and compute how much longer one object is than another in standard units.',
    tutorTip: 'Use an open number line to find the gap between two lengths!',
    generateProblem: () => {
      const a = randInt(28, 52);
      const b = randInt(12, 24);
      const diff = a - b;
      const unit = pickRandom(['cm', 'in'] as const);
      return {
        id: uid('prob'),
        standardCode: '2.MD.4',
        prompt: `Cable A is ${a} ${unit}. Cable B is ${b} ${unit}. How much longer is Cable A?`,
        expression: `${a} ${unit} - ${b} ${unit} = ?`,
        answer: String(diff),
        choices: buildNumericChoices(diff, [a + b, diff + 10, diff - 1], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'measurement-ruler'],
        visualData: { min: b - 2, max: a + 2, start: b, jumps: [diff] },
        nextStepPrompt: `Find the distance from ${b} to ${a}.`,
        hint: `${b} + ${diff} = ${a}, so ${diff} ${unit} longer.`,
        strategies: {
          SPLIT: { label: 'Subtract T & O', explanation: `(${a} - ${b}).`, transformedExpression: `${diff} ${unit}` },
          MAKE_10: { label: 'Bridge to 10', explanation: `Jump from ${b} to next 10, then to ${a}.`, transformedExpression: `${diff}` },
          FRIENDLY_CHUNKS: { label: 'Count Up', explanation: `${b} → ${a} is +${diff}.`, transformedExpression: `${diff}` },
        },
        diagnoseMisconception: () => 'added-instead-of-compared',
      };
    },
    detours: [],
  },
  {
    id: 'g2-md-3',
    title: 'Time to Nearest 5 Minutes',
    shortLabel: 'Time (5 min)',
    standardCode: '2.MD.7',
    description: 'Tell and write time from analog and digital clocks to the nearest 5 minutes.',
    tutorTip: 'Skip-count by 5s around the clock face for the minute hand!',
    generateProblem: () => {
      const hour = randInt(1, 12);
      const minStep = pickRandom([1, 2, 3, 4, 5, 7, 8, 9, 10, 11]);
      const minute = minStep * 5;
      const minStr = minute < 10 ? `0${minute}` : String(minute);
      const ans = `${hour}:${minStr}`;
      return {
        id: uid('prob'),
        standardCode: '2.MD.7',
        prompt: `Skip-count by 5s for the minute hand! What time is shown?`,
        expression: `Clock = ?`,
        answer: ans,
        choices: [
          ans,
          `${hour}:${minStep < 10 ? '0' + minStep : minStep}`,
          `${minStep}:${hour < 10 ? '0' + hour : hour}`,
          `${hour === 12 ? 1 : hour + 1}:${minStr}`,
        ],
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'clock', hour, minute },
        nextStepPrompt: `Hour is ${hour}. Minute hand at ${minStep} → ${minStep} × 5 = ${minute}.`,
        hint: `Skip-count by 5s to ${minStep}: ${ans}.`,
        strategies: {
          SPLIT: { label: 'Hour : Min', explanation: `Hour = ${hour}, Min = ${minStr}.`, transformedExpression: ans },
          MAKE_10: { label: 'Quarter Anchors', explanation: '3 = :15, 6 = :30, 9 = :45.', transformedExpression: ans },
          FRIENDLY_CHUNKS: { label: 'Skip by 5s', explanation: `${minStep} × 5 = ${minute}.`, transformedExpression: ans },
        },
        diagnoseMisconception: () => 'read-minute-hand-as-ones',
      };
    },
    detours: [],
  },
  {
    id: 'g2-md-4',
    title: 'Money Word Problems ($, ¢)',
    shortLabel: 'Money ($, ¢)',
    standardCode: '2.MD.8',
    description: 'Solve word problems involving quarters, dimes, nickels, and pennies using ¢ and $.',
    tutorTip: 'Group quarters (25¢) and dimes (10¢) first to make friendly 50¢ or $1.00 benchmarks!',
    generateProblem: () => {
      const quarters = randInt(1, 3);
      const dimes = randInt(1, 3);
      const pennies = randInt(1, 4);
      const totalCents = quarters * 25 + dimes * 10 + pennies;
      const coins: Array<'quarter' | 'dime' | 'penny'> = [
        ...Array(quarters).fill('quarter'),
        ...Array(dimes).fill('dime'),
        ...Array(pennies).fill('penny'),
      ];
      return {
        id: uid('prob'),
        standardCode: '2.MD.8',
        prompt: `You have ${quarters} quarter(s), ${dimes} dime(s), and ${pennies} penny/pennies. How many cents (¢) total?`,
        expression: `${quarters * 25}¢ + ${dimes * 10}¢ + ${pennies}¢ = ?¢`,
        answer: String(totalCents),
        choices: buildNumericChoices(totalCents, [quarters + dimes + pennies, totalCents + 10, totalCents - 5], 10),
        inputMode: 'number',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler', 'number-line'],
        visualData: { subtype: 'money', coins },
        nextStepPrompt: 'Add quarters first, then dimes (+10), then pennies (+1).',
        hint: `${quarters * 25} + ${dimes * 10} + ${pennies} = ${totalCents}¢.`,
        strategies: {
          SPLIT: { label: 'Sort Coins', explanation: `Quarters (${quarters * 25}¢) + Dimes (${dimes * 10}¢) + Pennies (${pennies}¢).`, transformedExpression: `${totalCents}¢` },
          MAKE_10: { label: '50¢ / $1 Benchmark', explanation: 'Group quarters toward 50¢ or 100¢.', transformedExpression: `${totalCents}¢` },
          FRIENDLY_CHUNKS: { label: 'Count On', explanation: `Start with biggest coin (25¢).`, transformedExpression: `${totalCents}¢` },
        },
        diagnoseMisconception: () => 'counted-coin-quantity-not-value',
      };
    },
    detours: [],
  },
  {
    id: 'g2-md-5',
    title: 'Line Plots & Measurement Data',
    shortLabel: 'Line Plots',
    standardCode: '2.MD.9',
    description: 'Read and interpret measurement data displayed on a whole-number line plot.',
    tutorTip: 'Each X on the line plot represents 1 measured object!',
    generateProblem: () => {
      const data = [3, 4, 4, 5, 5, 5, 7];
      const maxVal = 7;
      const minVal = 3;
      const diff = maxVal - minVal;
      return {
        id: uid('prob'),
        standardCode: '2.MD.9',
        prompt: 'Look at the Line Plot. What is the difference between the LONGEST and SHORTEST item?',
        expression: `${maxVal} - ${minVal} = ?`,
        answer: String(diff),
        choices: buildNumericChoices(diff, [data.length, 5, maxVal], 1),
        inputMode: 'number',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'line-plot', linePlotData: data },
        nextStepPrompt: 'Find the rightmost X (7) and leftmost X (3) and subtract.',
        hint: `Longest = ${maxVal}, Shortest = ${minVal}. Difference = ${diff}.`,
        strategies: {
          SPLIT: { label: 'Max - Min', explanation: `7 - 3 = 4.`, transformedExpression: '7 - 3 = 4' },
          MAKE_10: { label: 'Range on Line', explanation: 'Count spaces from 3 to 7.', transformedExpression: '4' },
          FRIENDLY_CHUNKS: { label: 'Mode vs Range', explanation: '5 is most common, 7-3 is range.', transformedExpression: '4' },
        },
        diagnoseMisconception: () => 'counted-total-xs-instead-of-range',
      };
    },
    detours: [],
  },
  {
    id: 'g2-g-1',
    title: 'Halves, Thirds & Fourths',
    shortLabel: 'Thirds & More',
    standardCode: '2.G.3',
    description: 'Partition circles and rectangles into 2, 3, or 4 equal shares and describe the whole (3 thirds = 1 whole).',
    tutorTip: 'Highlight that equal shares of identical wholes do NOT have to have the same shape!',
    generateProblem: () => {
      const denom = pickRandom([2, 3, 4]);
      const name = denom === 2 ? 'halves' : denom === 3 ? 'thirds' : 'fourths';
      const shape = pickRandom(['rectangle', 'circle'] as const);
      return {
        id: uid('prob'),
        standardCode: '2.G.3',
        prompt: `A ${shape} is partitioned into ${denom} equal shares (${name}). How many ${name} make 1 WHOLE?`,
        expression: `? ${name} = 1 whole`,
        answer: String(denom),
        choices: ['2', '3', '4', '1'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: denom, denominator: denom, shape },
        nextStepPrompt: `Count all the equal shares that make up the full ${shape}.`,
        hint: `${denom} ${name} (${denom}/${denom}) make 1 whole!`,
        strategies: {
          SPLIT: { label: 'All Shares', explanation: `${denom} equal parts form the whole.`, transformedExpression: `${denom}/${denom} = 1` },
          MAKE_10: { label: '1 Whole', explanation: `Numerator = Denominator = ${denom}.`, transformedExpression: String(denom) },
          FRIENDLY_CHUNKS: { label: 'Share Name', explanation: `${name} means ${denom} parts.`, transformedExpression: String(denom) },
        },
        diagnoseMisconception: () => 'fraction-whole-count-error',
      };
    },
    detours: [],
  },
];

export const grade2Curriculum: GradeCurriculum = {
  grade: '2',
  label: 'Grade 2',
  shortLabel: 'G2',
  isActive: true,
  statusNote: 'Active — MDE 2.OA, 2.NBT, 2.MD, 2.G',
  domains: [
    {
      id: '2.OA',
      code: '2.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Fluency within 20 via near-doubles & compensation, even/odd pairing, and 5×5 rectangular arrays.',
      nodes: g2OaNodes,
    },
    {
      id: '2.NBT',
      code: '2.NBT',
      name: 'Number & Operations in Base Ten',
      description: '3-digit place value, skip-counting by 5s/10s/100s, and adding/subtracting within 1,000 via decomposition.',
      nodes: g2NbtNodes,
    },
    {
      id: '2.MD_G',
      code: '2.MD / 2.G',
      name: 'Measurement, Money & Fractions',
      description: 'Standard units (in, cm), nearest 5-minute clocks, money ($, ¢), line plots, and halves/thirds/fourths.',
      nodes: g2MdGNodes,
    },
  ],
};
