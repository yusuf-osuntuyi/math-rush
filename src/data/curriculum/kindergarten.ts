import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

function makeCountOnDetour(standardCode: string): DetourNode {
  return {
    id: uid('detour-count-on'),
    misconceptionId: 'recount-from-one',
    title: 'Detour: Start at the Given Number',
    misconceptionLabel: 'Included starting number or restarted from 1',
    description: 'Practice hopping forward from the given number instead of restarting at 1.',
    standardCode,
    generateProblem: () => {
      const start = randInt(4, 14);
      const next = start + 1;
      return {
        id: uid('prob'),
        standardCode,
        prompt: `Start at ${start} and hop 1 more. What number comes right after ${start}?`,
        expression: `${start} → ?`,
        answer: String(next),
        choices: buildNumericChoices(next, [start, start + 2, 1], 1),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['ten-frame', 'number-line'],
        visualData: { min: Math.max(0, start - 2), max: start + 5, start, jumps: [1] },
        nextStepPrompt: `Lock ${start} in your head, then jump +1 forward.`,
        hint: `Say "${start}" and count one hop: "${next}"!`,
        strategies: {
          SPLIT: {
            label: 'Anchor Start',
            explanation: `Keep ${start} together as your starting point.`,
            transformedExpression: `[${start}] + 1`,
          },
          MAKE_10: {
            label: 'Benchmark Check',
            explanation: `Compare ${start} to 10 to see where you are on the line.`,
            transformedExpression: `${start} → ${next}`,
          },
          FRIENDLY_CHUNKS: {
            label: 'Single Hop',
            explanation: 'Count on by 1 without going back to 1.',
            transformedExpression: `${start} + 1 = ${next}`,
          },
        },
      };
    },
  };
}

const kCcNodes: CurriculumNode[] = [
  {
    id: 'k-cc-1',
    title: 'Subitize 1–5 on Ten-Frame',
    shortLabel: 'Subitize 1–5',
    standardCode: 'K.CC.4 / K.CC.5',
    description: 'Instantly recognize 1 to 5 dots on the top row of a ten-frame without counting one by one.',
    tutorTip: 'Ask the student to see the whole group on the top row at once.',
    generateProblem: () => {
      const n = randInt(1, 5);
      return {
        id: uid('prob'),
        standardCode: 'K.CC.5',
        prompt: 'How many glowing dots are on the top row of the ten-frame?',
        expression: `Dots = ?`,
        answer: String(n),
        choices: buildNumericChoices(n, [n + 1, Math.max(1, n - 1), 5 - n || 5], 1),
        inputMode: 'choice',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-line'],
        visualData: { a: n, b: 0, target: 10 },
        nextStepPrompt: 'Look at the top row of 5 spaces. How many are filled?',
        hint: n === 5 ? 'The entire top row is full — that is always 5!' : `See ${n} filled and ${5 - n} empty in the top row.`,
        strategies: {
          SPLIT: {
            label: 'Top Row Check',
            explanation: 'A ten-frame has 5 spaces on top and 5 on bottom.',
            transformedExpression: `${n} filled, ${5 - n} empty`,
          },
          MAKE_10: {
            label: '5-Anchor',
            explanation: `Compare ${n} to a full row of 5.`,
            transformedExpression: `5 - ${5 - n} = ${n}`,
          },
          FRIENDLY_CHUNKS: {
            label: 'Quick Eye Group',
            explanation: n >= 4 ? `See 3 + ${n - 3} at a glance.` : `See ${n} together.`,
            transformedExpression: `${n}`,
          },
        },
        diagnoseMisconception: (wrong) => (Number(wrong) === 5 - n ? 'counted-empty-spaces' : 'miscounted-one-to-one'),
      };
    },
    detours: [
      {
        id: 'k-cc-1-detour',
        misconceptionId: 'counted-empty-spaces',
        title: 'Detour: Filled vs. Empty Spaces',
        misconceptionLabel: 'Counted empty spaces instead of filled dots',
        description: 'Distinguish glowing cyan dots from empty frame cells.',
        standardCode: 'K.CC.4a',
        generateProblem: () => {
          const n = randInt(1, 4);
          return {
            id: uid('prob'),
            standardCode: 'K.CC.4a',
            prompt: 'Count ONLY the glowing cyan dots (not the empty boxes).',
            expression: 'Cyan Dots = ?',
            answer: String(n),
            choices: buildNumericChoices(n, [5 - n, n + 1, 5], 1),
            inputMode: 'choice',
            visualModel: 'ten-frame',
            alternateVisuals: ['ten-frame'],
            visualData: { a: n, b: 0, target: 10 },
            nextStepPrompt: 'Tap each glowing cyan dot once as you count.',
            hint: `There are ${n} glowing dots.`,
            strategies: {
              SPLIT: { label: 'Dot Filter', explanation: 'Focus only on lit cells.', transformedExpression: `${n} lit` },
              MAKE_10: { label: 'Row of 5', explanation: 'Top row holds 5 total.', transformedExpression: `5 total cells` },
              FRIENDLY_CHUNKS: { label: 'Pair & One', explanation: 'Group dots in 2s.', transformedExpression: `${n}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-cc-2',
    title: 'Subitize 6–10 (5 + More)',
    shortLabel: 'Subitize 6–10',
    standardCode: 'K.CC.5',
    description: 'Use the full top row of 5 as an anchor to see 6–10 immediately.',
    tutorTip: 'Encourage "5 on top and ___ on the bottom" instead of counting from 1.',
    generateProblem: () => {
      const n = randInt(6, 10);
      const extra = n - 5;
      return {
        id: uid('prob'),
        standardCode: 'K.CC.5',
        prompt: 'The top row is full (5). How many dots are there in all?',
        expression: `5 + ${extra} = ?`,
        answer: String(n),
        choices: buildNumericChoices(n, [extra, n - 1, n + 1], 1),
        inputMode: 'choice',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a: 5, b: extra, target: 10 },
        nextStepPrompt: 'Start with 5 on top, then add the bottom row.',
        hint: `5 on top + ${extra} on the bottom = ${n}.`,
        strategies: {
          SPLIT: {
            label: 'Top + Bottom',
            explanation: 'Split the ten-frame into top row (5) and bottom row.',
            transformedExpression: `5 + ${extra}`,
          },
          MAKE_10: {
            label: 'Missing to 10',
            explanation: `${10 - n} empty spaces left to make 10.`,
            transformedExpression: `10 - ${10 - n} = ${n}`,
          },
          FRIENDLY_CHUNKS: {
            label: '5-Anchor',
            explanation: `Say "5..." then count ${extra} more.`,
            transformedExpression: `5 + ${extra} = ${n}`,
          },
        },
        diagnoseMisconception: () => 'counted-bottom-only',
      };
    },
    detours: [
      {
        id: 'k-cc-2-detour',
        misconceptionId: 'counted-bottom-only',
        title: 'Detour: Remember the Full Top Row (5)',
        misconceptionLabel: 'Forgot to include the 5 on the top row',
        description: 'Combine the full 5-row with the extra dots below.',
        standardCode: 'K.CC.4b',
        generateProblem: () => {
          const extra = randInt(1, 4);
          return {
            id: uid('prob'),
            standardCode: 'K.CC.4b',
            prompt: 'Top row = 5. Bottom row = ' + extra + '. How many altogether?',
            expression: `5 + ${extra} = ?`,
            answer: String(5 + extra),
            choices: buildNumericChoices(5 + extra, [extra, 5, 5 + extra + 1], 1),
            inputMode: 'choice',
            visualModel: 'ten-frame',
            alternateVisuals: ['ten-frame'],
            visualData: { a: 5, b: extra, target: 10 },
            nextStepPrompt: 'Combine 5 and ' + extra + '.',
            hint: `5, then ${Array.from({ length: extra }, (_, i) => 6 + i).join(', ')}.`,
            strategies: {
              SPLIT: { label: '5 + Extra', explanation: 'Keep 5 whole.', transformedExpression: `5 + ${extra}` },
              MAKE_10: { label: 'Near 10', explanation: 'See how close to 10.', transformedExpression: `${5 + extra}` },
              FRIENDLY_CHUNKS: { label: 'Count On 5', explanation: 'Start at 5.', transformedExpression: `5 → ${5 + extra}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-cc-3',
    title: 'Count On Within 20',
    shortLabel: 'Count On ≤20',
    standardCode: 'K.CC.2',
    description: 'Count forward from any given number up to 20 without starting at 1.',
    tutorTip: 'Have the student say the starting number aloud and tap forward.',
    generateProblem: () => {
      const start = randInt(5, 16);
      const step = randInt(2, 3);
      const ans = start + step;
      return {
        id: uid('prob'),
        standardCode: 'K.CC.2',
        prompt: `Start at ${start}. Count forward ${step} more!`,
        expression: `${start} + ${step} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 1, ans + 1, start], 1),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'ten-frame'],
        visualData: { min: Math.max(0, start - 2), max: 20, start, jumps: Array(step).fill(1) },
        nextStepPrompt: `Jump ${step} spaces right from ${start}.`,
        hint: `Say ${start}, then ${Array.from({ length: step }, (_, i) => start + i + 1).join(', ')}.`,
        strategies: {
          SPLIT: { label: 'Jump by 1s', explanation: `Break ${step} into ${Array(step).fill(1).join(' + ')}.`, transformedExpression: `${start} + ${Array(step).fill(1).join(' + ')}` },
          MAKE_10: { label: 'Cross 10', explanation: 'Notice if you pass 10 on the line.', transformedExpression: `${start} → ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Single Leap', explanation: `Jump +${step} at once.`, transformedExpression: `${start} + ${step} = ${ans}` },
        },
        diagnoseMisconception: () => 'recount-from-one',
      };
    },
    detours: [makeCountOnDetour('K.CC.2')],
  },
  {
    id: 'k-cc-4',
    title: 'Skip Count by 10s to 100',
    shortLabel: 'Tens to 100',
    standardCode: 'K.CC.1',
    description: 'Count to 100 by tens using friendly decade bundles.',
    tutorTip: 'Connect 10, 20, 30... to 1 ten, 2 tens, 3 tens.',
    generateProblem: () => {
      const tens = randInt(2, 9);
      const start = tens * 10;
      const ans = start + 10;
      return {
        id: uid('prob'),
        standardCode: 'K.CC.1',
        prompt: `Counting by 10s: what decade comes right after ${start}?`,
        expression: `${start - 10}, ${start}, ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [start + 1, ans + 10, start - 10], 10),
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: { tens, ones: 0, secondNumber: { tens: 1, ones: 0 } },
        nextStepPrompt: `Add one more bundle of 10 to ${start}.`,
        hint: `${tens} tens + 1 ten = ${tens + 1} tens = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Tens Count', explanation: `${start} is ${tens} tens.`, transformedExpression: `${tens} tens + 1 ten` },
          MAKE_10: { label: 'Benchmark 100', explanation: `See how far from 100.`, transformedExpression: `${ans} → 100` },
          FRIENDLY_CHUNKS: { label: 'Jump +10', explanation: 'Add a full 10-rod.', transformedExpression: `${start} + 10 = ${ans}` },
        },
        diagnoseMisconception: (w) => (Number(w) === start + 1 ? 'added-one-instead-of-ten' : 'skip-count-sequence'),
      };
    },
    detours: [
      {
        id: 'k-cc-4-detour',
        misconceptionId: 'added-one-instead-of-ten',
        title: 'Detour: +10 vs. +1',
        misconceptionLabel: 'Added 1 instead of a full bundle of 10',
        description: 'See how a 10-rod changes the tens digit, not the ones digit.',
        standardCode: 'K.CC.1',
        generateProblem: () => {
          const tens = randInt(1, 5);
          const start = tens * 10;
          return {
            id: uid('prob'),
            standardCode: 'K.CC.1',
            prompt: `You have ${start} (${tens} tens). Add 1 full ten-rod!`,
            expression: `${start} + 10 = ?`,
            answer: String(start + 10),
            choices: buildNumericChoices(start + 10, [start + 1, start + 20, start], 10),
            inputMode: 'choice',
            visualModel: 'base-10',
            alternateVisuals: ['base-10'],
            visualData: { tens, ones: 0, secondNumber: { tens: 1, ones: 0 } },
            nextStepPrompt: 'Count the tens: ' + tens + ' tens + 1 ten.',
            hint: `The ones stay 0. The tens go from ${tens} to ${tens + 1}: ${start + 10}.`,
            strategies: {
              SPLIT: { label: 'Tens Only', explanation: 'Ones digit stays 0.', transformedExpression: `(${tens}+1) tens + 0 ones` },
              MAKE_10: { label: 'Ten-Rod', explanation: 'Each rod is 10.', transformedExpression: `${start} + 10` },
              FRIENDLY_CHUNKS: { label: 'Decade Hop', explanation: 'Next decade number.', transformedExpression: `${start + 10}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-cc-5',
    title: 'Count On Anywhere to 100',
    shortLabel: 'Count to 100',
    standardCode: 'K.CC.2',
    description: 'Count forward from any number within 100, including crossing a decade.',
    tutorTip: 'Crossing 29→30 or 49→50 is a key checkpoint!',
    generateProblem: () => {
      const decade = randInt(2, 8);
      const start = decade * 10 + 9; // e.g., 29, 39, 49...
      const ans = start + 1;
      return {
        id: uid('prob'),
        standardCode: 'K.CC.2',
        prompt: `What number comes right after ${start} when counting by ones?`,
        expression: `${start - 1}, ${start}, ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [start + 10, decade * 10, ans + 1], 10),
        inputMode: 'choice',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: start - 3, max: start + 4, start, jumps: [1] },
        nextStepPrompt: `9 ones + 1 more one makes a new ten!`,
        hint: `After ${decade}9 comes the next ten: ${ans}!`,
        strategies: {
          SPLIT: { label: 'Tens + Ones', explanation: `${start} is ${decade} tens and 9 ones.`, transformedExpression: `${decade * 10} + 9 + 1` },
          MAKE_10: { label: 'Complete the Ten', explanation: '9 + 1 makes 10!', transformedExpression: `${decade * 10} + 10 = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Next Decade', explanation: `Jump to ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'decade-transition-error',
      };
    },
    detours: [makeCountOnDetour('K.CC.2')],
  },
  {
    id: 'k-cc-6',
    title: 'Compare Quantities (>, <, =)',
    shortLabel: 'Compare ≤10',
    standardCode: 'K.CC.6 / K.CC.7',
    description: 'Compare two numbers between 1 and 10 using >, <, or =.',
    tutorTip: 'Show both numbers on a number line or ten-frame to compare size visually.',
    generateProblem: () => {
      const a = randInt(2, 9);
      const b = pickRandom([a - 2, a + 2, a].filter((x) => x >= 1 && x <= 10));
      const sym = a > b ? '>' : a < b ? '<' : '=';
      return {
        id: uid('prob'),
        standardCode: 'K.CC.7',
        prompt: `Compare ${a} and ${b}. Which symbol goes in the box?`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'number-line'],
        visualData: { comparisonItems: { leftLabel: String(a), leftVal: a, rightLabel: String(b), rightVal: b } },
        nextStepPrompt: 'Which side has more? The open mouth faces the bigger number.',
        hint: a === b ? `${a} and ${b} are the exact same amount (=).` : `${Math.max(a, b)} is larger than ${Math.min(a, b)}.`,
        strategies: {
          SPLIT: { label: 'Match 1-to-1', explanation: 'Pair up items from each group.', transformedExpression: `${a} vs ${b}` },
          MAKE_10: { label: 'Distance to 10', explanation: 'Closer to 10 is larger.', transformedExpression: `${a} ${sym} ${b}` },
          FRIENDLY_CHUNKS: { label: '5-Anchor', explanation: 'Check which is above/below 5.', transformedExpression: `${a} ${sym} ${b}` },
        },
        diagnoseMisconception: () => 'symbol-direction-flip',
      };
    },
    detours: [
      {
        id: 'k-cc-6-detour',
        misconceptionId: 'symbol-direction-flip',
        title: 'Detour: Symbol Direction (> vs <)',
        misconceptionLabel: 'Flipped > and < symbol direction',
        description: 'Use the balance scale to see which side is heavier/greater.',
        standardCode: 'K.CC.6',
        generateProblem: () => {
          const big = randInt(6, 10);
          const small = randInt(1, 4);
          return {
            id: uid('prob'),
            standardCode: 'K.CC.6',
            prompt: `${big} is GREATER than ${small}. Pick the > symbol!`,
            expression: `${big}  [ ? ]  ${small}`,
            answer: '>',
            choices: ['>', '<', '='],
            inputMode: 'comparison',
            visualModel: 'balance-scale',
            alternateVisuals: ['balance-scale'],
            visualData: { comparisonItems: { leftLabel: String(big), leftVal: big, rightLabel: String(small), rightVal: small } },
            nextStepPrompt: 'The wide open side of > always faces the bigger number.',
            hint: `${big} > ${small}`,
            strategies: {
              SPLIT: { label: 'Compare Size', explanation: `${big} has more.`, transformedExpression: `${big} > ${small}` },
              MAKE_10: { label: 'Anchor 5', explanation: `${big} > 5 > ${small}.`, transformedExpression: `${big} > ${small}` },
              FRIENDLY_CHUNKS: { label: 'Wide Side Big', explanation: 'Open mouth eats the bigger number.', transformedExpression: `${big} > ${small}` },
            },
          };
        },
      },
    ],
  },
];

const kOaNodes: CurriculumNode[] = [
  {
    id: 'k-oa-1',
    title: 'Fluently Add Within 5',
    shortLabel: 'Add ≤5',
    standardCode: 'K.OA.5',
    description: 'Put together quantities with sums up to 5 with speed and visual clarity.',
    tutorTip: 'Use the top row of the ten-frame so sums ≤ 5 are instantly visible.',
    generateProblem: () => {
      const a = randInt(1, 4);
      const b = randInt(1, 5 - a);
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: 'K.OA.5',
        prompt: `Put ${a} cyan dots and ${b} amber dots together.`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans + 1, Math.max(1, ans - 1), a], 1),
        inputMode: 'choice',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a, b, target: 5 },
        nextStepPrompt: 'Combine both colors on the top row.',
        hint: `${a} and ${b} make ${ans}.`,
        strategies: {
          SPLIT: { label: 'Two Parts', explanation: `See ${a} and ${b} separately.`, transformedExpression: `${a} + ${b}` },
          MAKE_10: { label: 'Fill the 5-Row', explanation: `${5 - ans} spaces left in the top row.`, transformedExpression: `${ans} of 5` },
          FRIENDLY_CHUNKS: { label: 'Count On', explanation: `Start at ${Math.max(a, b)} and add ${Math.min(a, b)}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'add-instead-of-combine',
      };
    },
    detours: [
      {
        id: 'k-oa-1-detour',
        misconceptionId: 'add-instead-of-combine',
        title: 'Detour: Part-Part-Whole Within 5',
        misconceptionLabel: 'Difficulty combining two small parts',
        description: 'Use a number bond to join two parts into a whole ≤ 5.',
        standardCode: 'K.OA.1',
        generateProblem: () => {
          const a = randInt(1, 3);
          const b = randInt(1, 5 - a);
          return {
            id: uid('prob'),
            standardCode: 'K.OA.1',
            prompt: `Join the parts ${a} and ${b} into the whole.`,
            expression: `${a} + ${b} = ?`,
            answer: String(a + b),
            choices: buildNumericChoices(a + b, [a, b, a + b + 1], 1),
            inputMode: 'choice',
            visualModel: 'number-bond',
            alternateVisuals: ['number-bond', 'ten-frame'],
            visualData: { whole: a + b, partA: a, partB: b },
            nextStepPrompt: 'Both parts flow into the top circle.',
            hint: `${a} + ${b} = ${a + b}.`,
            strategies: {
              SPLIT: { label: 'Part + Part', explanation: 'Two parts make one whole.', transformedExpression: `${a} + ${b}` },
              MAKE_10: { label: '5-Anchor', explanation: 'Stay within 5.', transformedExpression: `${a + b}` },
              FRIENDLY_CHUNKS: { label: 'Quick Join', explanation: 'Combine directly.', transformedExpression: `${a + b}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-oa-2',
    title: 'Fluently Subtract Within 5',
    shortLabel: 'Sub ≤5',
    standardCode: 'K.OA.5',
    description: 'Take away from a group of 5 or less.',
    tutorTip: 'Connect subtraction to taking away from the top row of the ten-frame.',
    generateProblem: () => {
      const total = randInt(3, 5);
      const take = randInt(1, total - 1);
      const ans = total - take;
      return {
        id: uid('prob'),
        standardCode: 'K.OA.5',
        prompt: `Start with ${total}. Take away ${take}. How many are left?`,
        expression: `${total} - ${take} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [total + take, take, ans + 1], 0),
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'number-line'],
        visualData: { whole: total, partA: take, partB: ans },
        nextStepPrompt: `If ${total} splits into ${take} and ?, what is the other part?`,
        hint: `${take} + ${ans} = ${total}, so ${total} - ${take} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Take Apart', explanation: `Split ${total} into ${take} and ${ans}.`, transformedExpression: `${total} → ${take} + ${ans}` },
          MAKE_10: { label: 'Think Addition', explanation: `What goes with ${take} to make ${total}?`, transformedExpression: `${take} + ? = ${total}` },
          FRIENDLY_CHUNKS: { label: 'Hop Back', explanation: `Jump back ${take} from ${total}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: (w) => (Number(w) === total + take ? 'added-instead-of-subtracted' : 'take-away-error'),
      };
    },
    detours: [
      {
        id: 'k-oa-2-detour',
        misconceptionId: 'added-instead-of-subtracted',
        title: 'Detour: Minus Means Take Away',
        misconceptionLabel: 'Added instead of subtracting',
        description: 'Notice the minus (-) sign makes the amount smaller, not bigger.',
        standardCode: 'K.OA.1',
        generateProblem: () => {
          const take = randInt(1, 3);
          return {
            id: uid('prob'),
            standardCode: 'K.OA.1',
            prompt: `Minus (-) means take away! Start with 5 and hop BACK ${take}.`,
            expression: `5 - ${take} = ?`,
            answer: String(5 - take),
            choices: buildNumericChoices(5 - take, [5 + take, 5, take], 1),
            inputMode: 'choice',
            visualModel: 'number-line',
            alternateVisuals: ['number-line'],
            visualData: { min: 0, max: 6, start: 5, jumps: Array(take).fill(-1) },
            nextStepPrompt: 'Jump LEFT (smaller) on the number line.',
            hint: `5 - ${take} must be smaller than 5: it is ${5 - take}.`,
            strategies: {
              SPLIT: { label: 'Part Left', explanation: '5 split into two parts.', transformedExpression: `5 - ${take}` },
              MAKE_10: { label: 'Smaller Check', explanation: 'Answer < 5.', transformedExpression: `${5 - take} < 5` },
              FRIENDLY_CHUNKS: { label: 'Hop Left', explanation: `Count back ${take}.`, transformedExpression: `${5 - take}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-oa-3',
    title: 'Decompose ≤10 Multiple Ways',
    shortLabel: 'Bond Pairs ≤10',
    standardCode: 'K.OA.3',
    description: 'Break numbers ≤10 into number-bond pairs in more than one way (e.g., 5 = 2+3 and 5 = 4+1).',
    tutorTip: 'Ask: "Can we break this same number a different way?"',
    generateProblem: () => {
      const whole = pickRandom([5, 6, 7, 8, 9, 10]);
      const partA = randInt(1, whole - 1);
      const partB = whole - partA;
      return {
        id: uid('prob'),
        standardCode: 'K.OA.3',
        prompt: `Break ${whole} into two parts! One part is ${partA}. What is the other part?`,
        expression: `${whole} = ${partA} + ?`,
        answer: String(partB),
        choices: buildNumericChoices(partB, [whole + partA, partB + 1, Math.max(1, partB - 1)], 1),
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'ten-frame'],
        visualData: { whole, partA, partB },
        nextStepPrompt: `Find the missing partner that makes ${whole} with ${partA}.`,
        hint: `${partA} + ${partB} = ${whole}.`,
        strategies: {
          SPLIT: { label: 'Number Bond', explanation: `Whole ${whole} splits into ${partA} and ${partB}.`, transformedExpression: `${partA} + ${partB}` },
          MAKE_10: { label: 'Compare to 10', explanation: `Use 10-frame spaces to see ${partB}.`, transformedExpression: `${whole} - ${partA} = ${partB}` },
          FRIENDLY_CHUNKS: { label: '5-Split', explanation: whole > 5 ? `Split through 5.` : `Count up from ${partA}.`, transformedExpression: `${partB}` },
        },
        diagnoseMisconception: () => 'bond-part-confusion',
      };
    },
    detours: [
      {
        id: 'k-oa-3-detour',
        misconceptionId: 'bond-part-confusion',
        title: 'Detour: Alternate Bond Pairs',
        misconceptionLabel: 'Confused whole with missing part',
        description: 'See how 5 can be 2 + 3 OR 4 + 1 using the ten-frame.',
        standardCode: 'K.OA.3',
        generateProblem: () => {
          const whole = 6;
          const partA = pickRandom([2, 3, 4]);
          const partB = whole - partA;
          return {
            id: uid('prob'),
            standardCode: 'K.OA.3',
            prompt: `6 dots total: ${partA} are cyan. How many amber dots complete 6?`,
            expression: `6 = ${partA} + ?`,
            answer: String(partB),
            choices: buildNumericChoices(partB, [6, partA, partB + 2], 1),
            inputMode: 'choice',
            visualModel: 'ten-frame',
            alternateVisuals: ['ten-frame', 'number-bond'],
            visualData: { a: partA, b: partB, target: 6 },
            nextStepPrompt: 'Count the amber dots that fill up to 6.',
            hint: `${partA} + ${partB} = 6.`,
            strategies: {
              SPLIT: { label: 'Color Split', explanation: 'Cyan + Amber = 6.', transformedExpression: `${partA} + ${partB}` },
              MAKE_10: { label: 'Fill to 6', explanation: 'Stop at 6.', transformedExpression: `6` },
              FRIENDLY_CHUNKS: { label: 'Partner Pair', explanation: 'Both parts make 6.', transformedExpression: `${partB}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-oa-4',
    title: 'Make 10 Partners (1–9)',
    shortLabel: 'Make 10',
    standardCode: 'K.OA.4',
    description: 'For any number 1–9, find the exact partner that makes 10.',
    tutorTip: 'This is the #1 foundation for Greg Tang decomposition in Grade 1!',
    generateProblem: () => {
      const a = randInt(1, 9);
      const ans = 10 - a;
      return {
        id: uid('prob'),
        standardCode: 'K.OA.4',
        prompt: `You have ${a} dots in the ten-frame. How many more make 10?`,
        expression: `${a} + ? = 10`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [a, ans + 1, Math.max(1, ans - 1)], 1),
        inputMode: 'choice',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a, b: 0, target: 10 },
        nextStepPrompt: 'Count the empty boxes needed to fill the whole ten-frame!',
        hint: `${a} filled + ${ans} empty = 10.`,
        strategies: {
          SPLIT: { label: '10-Frame Gap', explanation: 'See filled vs. empty.', transformedExpression: `10 - ${a}` },
          MAKE_10: { label: 'Complete the 10', explanation: `${a} needs ${ans} to reach 10.`, transformedExpression: `${a} + ${ans} = 10` },
          FRIENDLY_CHUNKS: { label: '5 + Remainder', explanation: a < 5 ? `Fill top row (${5 - a}) + bottom 5.` : `Fill bottom row.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'make-10-gap-error',
      };
    },
    detours: [
      {
        id: 'k-oa-4-detour',
        misconceptionId: 'make-10-gap-error',
        title: 'Detour: Fill to 10 via 5-Row',
        misconceptionLabel: 'Miscounted empty cells to reach 10',
        description: 'Use the 5-row boundary to count empty cells cleanly.',
        standardCode: 'K.OA.4',
        generateProblem: () => {
          const a = randInt(6, 9);
          const ans = 10 - a;
          return {
            id: uid('prob'),
            standardCode: 'K.OA.4',
            prompt: `Top row (5) is full. Bottom row has ${a - 5}. How many empty boxes make 10?`,
            expression: `${a} + ? = 10`,
            answer: String(ans),
            choices: buildNumericChoices(ans, [a - 5, ans + 1, 5], 1),
            inputMode: 'choice',
            visualModel: 'ten-frame',
            alternateVisuals: ['ten-frame'],
            visualData: { a, b: 0, target: 10 },
            nextStepPrompt: 'Just count the empty boxes on the bottom row!',
            hint: `Only ${ans} empty boxes left.`,
            strategies: {
              SPLIT: { label: 'Bottom Row Only', explanation: 'Top row is already 5.', transformedExpression: `5 - ${a - 5}` },
              MAKE_10: { label: 'Finish 10', explanation: `${a} + ${ans} = 10.`, transformedExpression: `${ans}` },
              FRIENDLY_CHUNKS: { label: '5-Complement', explanation: 'Complement within 5.', transformedExpression: `${ans}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-oa-5',
    title: 'Joining Word Problems ≤10',
    shortLabel: 'Join ≤10',
    standardCode: 'K.OA.2',
    description: 'Solve addition word problems within 10 using visual models.',
    tutorTip: 'Have the student model both groups in the ten-frame.',
    generateProblem: () => {
      const a = randInt(3, 6);
      const b = randInt(2, 10 - a);
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: 'K.OA.2',
        prompt: `${a} arcade bots are online. ${b} more bots join them. How many bots total?`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 1, ans + 1, Math.abs(a - b)], 1),
        inputMode: 'choice',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-line'],
        visualData: { a, b, target: 10 },
        nextStepPrompt: 'Combine the two groups of bots.',
        hint: `Start at ${a} and count on ${b}: ${ans}.`,
        strategies: {
          SPLIT: { label: 'Two Bot Squads', explanation: `${a} cyan + ${b} amber.`, transformedExpression: `${a} + ${b}` },
          MAKE_10: { label: 'Check 10-Frame', explanation: `See how close ${ans} is to 10.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: '5-Anchor', explanation: ans >= 5 ? `Group a 5 first.` : `Count on.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'word-problem-operation-mixup',
      };
    },
    detours: [makeCountOnDetour('K.OA.2')],
  },
  {
    id: 'k-oa-6',
    title: 'Separating Word Problems ≤10',
    shortLabel: 'Separate ≤10',
    standardCode: 'K.OA.2',
    description: 'Solve subtraction word problems within 10 by taking apart.',
    tutorTip: 'Use the number line or number bond to show what remains.',
    generateProblem: () => {
      const whole = randInt(6, 10);
      const take = randInt(2, whole - 1);
      const ans = whole - take;
      return {
        id: uid('prob'),
        standardCode: 'K.OA.2',
        prompt: `${whole} stars are on screen. ${take} stars power down. How many are still lit?`,
        expression: `${whole} - ${take} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [whole + take, take, ans + 1], 1),
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'number-line'],
        visualData: { whole, partA: take, partB: ans },
        nextStepPrompt: `Split ${whole} into ${take} powered down and ? still lit.`,
        hint: `${whole} - ${take} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Part-Whole', explanation: `Whole ${whole}, one part ${take}.`, transformedExpression: `${whole} - ${take}` },
          MAKE_10: { label: 'Think Addition', explanation: `${take} + ? = ${whole}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Hop Back', explanation: `Jump back ${take}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'added-instead-of-subtracted',
      };
    },
    detours: [
      {
        id: 'k-oa-6-detour',
        misconceptionId: 'added-instead-of-subtracted',
        title: 'Detour: Separating Means Fewer Left',
        misconceptionLabel: 'Added quantities in a take-away story',
        description: 'Identify whether the story joins or separates.',
        standardCode: 'K.OA.2',
        generateProblem: () => {
          const whole = randInt(6, 9);
          const take = randInt(2, 4);
          return {
            id: uid('prob'),
            standardCode: 'K.OA.2',
            prompt: `${whole} gems, and ${take} are spent. Are there MORE or FEWER left? Find the exact number.`,
            expression: `${whole} - ${take} = ?`,
            answer: String(whole - take),
            choices: buildNumericChoices(whole - take, [whole + take, whole, take], 1),
            inputMode: 'choice',
            visualModel: 'number-line',
            alternateVisuals: ['number-line'],
            visualData: { min: 0, max: 10, start: whole, jumps: Array(take).fill(-1) },
            nextStepPrompt: 'Hop left from ' + whole + ' by ' + take + '.',
            hint: `Spending gems makes it smaller: ${whole - take}.`,
            strategies: {
              SPLIT: { label: 'Leftover Part', explanation: 'Take away part.', transformedExpression: `${whole} - ${take}` },
              MAKE_10: { label: 'Check < Whole', explanation: `Answer < ${whole}.`, transformedExpression: `${whole - take}` },
              FRIENDLY_CHUNKS: { label: 'Count Back', explanation: `Hop back ${take}.`, transformedExpression: `${whole - take}` },
            },
          };
        },
      },
    ],
  },
];

const kNbtNodes: CurriculumNode[] = [
  {
    id: 'k-nbt-1',
    title: 'Build 11–13 (Ten Ones + Ones)',
    shortLabel: 'Teen 11–13',
    standardCode: 'K.NBT.1',
    description: 'See 11, 12, and 13 as one full ten-frame (10 ones) plus 1, 2, or 3 extra ones.',
    tutorTip: 'Emphasize that the "1" in 13 means ONE full ten, not just 1.',
    generateProblem: () => {
      const ones = randInt(1, 3);
      const ans = 10 + ones;
      return {
        id: uid('prob'),
        standardCode: 'K.NBT.1',
        prompt: `1 full ten-frame (10 ones) + ${ones} extra ones = what teen number?`,
        expression: `10 + ${ones} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ones, 10 - ones, ans + 10], 1),
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'ten-frame'],
        visualData: { tens: 1, ones },
        nextStepPrompt: 'Combine 10 ones and ' + ones + ' more ones.',
        hint: `10 and ${ones} make ${ans}.`,
        strategies: {
          SPLIT: { label: '10 + Ones', explanation: '1 ten-rod and ' + ones + ' unit cubes.', transformedExpression: `10 + ${ones}` },
          MAKE_10: { label: 'Full Ten Anchor', explanation: 'The first frame is already 10.', transformedExpression: `10 + ${ones} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Teen Bundle', explanation: '10 + ' + ones + ' = ' + ans + '.', transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'teen-place-value-confusion',
      };
    },
    detours: [
      {
        id: 'k-nbt-1-detour',
        misconceptionId: 'teen-place-value-confusion',
        title: 'Detour: Why 13 is 10 + 3 (Not 1 + 3)',
        misconceptionLabel: 'Treated the tens digit 1 as 1 one instead of 10 ones',
        description: 'See the 10-bundle inside teen numbers.',
        standardCode: 'K.NBT.1',
        generateProblem: () => {
          const ones = randInt(1, 5);
          return {
            id: uid('prob'),
            standardCode: 'K.NBT.1',
            prompt: `In ${10 + ones}, the "1" stands for 10 ones! What number is 10 + ${ones}?`,
            expression: `10 + ${ones} = ?`,
            answer: String(10 + ones),
            choices: buildNumericChoices(10 + ones, [1 + ones, ones, 20 + ones], 1),
            inputMode: 'choice',
            visualModel: 'base-10',
            alternateVisuals: ['base-10'],
            visualData: { tens: 1, ones },
            nextStepPrompt: 'Count the 10-rod as 10, then count the ones.',
            hint: `10 + ${ones} = ${10 + ones}, NOT ${1 + ones}!`,
            strategies: {
              SPLIT: { label: '10-Rod = 10', explanation: '1 rod = 10 ones.', transformedExpression: `10 + ${ones}` },
              MAKE_10: { label: 'Ten Frame', explanation: 'Full 10 + extra.', transformedExpression: `${10 + ones}` },
              FRIENDLY_CHUNKS: { label: 'Teen Structure', explanation: '10 + ' + ones, transformedExpression: `${10 + ones}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'k-nbt-2',
    title: 'Build 14–16 (Ten Ones + Ones)',
    shortLabel: 'Teen 14–16',
    standardCode: 'K.NBT.1',
    description: 'Compose 14, 15, and 16 as 10 ones and 4, 5, or 6 further ones.',
    tutorTip: 'Notice how 15 is 10 + 5 (one full ten and one full 5-row).',
    generateProblem: () => {
      const ones = randInt(4, 6);
      const ans = 10 + ones;
      return {
        id: uid('prob'),
        standardCode: 'K.NBT.1',
        prompt: `Compose 10 ones and ${ones} further ones.`,
        expression: `10 + ${ones} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [1 + ones, ans + 1, ans - 1], 1),
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-bond'],
        visualData: { tens: 1, ones },
        nextStepPrompt: `Join 10 and ${ones}.`,
        hint: `10 + ${ones} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Ten + Ones', explanation: `10 and ${ones}.`, transformedExpression: `10 + ${ones}` },
          MAKE_10: { label: 'Ten Anchor', explanation: 'Start at 10.', transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: '5-Anchor', explanation: ones >= 5 ? `10 + 5 + ${ones - 5}` : `10 + ${ones}`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'teen-place-value-confusion',
      };
    },
    detours: [],
  },
  {
    id: 'k-nbt-3',
    title: 'Build 17–19 (Ten Ones + Ones)',
    shortLabel: 'Teen 17–19',
    standardCode: 'K.NBT.1',
    description: 'Compose 17, 18, and 19 as 10 ones and 7, 8, or 9 further ones.',
    tutorTip: 'Help students see 19 is just 1 away from 20 (two tens).',
    generateProblem: () => {
      const ones = randInt(7, 9);
      const ans = 10 + ones;
      return {
        id: uid('prob'),
        standardCode: 'K.NBT.1',
        prompt: `Compose 10 ones and ${ones} further ones.`,
        expression: `10 + ${ones} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [1 + ones, 20, ans - 1], 1),
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: { tens: 1, ones },
        nextStepPrompt: `10 + ${ones} = ?`,
        hint: `10 and ${ones} make ${ans}.`,
        strategies: {
          SPLIT: { label: 'Ten + Ones', explanation: `10 + ${ones}.`, transformedExpression: `10 + ${ones}` },
          MAKE_10: { label: 'Near 20', explanation: `${20 - ans} away from 20.`, transformedExpression: `20 - ${20 - ans}` },
          FRIENDLY_CHUNKS: { label: '10 + 5 + Extra', explanation: `10 + 5 + ${ones - 5}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'teen-place-value-confusion',
      };
    },
    detours: [],
  },
  {
    id: 'k-nbt-4',
    title: 'Decompose Teen Numbers (18 = 10 + ?)',
    shortLabel: 'Split Teens',
    standardCode: 'K.NBT.1',
    description: 'Decompose a teen number 11–19 into 10 ones and some further ones.',
    tutorTip: 'Ask: "If we pull out the 10, how many ones are left?"',
    generateProblem: () => {
      const ones = randInt(1, 9);
      const whole = 10 + ones;
      return {
        id: uid('prob'),
        standardCode: 'K.NBT.1',
        prompt: `Break ${whole} into 10 ones and how many more ones?`,
        expression: `${whole} = 10 + ?`,
        answer: String(ones),
        choices: buildNumericChoices(ones, [10, whole, ones + 1], 1),
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'base-10'],
        visualData: { whole, partA: 10, partB: ones },
        nextStepPrompt: `Pull 10 out of ${whole}. What is left?`,
        hint: `${whole} is 10 + ${ones}.`,
        strategies: {
          SPLIT: { label: 'Pull Out 10', explanation: `Split ${whole} into 10 and ${ones}.`, transformedExpression: `10 + ${ones}` },
          MAKE_10: { label: 'Ten-Frame', explanation: '1 full frame + ' + ones + ' dots.', transformedExpression: `${ones}` },
          FRIENDLY_CHUNKS: { label: 'Ones Digit', explanation: `The ones digit is ${ones}.`, transformedExpression: `${ones}` },
        },
        diagnoseMisconception: () => 'teen-place-value-confusion',
      };
    },
    detours: [],
  },
  {
    id: 'k-nbt-5',
    title: 'Find the Missing 10 in Teens',
    shortLabel: 'Missing 10',
    standardCode: 'K.NBT.1',
    description: 'Recognize that the tens part of every teen number is 10 ones.',
    tutorTip: 'Reinforce that 17 = ? + 7 means ? = 10, not 1.',
    generateProblem: () => {
      const ones = randInt(2, 9);
      const whole = 10 + ones;
      return {
        id: uid('prob'),
        standardCode: 'K.NBT.1',
        prompt: `Fill in the missing bundle: ${whole} = ? + ${ones}`,
        expression: `${whole} = ? + ${ones}`,
        answer: '10',
        choices: ['10', '1', String(whole), String(ones)],
        inputMode: 'choice',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-bond'],
        visualData: { tens: 1, ones },
        nextStepPrompt: 'What is the value of the 1 in the tens place?',
        hint: `It is 10 ones (1 ten), not 1!`,
        strategies: {
          SPLIT: { label: 'Tens Value', explanation: '1 ten = 10 ones.', transformedExpression: `10 + ${ones}` },
          MAKE_10: { label: 'Full Ten', explanation: 'One full ten-frame.', transformedExpression: `10` },
          FRIENDLY_CHUNKS: { label: 'Bundle of 10', explanation: 'Always 10 for teens.', transformedExpression: `10` },
        },
        diagnoseMisconception: (w) => (w === '1' ? 'teen-place-value-confusion' : null),
      };
    },
    detours: [],
  },
  {
    id: 'k-nbt-6',
    title: 'Compare Teen Numbers',
    shortLabel: 'Compare Teens',
    standardCode: 'K.NBT.1',
    description: 'Compare two teen numbers by comparing their further ones.',
    tutorTip: 'Since both have 10, compare the ones!',
    generateProblem: () => {
      const a = randInt(11, 19);
      let b = randInt(11, 19);
      if (b === a) b = a === 19 ? 17 : a + 1;
      const sym = a > b ? '>' : '<';
      return {
        id: uid('prob'),
        standardCode: 'K.NBT.1',
        prompt: `Both numbers have 10. Compare ${a} and ${b}!`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'number-line'],
        visualData: { comparisonItems: { leftLabel: String(a), leftVal: a, rightLabel: String(b), rightVal: b } },
        nextStepPrompt: `Compare ${a - 10} ones vs ${b - 10} ones.`,
        hint: `${a} = 10 + ${a - 10}, ${b} = 10 + ${b - 10}.`,
        strategies: {
          SPLIT: { label: 'Strip the 10', explanation: 'Compare ones after removing 10.', transformedExpression: `${a - 10} vs ${b - 10}` },
          MAKE_10: { label: 'Distance to 20', explanation: 'Closer to 20 is bigger.', transformedExpression: `${a} ${sym} ${b}` },
          FRIENDLY_CHUNKS: { label: 'Number Line', explanation: 'Further right is greater.', transformedExpression: `${a} ${sym} ${b}` },
        },
        diagnoseMisconception: () => 'symbol-direction-flip',
      };
    },
    detours: [],
  },
];

const kMdGNodes: CurriculumNode[] = [
  {
    id: 'k-md-1',
    title: 'Compare Length & Height',
    shortLabel: 'Length Compare',
    standardCode: 'K.MD.1 / K.MD.2',
    description: 'Directly compare two objects to see which is longer or shorter.',
    tutorTip: 'Remind students to align both bars at 0 before comparing.',
    generateProblem: () => {
      const a = randInt(3, 9);
      const b = a >= 6 ? randInt(2, 5) : randInt(6, 10);
      const longer = a > b ? 'Bar A' : 'Bar B';
      return {
        id: uid('prob'),
        standardCode: 'K.MD.2',
        prompt: `Bar A is ${a} units long. Bar B is ${b} units long. Which bar is LONGER?`,
        expression: `A (${a}) vs B (${b})`,
        answer: longer,
        choices: ['Bar A', 'Bar B', 'Equal'],
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'ruler', lengthValue: a, secondLengthValue: b, unit: 'cubes' },
        nextStepPrompt: 'Look at which bar reaches further on the unit ruler.',
        hint: `${longer} has more units (${Math.max(a, b)} > ${Math.min(a, b)}).`,
        strategies: {
          SPLIT: { label: 'Align at 0', explanation: 'Start both bars at 0.', transformedExpression: `${a} vs ${b}` },
          MAKE_10: { label: 'Compare to 5', explanation: 'See which passes 5.', transformedExpression: `${longer}` },
          FRIENDLY_CHUNKS: { label: 'Difference', explanation: `Longer by ${Math.abs(a - b)} units.`, transformedExpression: `${longer}` },
        },
        diagnoseMisconception: () => 'confused-longer-shorter',
      };
    },
    detours: [
      {
        id: 'k-md-1-detour',
        misconceptionId: 'confused-longer-shorter',
        title: 'Detour: Longer Means More Units',
        misconceptionLabel: 'Confused longer with shorter',
        description: 'Match the word LONGER to the larger number of units.',
        standardCode: 'K.MD.2',
        generateProblem: () => ({
          id: uid('prob'),
          standardCode: 'K.MD.2',
          prompt: 'Bar A has 8 cubes. Bar B has 3 cubes. Which is LONGER?',
          expression: '8 cubes vs 3 cubes',
          answer: 'Bar A',
          choices: ['Bar A', 'Bar B'],
          inputMode: 'choice',
          visualModel: 'measurement-ruler',
          alternateVisuals: ['measurement-ruler'],
          visualData: { subtype: 'ruler', lengthValue: 8, secondLengthValue: 3, unit: 'cubes' },
          nextStepPrompt: '8 cubes stretches further than 3 cubes.',
          hint: 'Bar A is longer (8 > 3).',
          strategies: {
            SPLIT: { label: 'Count Cubes', explanation: '8 vs 3.', transformedExpression: '8 > 3' },
            MAKE_10: { label: 'Near 10', explanation: '8 is close to 10.', transformedExpression: 'Bar A' },
            FRIENDLY_CHUNKS: { label: 'Visual Bar', explanation: 'Longer bar = Bar A.', transformedExpression: 'Bar A' },
          },
        }),
      },
    ],
  },
  {
    id: 'k-md-2',
    title: 'Classify & Count Categories',
    shortLabel: 'Sort & Count',
    standardCode: 'K.MD.3',
    description: 'Count objects in categories (≤10) and find which category has more.',
    tutorTip: 'Compare category counts using 5-frames or ten-frames.',
    generateProblem: () => {
      const c1 = randInt(3, 8);
      const c2 = randInt(2, 7);
      const total = c1 + c2;
      return {
        id: uid('prob'),
        standardCode: 'K.MD.3',
        prompt: `You sorted ${c1} Cyan Chips and ${c2} Amber Chips. How many chips in ALL?`,
        expression: `${c1} + ${c2} = ?`,
        answer: String(total),
        choices: buildNumericChoices(total, [c1, c2, Math.abs(c1 - c2)], 1),
        inputMode: 'choice',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'ten-frame'],
        visualData: { whole: total, partA: c1, partB: c2 },
        nextStepPrompt: `Combine both sorted categories: ${c1} + ${c2}.`,
        hint: `${c1} + ${c2} = ${total}.`,
        strategies: {
          SPLIT: { label: 'Two Categories', explanation: `Cyan (${c1}) + Amber (${c2}).`, transformedExpression: `${c1} + ${c2}` },
          MAKE_10: { label: 'Make 10 First', explanation: total >= 10 ? `Make 10, then add ${total - 10}.` : `Total is ${total}.`, transformedExpression: `${total}` },
          FRIENDLY_CHUNKS: { label: 'Count On', explanation: `Start at ${Math.max(c1, c2)}.`, transformedExpression: `${total}` },
        },
        diagnoseMisconception: () => 'category-count-error',
      };
    },
    detours: [],
  },
  {
    id: 'k-g-1',
    title: 'Identify 2D Shapes (Flat)',
    shortLabel: '2D Shapes',
    standardCode: 'K.G.2 / K.G.3',
    description: 'Identify squares, circles, triangles, rectangles, and hexagons regardless of orientation.',
    tutorTip: 'Count sides and corners (vertices) — orientation does not change the shape!',
    generateProblem: () => {
      const shapes = [
        { name: 'Triangle', sides: 3 },
        { name: 'Square', sides: 4 },
        { name: 'Hexagon', sides: 6 },
      ];
      const chosen = pickRandom(shapes);
      return {
        id: uid('prob'),
        standardCode: 'K.G.2',
        prompt: `Which flat 2D shape has exactly ${chosen.sides} straight sides and ${chosen.sides} corners?`,
        expression: `${chosen.sides} sides / ${chosen.sides} corners`,
        answer: chosen.name,
        choices: ['Triangle', 'Square', 'Hexagon', 'Circle'],
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer'],
        visualData: { subtype: 'shapes', shapeNames: [chosen.name] },
        nextStepPrompt: 'Count the sides carefully.',
        hint: `A ${chosen.name} always has ${chosen.sides} sides!`,
        strategies: {
          SPLIT: { label: 'Count Sides', explanation: `Trace each straight side: ${chosen.sides}.`, transformedExpression: `${chosen.sides} sides` },
          MAKE_10: { label: 'Corner Check', explanation: `Count vertices: ${chosen.sides}.`, transformedExpression: `${chosen.name}` },
          FRIENDLY_CHUNKS: { label: '2D Flat', explanation: 'Lies flat in a plane.', transformedExpression: `${chosen.name}` },
        },
        diagnoseMisconception: () => 'shape-side-count-error',
      };
    },
    detours: [],
  },
  {
    id: 'k-g-2',
    title: '2D Flat vs. 3D Solid Shapes',
    shortLabel: 'Flat vs Solid',
    standardCode: 'K.G.3',
    description: 'Distinguish 2D flat shapes from 3D solid shapes (cube, cone, cylinder, sphere).',
    tutorTip: 'Flat shapes can be drawn on paper; solid shapes can be held like a ball or box.',
    generateProblem: () => {
      const solids = ['Cube', 'Sphere', 'Cylinder', 'Cone'];
      const target = pickRandom(solids);
      return {
        id: uid('prob'),
        standardCode: 'K.G.3',
        prompt: `Which of these is a 3D SOLID shape (not flat)?`,
        expression: `Find the 3D Solid`,
        answer: target,
        choices: [target, 'Triangle', 'Square', 'Circle'],
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer'],
        visualData: { subtype: 'shapes', shapeNames: [target] },
        nextStepPrompt: 'Pick the shape that takes up 3D space.',
        hint: `${target} is a 3D solid! Triangle, Square, and Circle are flat.`,
        strategies: {
          SPLIT: { label: 'Flat vs Solid', explanation: '2D is flat, 3D has depth.', transformedExpression: target },
          MAKE_10: { label: 'Real World', explanation: `Think of a real ${target.toLowerCase()}.`, transformedExpression: target },
          FRIENDLY_CHUNKS: { label: '3D Check', explanation: `${target} is 3D.`, transformedExpression: target },
        },
        diagnoseMisconception: () => 'flat-vs-solid-confusion',
      };
    },
    detours: [],
  },
  {
    id: 'k-g-3',
    title: 'Compare Corners & Sides',
    shortLabel: 'Vertices',
    standardCode: 'K.G.4',
    description: 'Analyze similarities and differences in sides and vertices of shapes.',
    tutorTip: 'Ask: "How many more sides does a hexagon have than a triangle?"',
    generateProblem: () => {
      return {
        id: uid('prob'),
        standardCode: 'K.G.4',
        prompt: 'A Hexagon has 6 sides. A Triangle has 3 sides. How many MORE sides does the Hexagon have?',
        expression: `6 - 3 = ?`,
        answer: '3',
        choices: ['2', '3', '4', '9'],
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer', 'number-bond'],
        visualData: { subtype: 'shapes', shapeNames: ['Hexagon', 'Triangle'] },
        nextStepPrompt: 'Compare 6 sides and 3 sides.',
        hint: '6 - 3 = 3 more sides.',
        strategies: {
          SPLIT: { label: 'Split 6', explanation: '6 = 3 + 3.', transformedExpression: '6 - 3 = 3' },
          MAKE_10: { label: 'Double 3', explanation: '3 + 3 = 6.', transformedExpression: '3' },
          FRIENDLY_CHUNKS: { label: 'Compare', explanation: '3 extra sides.', transformedExpression: '3' },
        },
        diagnoseMisconception: () => 'added-instead-of-subtracted',
      };
    },
    detours: [],
  },
  {
    id: 'k-g-4',
    title: 'Compose Larger Shapes',
    shortLabel: 'Compose Shapes',
    standardCode: 'K.G.6',
    description: 'Join simple shapes (like two triangles) with full sides touching to make a larger shape.',
    tutorTip: 'This builds early spatial decomposition used later in area!',
    generateProblem: () => {
      const pairs = [
        { p: '2 right triangles', result: 'Rectangle', choices: ['Rectangle', 'Circle', 'Hexagon', 'Sphere'] },
        { p: '2 squares side by side', result: 'Rectangle', choices: ['Rectangle', 'Triangle', 'Circle', 'Cone'] },
        { p: '6 equilateral triangles', result: 'Hexagon', choices: ['Hexagon', 'Circle', 'Cube', 'Cylinder'] },
      ];
      const item = pickRandom(pairs);
      return {
        id: uid('prob'),
        standardCode: 'K.G.6',
        prompt: `Join ${item.p} with full sides touching. What larger shape can you make?`,
        expression: `${item.p} → ?`,
        answer: item.result,
        choices: item.choices,
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer'],
        visualData: { subtype: 'shapes', shapeNames: [item.result] },
        nextStepPrompt: 'Imagine snapping the flat sides together.',
        hint: `Putting ${item.p} together forms a ${item.result}.`,
        strategies: {
          SPLIT: { label: 'Decompose Back', explanation: `A ${item.result} splits into ${item.p}.`, transformedExpression: item.result },
          MAKE_10: { label: 'Full Side Snap', explanation: 'Edges align cleanly.', transformedExpression: item.result },
          FRIENDLY_CHUNKS: { label: 'Shape Builder', explanation: 'Combine parts.', transformedExpression: item.result },
        },
        diagnoseMisconception: () => 'shape-composition-error',
      };
    },
    detours: [],
  },
];

export const kindergartenCurriculum: GradeCurriculum = {
  grade: 'K',
  label: 'Kindergarten',
  shortLabel: 'K',
  isActive: true,
  statusNote: 'Active — MDE K.CC, K.OA, K.NBT, K.MD, K.G',
  domains: [
    {
      id: 'K.CC',
      code: 'K.CC',
      name: 'Counting & Cardinality',
      description: 'Subitizing 1–10 on ten-frames, counting on to 100, and comparing quantities (>, <, =).',
      nodes: kCcNodes,
    },
    {
      id: 'K.OA',
      code: 'K.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Fluency within 5, decomposing ≤10 into multiple number-bond pairs, and Make-10 partners.',
      nodes: kOaNodes,
    },
    {
      id: 'K.NBT',
      code: 'K.NBT',
      name: 'Base Ten Foundations (11–19)',
      description: 'Composing and decomposing teen numbers 11–19 as 10 ones + further ones.',
      nodes: kNbtNodes,
    },
    {
      id: 'K.MD_G',
      code: 'K.MD / K.G',
      name: 'Measurement, Data & Geometry',
      description: 'Measurable attributes, sorting categories, 2D/3D shapes, and composing larger shapes.',
      nodes: kMdGNodes,
    },
  ],
};
