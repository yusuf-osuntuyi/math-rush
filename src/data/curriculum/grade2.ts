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

const moneyValueDetour: DetourNode = {
  id: 'g2-detour-money',
  misconceptionId: 'counted-coin-quantity-not-value',
  title: 'Detour: Coin Value vs. Coin Count',
  misconceptionLabel: 'Counted the number of coins instead of adding their cent values',
  description: 'Each quarter = 25¢, dime = 10¢, nickel = 5¢, penny = 1¢.',
  standardCode: '2.MD.8',
  generateProblem: () => {
    const dimes = randInt(2, 4);
    const pennies = randInt(1, 3);
    const total = dimes * 10 + pennies;
    return {
      id: uid('prob'),
      standardCode: '2.MD.8',
      prompt: `${dimes} dimes (10¢ each) and ${pennies} pennies (1¢ each). What is the VALUE in cents?`,
      expression: `${dimes * 10}¢ + ${pennies}¢ = ?¢`,
      answer: String(total),
      choices: buildNumericChoices(total, [dimes + pennies, total + 10, total - 5], 5),
      inputMode: 'choice',
      visualModel: 'measurement-ruler',
      alternateVisuals: ['measurement-ruler'],
      visualData: { subtype: 'money', coins: [...Array(dimes).fill('dime'), ...Array(pennies).fill('penny')] },
      nextStepPrompt: 'Count by 10s for dimes, then +1 for each penny.',
      hint: `${dimes} dimes = ${dimes * 10}¢, plus ${pennies}¢ = ${total}¢.`,
      strategies: {
        SPLIT: { label: 'Sort Coins', explanation: `${dimes * 10}¢ + ${pennies}¢.`, transformedExpression: `${total}¢` },
        MAKE_10: { label: '10¢ Bundles', explanation: 'Each dime is 1 ten.', transformedExpression: `${total}¢` },
        FRIENDLY_CHUNKS: { label: 'Value Sum', explanation: `${total}¢`, transformedExpression: String(total) },
      },
    };
  },
};

const shapeFacesDetour: DetourNode = {
  id: 'g2-detour-shapes',
  misconceptionId: 'shape-attribute-count-error',
  title: 'Detour: Count Angles & Sides',
  misconceptionLabel: 'Confused triangles, quadrilaterals, pentagons, and hexagons',
  description: 'Match the prefix to the number of sides/angles: Tri=3, Quad=4, Penta=5, Hexa=6.',
  standardCode: '2.G.1',
  generateProblem: () => ({
    id: uid('prob'),
    standardCode: '2.G.1',
    prompt: 'A Hexagon has 6 sides and 6 angles. Which shape has 4 sides and 4 angles?',
    expression: '4 sides + 4 angles = ?',
    answer: 'Quadrilateral',
    choices: ['Quadrilateral', 'Triangle', 'Pentagon', 'Hexagon'],
    inputMode: 'choice',
    visualModel: 'shape-composer',
    alternateVisuals: ['shape-composer'],
    visualData: { subtype: 'shapes', shapeNames: ['Rectangle'] },
    nextStepPrompt: 'Quad means 4!',
    hint: 'A Quadrilateral (like a square or rectangle) has 4 sides and 4 angles.',
    strategies: {
      SPLIT: { label: 'Prefix Clue', explanation: 'Quad = 4.', transformedExpression: 'Quadrilateral' },
      MAKE_10: { label: 'Count Sides', explanation: '4 straight sides.', transformedExpression: 'Quadrilateral' },
      FRIENDLY_CHUNKS: { label: 'Shape Family', explanation: 'Quadrilateral', transformedExpression: 'Quadrilateral' },
    },
  }),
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
        diagnoseMisconception: () => 'counted-only-perimeter',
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
        diagnoseMisconception: () => 'counted-only-perimeter',
      };
    },
    detours: [arrayRowColDetour],
  },
  {
    id: 'g2-oa-3',
    title: '2-Step Word Problems Within 100',
    shortLabel: '2-Step Stories',
    standardCode: '2.OA.1',
    description: 'Solve one- and two-step addition and subtraction word problems within 100.',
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
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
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
        diagnoseMisconception: () => 'counted-only-perimeter',
      };
    },
    detours: [arrayRowColDetour],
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
        diagnoseMisconception: () => 'counted-only-perimeter',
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
          FRIENDLY_CHUNKS: { label: 'Scale Balance', explanation: 'Heavier side tips down.', transformedExpression: `${a} ${sym} ${b}` },
        },
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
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
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
  {
    id: 'g2-nbt-6a',
    title: 'Add 3 or 4 Two-Digit Numbers',
    shortLabel: 'Add 3–4 #s',
    standardCode: '2.NBT.6',
    description: 'Add up to four two-digit numbers using friendly Make-10 pairs in the ones and tens!',
    tutorTip: 'Scan the ones digits first for Make-10 buddies (like 14 + 26 = 40)!',
    generateProblem: () => {
      const a = randInt(1, 3) * 10 + 4;
      const b = randInt(1, 2) * 10 + 6;
      const c = randInt(1, 3) * 10 + 5;
      const ans = a + b + c;
      return {
        id: uid('prob'),
        standardCode: '2.NBT.6',
        prompt: `Spot the Make-10 ones buddies (${a} and ${b})! Add ${a} + ${b} + ${c}:`,
        expression: `${a} + ${b} + ${c} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a + b, ans + 10, ans - 10], 20),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'number-line'],
        visualData: { whole: ans, partA: a + b, partB: c },
        nextStepPrompt: `Group (${a} + ${b} = ${a + b}) first, then add ${c}!`,
        hint: `${a} + ${b} = ${a + b}, plus ${c} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Group Buddies', explanation: `4 + 6 = 10 → ${a}+${b}=${a + b}.`, transformedExpression: `${a + b} + ${c}` },
          MAKE_10: { label: 'Friendly Decade', explanation: `${a + b} is a clean ten!`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Combine', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
  {
    id: 'g2-nbt-5',
    title: 'Add & Subtract ≤1,000 (Expanded / Open Line)',
    shortLabel: '± Within 1000',
    standardCode: '2.NBT.7',
    description: 'Add and subtract 3-digit numbers within 1,000 by decomposing hundreds, tens, and ones.',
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
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
];

const g2MdNodes: CurriculumNode[] = [
  {
    id: 'g2-md-1',
    title: 'Standard Units & Unit Size (in vs cm)',
    shortLabel: 'Units (in/cm)',
    standardCode: '2.MD.1 / 2.MD.2',
    description: 'Understand how unit size relates to measurement count (smaller units = more iterations).',
    tutorTip: 'Since 1 cm is smaller than 1 inch, it takes MORE centimeters than inches to measure the same object.',
    generateProblem: () => ({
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
      diagnoseMisconception: () => 'counted-coin-quantity-not-value',
    }),
    detours: [moneyValueDetour],
  },
  {
    id: 'g2-md-2',
    title: 'Estimate Lengths (in, ft, cm, m)',
    shortLabel: 'Estimate Units',
    standardCode: '2.MD.3',
    description: 'Estimate lengths using units of inches, feet, centimeters, and meters.',
    tutorTip: '1 cm ≈ width of a pinky finger; 1 inch ≈ thumb knuckle; 1 meter ≈ doorway width!',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '2.MD.3',
      prompt: 'Which is the best ESTIMATE for the height of a classroom door?',
      expression: 'Door Height ≈ ?',
      answer: '2 meters',
      choices: ['2 meters', '2 centimeters', '2 inches', '200 feet'],
      inputMode: 'choice',
      visualModel: 'measurement-ruler',
      alternateVisuals: ['measurement-ruler'],
      visualData: { subtype: 'ruler', lengthValue: 2, unit: 'm' },
      nextStepPrompt: 'A meter stick is about 3 feet—a door is about 2 meter sticks tall!',
      hint: '2 cm and 2 in are tiny; 200 ft is a skyscraper. A door is about 2 meters!',
      strategies: {
        SPLIT: { label: 'Benchmark', explanation: '1 meter ≈ 1 big step.', transformedExpression: '2 meters' },
        MAKE_10: { label: 'Eliminate', explanation: 'Too tiny (cm/in) vs too huge (200 ft).', transformedExpression: '2 meters' },
        FRIENDLY_CHUNKS: { label: 'Best Unit', explanation: '2 meters', transformedExpression: '2 meters' },
      },
      diagnoseMisconception: () => 'counted-coin-quantity-not-value',
    }),
    detours: [moneyValueDetour],
  },
  {
    id: 'g2-md-3',
    title: 'Length Difference & Number Line ±',
    shortLabel: 'Length Diff',
    standardCode: '2.MD.4 / 2.MD.5 / 2.MD.6',
    description: 'Find how much longer one object is than another and represent sums/differences on a number line.',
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
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
  {
    id: 'g2-md-4',
    title: 'Time to Nearest 5 Minutes (a.m./p.m.)',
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
        diagnoseMisconception: () => 'counted-coin-quantity-not-value',
      };
    },
    detours: [moneyValueDetour],
  },
  {
    id: 'g2-md-5',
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
    detours: [moneyValueDetour],
  },
  {
    id: 'g2-md-6',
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
        diagnoseMisconception: () => 'counted-coin-quantity-not-value',
      };
    },
    detours: [moneyValueDetour],
  },
  {
    id: 'g2-md-7',
    title: 'Bar Graphs & Picture Graphs',
    shortLabel: 'Bar Graphs',
    standardCode: '2.MD.10',
    description: 'Solve put-together, take-apart, and compare problems using bar graphs up to 4 categories.',
    tutorTip: 'Read each bar value carefully, then add or subtract!',
    generateProblem: () => {
      const a = randInt(8, 14);
      const b = randInt(3, 7);
      const diff = a - b;
      return {
        id: uid('prob'),
        standardCode: '2.MD.10',
        prompt: `On a bar graph, Red Team has ${a} points and Blue Team has ${b} points. How many FEWER points does Blue Team have?`,
        expression: `${a} - ${b} = ?`,
        answer: String(diff),
        choices: buildNumericChoices(diff, [a + b, b, diff + 2], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'balance-scale'],
        visualData: { whole: a, partA: b, partB: diff },
        nextStepPrompt: `Find the gap between ${b} and ${a}.`,
        hint: `${a} - ${b} = ${diff} fewer points.`,
        strategies: {
          SPLIT: { label: 'Compare Bars', explanation: `${a} - ${b}.`, transformedExpression: String(diff) },
          MAKE_10: { label: 'Bridge 10', explanation: `${b} → 10 → ${a}.`, transformedExpression: String(diff) },
          FRIENDLY_CHUNKS: { label: 'Count Up', explanation: String(diff), transformedExpression: String(diff) },
        },
        diagnoseMisconception: () => 'place-value-zero-drop',
      };
    },
    detours: [expandedFormDetour],
  },
];

const g2GNodes: CurriculumNode[] = [
  {
    id: 'g2-g-1',
    title: 'Identify Shapes by Angles & Faces',
    shortLabel: 'Polygons & Cubes',
    standardCode: '2.G.1',
    description: 'Identify triangles (3), quadrilaterals (4), pentagons (5), hexagons (6), and cubes (6 equal faces).',
    tutorTip: 'Prefix trick: Tri=3, Quad=4, Penta=5, Hexa=6!',
    generateProblem: () => {
      const shapes = [
        { name: 'Pentagon', sides: 5 },
        { name: 'Hexagon', sides: 6 },
        { name: 'Quadrilateral', sides: 4 },
      ];
      const item = pickRandom(shapes);
      return {
        id: uid('prob'),
        standardCode: '2.G.1',
        prompt: `Which 2D polygon has ${item.sides} sides and ${item.sides} angles?`,
        expression: `${item.sides} sides / ${item.sides} angles = ?`,
        answer: item.name,
        choices: ['Triangle', 'Quadrilateral', 'Pentagon', 'Hexagon'],
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer'],
        visualData: { subtype: 'shapes', shapeNames: [item.name === 'Hexagon' ? 'Hexagon' : 'Rectangle'] },
        nextStepPrompt: `Count the sides/angles (${item.sides}).`,
        hint: `A ${item.name} has ${item.sides} sides and ${item.sides} angles!`,
        strategies: {
          SPLIT: { label: 'Prefix Match', explanation: 'Tri=3, Quad=4, Penta=5, Hexa=6.', transformedExpression: item.name },
          MAKE_10: { label: 'Count Angles', explanation: `${item.sides} corners.`, transformedExpression: item.name },
          FRIENDLY_CHUNKS: { label: 'Polygon', explanation: item.name, transformedExpression: item.name },
        },
        diagnoseMisconception: () => 'shape-attribute-count-error',
      };
    },
    detours: [shapeFacesDetour],
  },
  {
    id: 'g2-g-2',
    title: 'Cubes: 6 Equal Square Faces',
    shortLabel: 'Cube Faces',
    standardCode: '2.G.1',
    description: 'Recognize a cube as a 3D solid with 6 equal square faces.',
    tutorTip: 'Think of a number die: 6 equal square faces (top, bottom, front, back, left, right)!',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '2.G.1',
      prompt: 'How many EQUAL square faces does a 3D Cube have?',
      expression: 'Cube faces = ?',
      answer: '6',
      choices: ['6', '4', '8', '12'],
      inputMode: 'choice',
      visualModel: 'shape-composer',
      alternateVisuals: ['shape-composer'],
      visualData: { subtype: 'shapes', shapeNames: ['Cube'] },
      nextStepPrompt: 'Count top, bottom, and the 4 side walls of a cube.',
      hint: 'A cube has 6 equal square faces!',
      strategies: {
        SPLIT: { label: 'Top/Bot + Sides', explanation: '2 (top/bottom) + 4 (sides) = 6.', transformedExpression: '6' },
        MAKE_10: { label: 'Die Faces', explanation: 'A standard die is numbered 1–6.', transformedExpression: '6' },
        FRIENDLY_CHUNKS: { label: 'Cube', explanation: '6 square faces.', transformedExpression: '6' },
      },
      diagnoseMisconception: () => 'shape-attribute-count-error',
    }),
    detours: [shapeFacesDetour],
  },
  {
    id: 'g2-g-3',
    title: 'Partition Rectangle into Squares',
    shortLabel: 'Tile Rectangle',
    standardCode: '2.G.2',
    description: 'Partition a rectangle into rows and columns of same-size squares and count to find the total.',
    tutorTip: 'This connects geometry directly to rectangular arrays and Grade 3 area!',
    generateProblem: () => {
      const r = randInt(2, 4);
      const c = randInt(3, 5);
      const total = r * c;
      return {
        id: uid('prob'),
        standardCode: '2.G.2',
        prompt: `A rectangle is partitioned into ${r} rows and ${c} columns of same-size squares. Total squares?`,
        expression: `${r} rows × ${c} cols = ? squares`,
        answer: String(total),
        choices: buildNumericChoices(total, [r + c, total + c, total - 1], 2),
        inputMode: 'number',
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid'],
        visualData: { rows: r, cols: c },
        nextStepPrompt: `Add ${c} once for each of the ${r} rows.`,
        hint: `${Array(r).fill(c).join(' + ')} = ${total} squares.`,
        strategies: {
          SPLIT: { label: 'Row Sum', explanation: Array(r).fill(c).join(' + '), transformedExpression: String(total) },
          MAKE_10: { label: 'Skip-Count', explanation: `Count by ${c}s.`, transformedExpression: String(total) },
          FRIENDLY_CHUNKS: { label: 'Grid Total', explanation: String(total), transformedExpression: String(total) },
        },
        diagnoseMisconception: () => 'counted-only-perimeter',
      };
    },
    detours: [arrayRowColDetour],
  },
  {
    id: 'g2-g-4',
    title: 'Partition into Halves, Thirds & Fourths',
    shortLabel: 'Halves/3rds/4ths',
    standardCode: '2.G.3',
    description: 'Partition circles and rectangles into 2, 3, or 4 equal shares and describe the whole.',
    tutorTip: 'Two halves = 1 whole; three thirds = 1 whole; four fourths = 1 whole!',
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
        diagnoseMisconception: () => 'shape-attribute-count-error',
      };
    },
    detours: [shapeFacesDetour],
  },
  {
    id: 'g2-g-5',
    title: 'Identify Thirds (1/3 & 2/3)',
    shortLabel: 'Thirds',
    standardCode: '2.G.3',
    description: 'Describe shares of a partitioned shape using the words thirds and a third of.',
    tutorTip: '3 equal shares = thirds; 1 lit share = a third of the whole.',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '2.G.3',
      prompt: 'This rectangle is split into 3 equal shares, and 1 share is lit. What is the lit share called?',
      expression: '1 of 3 equal shares = ?',
      answer: 'One third',
      choices: ['One third', 'One half', 'One fourth', 'Three wholes'],
      inputMode: 'choice',
      visualModel: 'fraction-bar',
      alternateVisuals: ['fraction-bar'],
      visualData: { numerator: 1, denominator: 3, shape: 'rectangle' },
      nextStepPrompt: 'Count the 3 equal shares in the bar.',
      hint: '1 out of 3 equal shares is One third (1/3).',
      strategies: {
        SPLIT: { label: '3 Equal Shares', explanation: '3 shares = thirds.', transformedExpression: '1/3' },
        MAKE_10: { label: 'Whole = 3/3', explanation: '3 thirds make 1 whole.', transformedExpression: 'One third' },
        FRIENDLY_CHUNKS: { label: 'Name Share', explanation: 'One third', transformedExpression: 'One third' },
      },
      diagnoseMisconception: () => 'shape-attribute-count-error',
    }),
    detours: [shapeFacesDetour],
  },
  {
    id: 'g2-g-6',
    title: 'Equal Shares, Different Shapes',
    shortLabel: 'Same Area Share',
    standardCode: '2.G.3',
    description: 'Recognize that equal shares of identical wholes need not have the same shape.',
    tutorTip: 'Cutting a square vertically vs diagonally into 2 halves gives different shapes with the SAME area!',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '2.G.3',
      prompt: 'Square A is cut down the middle into 2 rectangles (halves). Square B (same size) is cut diagonally into 2 triangles (halves). Do 1/2 of A and 1/2 of B have the SAME area?',
      expression: 'Different-shaped halves of identical wholes?',
      answer: 'YES — equal shares of identical wholes have equal area',
      choices: [
        'YES — equal shares of identical wholes have equal area',
        'NO — rectangles are always bigger than triangles',
        'NO — only identical shapes can be halves',
      ],
      inputMode: 'choice',
      visualModel: 'fraction-bar',
      alternateVisuals: ['fraction-bar'],
      visualData: { numerator: 1, denominator: 2, shape: 'rectangle' },
      nextStepPrompt: 'Both wholes are identical, and both are split into 2 equal halves!',
      hint: 'Equal shares of identical wholes do NOT have to be the same shape!',
      strategies: {
        SPLIT: { label: 'Same Whole', explanation: 'Both squares have the same area.', transformedExpression: '1/2 = 1/2' },
        MAKE_10: { label: '2 Equal Parts', explanation: 'Half of identical wholes are equal.', transformedExpression: 'YES' },
        FRIENDLY_CHUNKS: { label: 'Concept', explanation: 'Shape can differ, area is equal.', transformedExpression: 'YES' },
      },
      diagnoseMisconception: () => 'shape-attribute-count-error',
    }),
    detours: [shapeFacesDetour],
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
      description: 'Fluency within 20 via near-doubles & compensation, 2-step stories, even/odd, and 5×5 arrays.',
      nodes: g2OaNodes,
    },
    {
      id: '2.NBT',
      code: '2.NBT',
      name: 'Number & Operations in Base Ten',
      description: '3-digit place value, skip-counting by 5s/10s/100s, adding up to four 2-digit #s, and ± within 1,000.',
      nodes: g2NbtNodes,
    },
    {
      id: '2.MD',
      code: '2.MD',
      name: 'Measurement, Time, Money & Data',
      description: 'Standard units (in/ft/cm/m), length diffs, 5-min clocks, money ($, ¢), line plots, and bar graphs.',
      nodes: g2MdNodes,
    },
    {
      id: '2.G',
      code: '2.G',
      name: 'Geometry & Equal Shares',
      description: 'Polygons & cubes, tiling rectangles, halves/thirds/fourths, and equal shares of different shapes.',
      nodes: g2GNodes,
    },
  ],
};
