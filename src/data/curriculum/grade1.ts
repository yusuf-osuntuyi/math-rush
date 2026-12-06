import { GradeCurriculum, CurriculumNode, DetourNode } from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

const makeTenDetour: DetourNode = {
  id: 'g1-detour-make-ten',
  misconceptionId: 'make-ten-split-error',
  title: 'Detour: Bridge Through 10',
  misconceptionLabel: 'Miscounted when bridging across 10',
  description: 'Split the second addend into the exact piece needed to fill 10, plus the leftover.',
  standardCode: '1.OA.6',
  generateProblem: () => {
    const a = pickRandom([8, 9]);
    const need = 10 - a;
    const leftover = randInt(2, 5);
    const b = need + leftover;
    const ans = 10 + leftover;
    return {
      id: uid('prob'),
      standardCode: '1.OA.6',
      prompt: `Fill the first ten-frame! ${a} needs ${need} to make 10. Split ${b} into ${need} + ${leftover}. What is 10 + ${leftover}?`,
      expression: `${a} + ${b} = 10 + ${leftover} = ?`,
      answer: String(ans),
      choices: buildNumericChoices(ans, [ans - 1, ans + 1, a + b - 2], 10),
      inputMode: 'choice',
      visualModel: 'ten-frame',
      alternateVisuals: ['ten-frame', 'number-bond'],
      visualData: { a, b, target: 20 },
      nextStepPrompt: `10 full dots + ${leftover} extra dots = ?`,
      hint: `10 + ${leftover} = ${ans}!`,
      strategies: {
        SPLIT: { label: 'Split Second Addend', explanation: `${b} = ${need} + ${leftover}.`, transformedExpression: `${a} + ${need} + ${leftover}` },
        MAKE_10: { label: 'Bridge to 10', explanation: `${a} + ${need} = 10.`, transformedExpression: `10 + ${leftover} = ${ans}` },
        FRIENDLY_CHUNKS: { label: 'Teen Sum', explanation: `10 + ${leftover} = ${ans}.`, transformedExpression: `${ans}` },
      },
    };
  },
};

const equalSignDetour: DetourNode = {
  id: 'g1-detour-equal-sign',
  misconceptionId: 'equal-means-do-something',
  title: 'Detour: Equal Sign Means Same Value',
  misconceptionLabel: 'Treated "=" as "the answer comes next" instead of balance',
  description: 'Use the balance scale to see that both sides of "=" must have the same total.',
  standardCode: '1.OA.7',
  generateProblem: () => {
    const leftA = randInt(3, 6);
    const leftB = randInt(2, 4);
    const total = leftA + leftB;
    const rightA = leftA + 1;
    const rightB = total - rightA;
    return {
      id: uid('prob'),
      standardCode: '1.OA.7',
      prompt: `Both sides must balance to ${total}! Find the missing number: ${leftA} + ${leftB} = ${rightA} + ?`,
      expression: `${leftA} + ${leftB} = ${rightA} + ?`,
      answer: String(rightB),
      choices: buildNumericChoices(rightB, [total, total + rightA, rightB + 1], 1),
      inputMode: 'choice',
      visualModel: 'balance-scale',
      alternateVisuals: ['balance-scale', 'number-bond'],
      visualData: { comparisonItems: { leftLabel: `${leftA} + ${leftB}`, leftVal: total, rightLabel: `${rightA} + ?`, rightVal: total } },
      nextStepPrompt: `Left side is ${total}. What + ${rightA} also equals ${total}?`,
      hint: `${leftA} + ${leftB} = ${total}, and ${rightA} + ${rightB} = ${total}.`,
      strategies: {
        SPLIT: { label: 'Find Left Total', explanation: `${leftA} + ${leftB} = ${total}.`, transformedExpression: `${total} = ${rightA} + ?` },
        MAKE_10: { label: 'Balance Both Sides', explanation: `Make right side equal ${total}.`, transformedExpression: `${rightB}` },
        FRIENDLY_CHUNKS: { label: 'Compensation', explanation: `${rightA} is 1 more than ${leftA}, so ? is 1 less than ${leftB}.`, transformedExpression: `${rightB}` },
      },
    };
  },
};

const placeValueTensDetour: DetourNode = {
  id: 'g1-detour-tens-ones',
  misconceptionId: 'digit-reversal',
  title: 'Detour: Tens Rods vs. Ones Cubes',
  misconceptionLabel: 'Swapped tens and ones digits or added tens to ones',
  description: 'Count 10-rods for the tens digit and unit cubes for the ones digit.',
  standardCode: '1.NBT.2',
  generateProblem: () => {
    const t = randInt(2, 5);
    const o = randInt(1, 7);
    const val = t * 10 + o;
    return {
      id: uid('prob'),
      standardCode: '1.NBT.2',
      prompt: `Count the 10-rods (${t} tens = ${t * 10}) and unit cubes (${o} ones). What number is it?`,
      expression: `${t} tens + ${o} ones = ?`,
      answer: String(val),
      choices: [String(val), String(o * 10 + t), String(t + o), String(val + 10)],
      inputMode: 'choice',
      visualModel: 'base-10',
      alternateVisuals: ['base-10'],
      visualData: { tens: t, ones: o },
      nextStepPrompt: `${t} tens = ${t * 10}, plus ${o} ones.`,
      hint: `${t * 10} + ${o} = ${val} (NOT ${o * 10 + t}!).`,
      strategies: {
        SPLIT: { label: 'Expanded Form', explanation: `${t * 10} + ${o}.`, transformedExpression: String(val) },
        MAKE_10: { label: 'Tens First', explanation: `${t} rods of 10.`, transformedExpression: String(val) },
        FRIENDLY_CHUNKS: { label: 'Place Value', explanation: `${t} in tens, ${o} in ones.`, transformedExpression: String(val) },
      },
    };
  },
};

const clockHandsDetour: DetourNode = {
  id: 'g1-detour-clock',
  misconceptionId: 'swapped-hour-minute-hands',
  title: 'Detour: Short Hour Hand vs. Long Minute Hand',
  misconceptionLabel: 'Swapped hour and minute hands on the analog clock',
  description: 'The short amber hand tells the HOUR; the long cyan hand at 12 means :00 and at 6 means :30.',
  standardCode: '1.MD.3',
  generateProblem: () => {
    const hour = randInt(2, 9);
    return {
      id: uid('prob'),
      standardCode: '1.MD.3',
      prompt: `The SHORT amber hand points at ${hour}. The LONG cyan hand points straight up at 12 (:00). What time is it?`,
      expression: 'Short = ' + hour + ', Long = 12 → ?',
      answer: `${hour}:00`,
      choices: [`${hour}:00`, `12:0${hour}`, `${hour}:30`, `${hour + 1}:00`],
      inputMode: 'choice',
      visualModel: 'measurement-ruler',
      alternateVisuals: ['measurement-ruler'],
      visualData: { subtype: 'clock', hour, minute: 0 },
      nextStepPrompt: 'Read the short amber hand first!',
      hint: `Short hand at ${hour}, long hand at 12 = ${hour}:00.`,
      strategies: {
        SPLIT: { label: 'Short = Hour', explanation: `Amber hand = ${hour}.`, transformedExpression: `${hour}:00` },
        MAKE_10: { label: 'Top = :00', explanation: '12 at top means o’clock (:00).', transformedExpression: `${hour}:00` },
        FRIENDLY_CHUNKS: { label: 'Read Clock', explanation: `${hour}:00`, transformedExpression: `${hour}:00` },
      },
    };
  },
};

const fractionSharesDetour: DetourNode = {
  id: 'g1-detour-shares',
  misconceptionId: 'fraction-share-name-error',
  title: 'Detour: More Equal Shares = Smaller Pieces',
  misconceptionLabel: 'Thought fourths are bigger than halves because 4 > 2',
  description: 'Splitting the same whole into 4 fourths makes smaller pieces than splitting it into 2 halves.',
  standardCode: '1.G.3',
  generateProblem: () => ({
    id: uid('prob'),
    standardCode: '1.G.3',
    prompt: 'Two identical rectangles: one is cut into 2 HALVES, the other into 4 FOURTHS. Which has SMALLER shares?',
    expression: 'Halves (2) vs Fourths (4) → Smaller?',
    answer: 'Fourths (4 shares)',
    choices: ['Fourths (4 shares)', 'Halves (2 shares)', 'Both are the exact same size'],
    inputMode: 'choice',
    visualModel: 'fraction-bar',
    alternateVisuals: ['fraction-bar'],
    visualData: { numerator: 1, denominator: 4, shape: 'rectangle' },
    nextStepPrompt: 'Cutting into MORE equal pieces makes EACH piece smaller!',
    hint: '4 equal cuts make smaller pieces than 2 equal cuts → Fourths!',
    strategies: {
      SPLIT: { label: 'Compare Cuts', explanation: '4 cuts vs 2 cuts.', transformedExpression: 'Fourths (4 shares)' },
      MAKE_10: { label: 'Share Size', explanation: '1/4 < 1/2.', transformedExpression: 'Fourths (4 shares)' },
      FRIENDLY_CHUNKS: { label: 'More = Smaller', explanation: 'Fourths', transformedExpression: 'Fourths (4 shares)' },
    },
  }),
};

const g1OaNodes: CurriculumNode[] = [
  {
    id: 'g1-oa-0',
    title: 'Count On / Count Back Strategy',
    shortLabel: 'Count On ±2/3',
    standardCode: '1.OA.5',
    description: 'Relate counting to addition and subtraction (e.g., counting on 2 to add 2).',
    tutorTip: 'Start at the LARGER number and hop forward (for +) or backward (for −)!',
    generateProblem: () => {
      const a = randInt(7, 14);
      const b = randInt(2, 3);
      const ans = a + b;
      return {
        id: uid('prob'),
        standardCode: '1.OA.5',
        prompt: `Lock ${a} in your head and count on ${b}!`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 1, ans + 1, a], 2),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'ten-frame'],
        visualData: { min: a - 2, max: ans + 2, start: a, jumps: Array(b).fill(1) },
        nextStepPrompt: `Say "${a}", then hop +${b} right.`,
        hint: `${a} + ${b} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Hop by 1s', explanation: `${a} + ${Array(b).fill(1).join(' + ')}.`, transformedExpression: `${a} → ${ans}` },
          MAKE_10: { label: '10-Check', explanation: 'See if you cross 10.', transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: `Count On ${b}`, explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-oa-1b',
    title: 'Doubles + 1 (Near-Doubles ≤20)',
    shortLabel: 'Near-Doubles',
    standardCode: '1.OA.6',
    description: 'Create easier known sums using doubles + 1 (e.g., 6 + 7 = 6 + 6 + 1 = 13).',
    tutorTip: 'Spot neighbors like 6 + 7 or 7 + 8: double the smaller number and add 1!',
    generateProblem: () => {
      const n = randInt(5, 8);
      const ans = n + n + 1;
      return {
        id: uid('prob'),
        standardCode: '1.OA.6',
        prompt: `Use a known double! Turn ${n} + ${n + 1} into (${n} + ${n}) + 1:`,
        expression: `${n} + ${n + 1} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [n * 2, ans + 1, ans - 1], 5),
        inputMode: 'number',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a: n, b: n + 1, target: 20 },
        nextStepPrompt: `Double ${n} = ${n * 2}, then + 1!`,
        hint: `${n} + ${n} + 1 = ${n * 2} + 1 = ${ans}.`,
        strategies: {
          SPLIT: { label: `Split ${n + 1}`, explanation: `${n + 1} = ${n} + 1.`, transformedExpression: `(${n} + ${n}) + 1` },
          MAKE_10: { label: '10-Anchor', explanation: `Also 10 + ${ans - 10}.`, transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: `Double ${n} + 1`, explanation: `${n * 2} + 1 = ${ans}.`, transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-oa-3',
    title: 'Make a Ten Strategy (8 + 5)',
    shortLabel: 'Make a Ten',
    standardCode: '1.OA.6',
    description: 'Decompose an addend to make 10 first (e.g., 8 + 5 → 8 + 2 + 3 = 10 + 3 = 13).',
    tutorTip: 'Greg Tang core move: Always ask "How many does the bigger number need to become 10?"',
    generateProblem: () => {
      const a = pickRandom([7, 8, 9]);
      const need = 10 - a;
      const leftover = randInt(2, 6);
      const b = need + leftover;
      const ans = 10 + leftover;
      return {
        id: uid('prob'),
        standardCode: '1.OA.6',
        prompt: `Use Make-a-Ten! Break ${b} apart so ${a} can become 10.`,
        expression: `${a} + ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 1, ans + 1, ans + 2], 10),
        inputMode: 'number',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond', 'number-line'],
        visualData: { a, b, target: 20 },
        nextStepPrompt: `${a} needs ${need} to make 10. Split ${b} into ${need} + ${leftover}.`,
        hint: `${a} + ${b} = (${a} + ${need}) + ${leftover} = 10 + ${leftover} = ${ans}.`,
        strategies: {
          SPLIT: { label: `Split ${b}`, explanation: `Break ${b} into ${need} + ${leftover}.`, transformedExpression: `${a} + (${need} + ${leftover})` },
          MAKE_10: { label: 'Make 10', explanation: `Move ${need} to ${a} to make 10.`, transformedExpression: `10 + ${leftover} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Teen Sum', explanation: `10 + ${leftover} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-oa-4',
    title: 'Decompose Down to 10 (13 - 4)',
    shortLabel: 'Sub via 10',
    standardCode: '1.OA.6',
    description: 'Subtract by decomposing down to 10 first (e.g., 13 - 4 = 13 - 3 - 1 = 10 - 1 = 9).',
    tutorTip: 'Show on the number line: jump back to 10 first, then subtract the rest!',
    generateProblem: () => {
      const total = randInt(12, 16);
      const toTen = total - 10;
      const extra = randInt(1, 3);
      const sub = toTen + extra;
      const ans = 10 - extra;
      return {
        id: uid('prob'),
        standardCode: '1.OA.6',
        prompt: `Subtract by stepping down to 10 first!`,
        expression: `${total} - ${sub} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 1, ans + 1, total - toTen], 1),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'ten-frame'],
        visualData: { min: 5, max: total + 1, start: total, jumps: [-toTen, -extra] },
        nextStepPrompt: `First subtract ${toTen} to land on 10, then subtract ${extra} more.`,
        hint: `${total} - ${toTen} = 10, then 10 - ${extra} = ${ans}.`,
        strategies: {
          SPLIT: { label: `Split ${sub}`, explanation: `${sub} = ${toTen} + ${extra}.`, transformedExpression: `${total} - ${toTen} - ${extra}` },
          MAKE_10: { label: 'Land on 10', explanation: `${total} - ${toTen} = 10.`, transformedExpression: `10 - ${extra} = ${ans}` },
          FRIENDLY_CHUNKS: { label: '10-Complement', explanation: `10 minus ${extra} is ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-oa-2',
    title: 'Add 3 Numbers (Make 10 First)',
    shortLabel: '3-Addend 10',
    standardCode: '1.OA.2 / 1.OA.3',
    description: 'Use the associative property to group two numbers that make 10 first (e.g., 2 + 6 + 4 = 2 + 10).',
    tutorTip: 'Ask: "Which two numbers are Make-10 buddies?" before adding the third.',
    generateProblem: () => {
      const a = randInt(2, 8);
      const b = 10 - a;
      const c = randInt(2, 9);
      const ans = 10 + c;
      const order = pickRandom([
        [a, b, c],
        [c, a, b],
        [a, c, b],
      ]);
      return {
        id: uid('prob'),
        standardCode: '1.OA.3',
        prompt: `Spot the Make-10 buddies first! Add: ${order[0]} + ${order[1]} + ${order[2]}`,
        expression: `${order[0]} + ${order[1]} + ${order[2]} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans - 1, ans + 1, 10], 10),
        inputMode: 'number',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a: 10, b: c, target: 20 },
        nextStepPrompt: `Group ${a} + ${b} = 10, then add ${c}!`,
        hint: `${a} + ${b} = 10, and 10 + ${c} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Reorder', explanation: `Group (${a} + ${b}) + ${c}.`, transformedExpression: `(${a} + ${b}) + ${c}` },
          MAKE_10: { label: 'Make 10 Buddies', explanation: `${a} + ${b} = 10!`, transformedExpression: `10 + ${c} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Ten + Ones', explanation: `10 and ${c} make ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-oa-5',
    title: 'Fact Families & Inverse Ops',
    shortLabel: 'Fact Families',
    standardCode: '1.OA.4 / 1.OA.6',
    description: 'Understand subtraction as an unknown-addend problem using fact families.',
    tutorTip: 'Use the number bond triangle: the same 3 numbers make 2 addition and 2 subtraction facts.',
    generateProblem: () => {
      const partA = randInt(4, 9);
      const partB = randInt(3, 8);
      const whole = partA + partB;
      return {
        id: uid('prob'),
        standardCode: '1.OA.4',
        prompt: `You know ${partA} + ${partB} = ${whole}. Use that fact family to solve ${whole} - ${partA}!`,
        expression: `${whole} - ${partA} = ?`,
        answer: String(partB),
        choices: buildNumericChoices(partB, [whole, partA, partB + 1], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'balance-scale'],
        visualData: { whole, partA, partB },
        nextStepPrompt: `If ${partA} + ${partB} = ${whole}, then ${whole} - ${partA} must be...`,
        hint: `The missing partner in the bond (${whole}, ${partA}, ?) is ${partB}.`,
        strategies: {
          SPLIT: { label: 'Number Bond', explanation: `${whole} splits into ${partA} and ${partB}.`, transformedExpression: `${whole} = ${partA} + ${partB}` },
          MAKE_10: { label: 'Think Addition', explanation: `${partA} + ? = ${whole}.`, transformedExpression: `${partB}` },
          FRIENDLY_CHUNKS: { label: 'Inverse Fact', explanation: `Same 3 numbers in the family.`, transformedExpression: `${partB}` },
        },
        diagnoseMisconception: () => 'equal-means-do-something',
      };
    },
    detours: [equalSignDetour],
  },
  {
    id: 'g1-oa-6',
    title: 'Equal Sign: True or False?',
    shortLabel: 'True / False =',
    standardCode: '1.OA.7',
    description: 'Determine if addition and subtraction equations (like 5 + 2 = 2 + 5 or 7 = 8 - 1) are true or false.',
    tutorTip: 'Remind students "=" means "is the same value as", not "the answer is".',
    generateProblem: () => {
      const isTrue = randInt(0, 1) === 1;
      const a = randInt(4, 8);
      const b = randInt(2, 5);
      const sum = a + b;
      const expr = isTrue
        ? pickRandom([`${sum} = ${a} + ${b}`, `${a} + ${b} = ${b} + ${a}`, `${sum - 1} + 1 = ${a} + ${b}`])
        : pickRandom([`${a} + ${b} = ${sum + 1}`, `${sum} = ${a} + ${b - 1}`, `${a} + 1 = ${b} + 2`]);
      return {
        id: uid('prob'),
        standardCode: '1.OA.7',
        prompt: 'Does the left side equal the right side? Is this equation TRUE or FALSE?',
        expression: expr,
        answer: isTrue ? 'TRUE' : 'FALSE',
        choices: ['TRUE', 'FALSE'],
        inputMode: 'choice',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale'],
        visualData: { comparisonItems: { leftLabel: expr.split('=')[0].trim(), leftVal: sum, rightLabel: expr.split('=')[1].trim(), rightVal: isTrue ? sum : sum + 1 } },
        nextStepPrompt: 'Evaluate both sides of the "=" sign.',
        hint: isTrue ? 'Both sides have the exact same value!' : 'The two sides do NOT have the same value.',
        strategies: {
          SPLIT: { label: 'Eval Left & Right', explanation: 'Compute each side separately.', transformedExpression: expr },
          MAKE_10: { label: 'Balance Check', explanation: 'Does the scale stay level?', transformedExpression: isTrue ? 'Balanced' : 'Tilted' },
          FRIENDLY_CHUNKS: { label: 'Compare Parts', explanation: 'Look for matching totals.', transformedExpression: isTrue ? 'TRUE' : 'FALSE' },
        },
        diagnoseMisconception: () => 'equal-means-do-something',
      };
    },
    detours: [equalSignDetour],
  },
  {
    id: 'g1-oa-7',
    title: 'Word Problems & Unknowns in All Positions',
    shortLabel: 'Unknowns ≤20',
    standardCode: '1.OA.1 / 1.OA.8',
    description: 'Solve word problems within 20 and find unknown whole numbers (8 + ? = 11, 5 = [] - 3).',
    tutorTip: 'Use the balance scale or number bond to see if the unknown is a PART or the WHOLE.',
    generateProblem: () => {
      const type = randInt(0, 1);
      if (type === 0) {
        const a = randInt(6, 9);
        const ans = randInt(3, 7);
        const total = a + ans;
        return {
          id: uid('prob'),
          standardCode: '1.OA.8',
          prompt: `Maya had ${a} tokens. She won some more and now has ${total}. Solve ${a} + ? = ${total}:`,
          expression: `${a} + ? = ${total}`,
          answer: String(ans),
          choices: buildNumericChoices(ans, [total + a, ans + 1, ans - 1], 1),
          inputMode: 'number',
          visualModel: 'balance-scale',
          alternateVisuals: ['balance-scale', 'number-bond'],
          visualData: { comparisonItems: { leftLabel: `${a} + ?`, leftVal: total, rightLabel: String(total), rightVal: total } },
          nextStepPrompt: `What goes with ${a} to make ${total}?`,
          hint: `${a} + ${10 - a} = 10, plus ${total - 10} = ${ans}.`,
          strategies: {
            SPLIT: { label: 'Whole - Part', explanation: `${total} - ${a}.`, transformedExpression: `${total} - ${a}` },
            MAKE_10: { label: 'Bridge 10', explanation: `${a} → 10 (+${10 - a}) → ${total} (+${total - 10}).`, transformedExpression: `${ans}` },
            FRIENDLY_CHUNKS: { label: 'Count Up', explanation: `From ${a} to ${total}.`, transformedExpression: `${ans}` },
          },
          diagnoseMisconception: () => 'equal-means-do-something',
        };
      }
      const part = randInt(3, 6);
      const sub = randInt(2, 5);
      const ans = part + sub;
      return {
        id: uid('prob'),
        standardCode: '1.OA.8',
        prompt: `Find the unknown starting number: ${part} = ? - ${sub}`,
        expression: `${part} = ? - ${sub}`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [part - sub, part, ans + 1], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'balance-scale'],
        visualData: { whole: ans, partA: part, partB: sub },
        nextStepPrompt: `If you take away ${sub} and have ${part} left, how many did you start with?`,
        hint: `Put ${part} and ${sub} back together: ${part} + ${sub} = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Find Whole', explanation: `The missing number is the whole!`, transformedExpression: `${part} + ${sub}` },
          MAKE_10: { label: 'Recombine', explanation: `Add back ${sub}.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Fact Family', explanation: `${ans} - ${sub} = ${part}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'equal-means-do-something',
      };
    },
    detours: [equalSignDetour],
  },
];

const g1NbtNodes: CurriculumNode[] = [
  {
    id: 'g1-nbt-1',
    title: 'Count & Read up to 120',
    shortLabel: 'Count to 120',
    standardCode: '1.NBT.1',
    description: 'Count forward past 100 up to 120 from any starting number.',
    tutorTip: 'Watch the transition 99 → 100 → 101 (students often write 1001).',
    generateProblem: () => {
      const start = randInt(98, 117);
      const ans = start + 1;
      return {
        id: uid('prob'),
        standardCode: '1.NBT.1',
        prompt: `Counting past 100! What number comes right after ${start}?`,
        expression: `${start - 1}, ${start}, ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [start + 10, 1001, ans + 1], 90),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: start - 2, max: start + 4, start, jumps: [1] },
        nextStepPrompt: 'Add 1 more to ' + start + '.',
        hint: `${start} + 1 = ${ans}.`,
        strategies: {
          SPLIT: { label: '100 + Rest', explanation: start >= 100 ? `100 + ${start - 100} + 1` : `99 + 1 = 100`, transformedExpression: `${ans}` },
          MAKE_10: { label: 'Benchmark 100', explanation: 'Anchor at 100.', transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Step +1', explanation: `Next number is ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'over-100-place-value',
      };
    },
    detours: [
      {
        id: 'g1-nbt-1-detour',
        misconceptionId: 'over-100-place-value',
        title: 'Detour: Crossing 100 Cleanly',
        misconceptionLabel: 'Miswrote numbers between 100 and 120',
        description: 'See numbers 101–119 as 100 + a 1-digit or teen number.',
        standardCode: '1.NBT.1',
        generateProblem: () => {
          const extra = randInt(1, 9);
          return {
            id: uid('prob'),
            standardCode: '1.NBT.1',
            prompt: `100 + ${extra} ones = ? (Careful: only 3 digits!)`,
            expression: `100 + ${extra} = ?`,
            answer: String(100 + extra),
            choices: [String(100 + extra), `100${extra}`, String(10 + extra), String(110 + extra)],
            inputMode: 'choice',
            visualModel: 'base-10',
            alternateVisuals: ['base-10'],
            visualData: { hundreds: 1, tens: 0, ones: extra },
            nextStepPrompt: 'Put the ' + extra + ' in the ones place!',
            hint: `1 hundred, 0 tens, ${extra} ones = ${100 + extra}.`,
            strategies: {
              SPLIT: { label: 'H-T-O', explanation: `1 hundred + 0 tens + ${extra} ones.`, transformedExpression: `${100 + extra}` },
              MAKE_10: { label: '100 Anchor', explanation: '100 + ones.', transformedExpression: `${100 + extra}` },
              FRIENDLY_CHUNKS: { label: '3 Digits', explanation: 'Replace the last 0.', transformedExpression: `${100 + extra}` },
            },
          };
        },
      },
    ],
  },
  {
    id: 'g1-nbt-2',
    title: 'Tens & Ones Place Value (10–99)',
    shortLabel: 'Tens & Ones',
    standardCode: '1.NBT.2',
    description: 'Understand two-digit numbers as bundles of tens and leftover ones.',
    tutorTip: 'Ask: "How many 10-rods and how many unit cubes?"',
    generateProblem: () => {
      const tens = randInt(2, 8);
      const ones = randInt(1, 9);
      const val = tens * 10 + ones;
      return {
        id: uid('prob'),
        standardCode: '1.NBT.2',
        prompt: `What number is ${tens} tens and ${ones} ones?`,
        expression: `${tens * 10} + ${ones} = ?`,
        answer: String(val),
        choices: buildNumericChoices(val, [ones * 10 + tens, tens + ones, val + 10], 10),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-bond'],
        visualData: { tens, ones },
        nextStepPrompt: `Combine ${tens} ten-rods (${tens * 10}) and ${ones} ones.`,
        hint: `${tens} tens = ${tens * 10}, plus ${ones} = ${val}.`,
        strategies: {
          SPLIT: { label: 'Expanded Form', explanation: `${tens * 10} + ${ones}.`, transformedExpression: `${tens * 10} + ${ones}` },
          MAKE_10: { label: 'Count Tens', explanation: `${tens} rods of 10.`, transformedExpression: `${val}` },
          FRIENDLY_CHUNKS: { label: 'Place Value', explanation: `${tens} in tens, ${ones} in ones.`, transformedExpression: `${val}` },
        },
        diagnoseMisconception: () => 'digit-reversal',
      };
    },
    detours: [placeValueTensDetour],
  },
  {
    id: 'g1-nbt-3',
    title: 'Compare 2-Digit Numbers (>, <, =)',
    shortLabel: 'Compare ≤99',
    standardCode: '1.NBT.3',
    description: 'Compare two 2-digit numbers by comparing the tens digit first, then the ones.',
    tutorTip: 'Always compare the TENS rods first!',
    generateProblem: () => {
      const t1 = randInt(2, 8);
      const t2 = pickRandom([t1, t1 + 1, t1 - 1]);
      const o1 = randInt(1, 9);
      const o2 = randInt(1, 9);
      const a = t1 * 10 + o1;
      const b = t2 * 10 + o2;
      const sym = a > b ? '>' : a < b ? '<' : '=';
      return {
        id: uid('prob'),
        standardCode: '1.NBT.3',
        prompt: `Compare ${a} and ${b}. Look at the tens first!`,
        expression: `${a}  [ ? ]  ${b}`,
        answer: sym,
        choices: ['>', '<', '='],
        inputMode: 'comparison',
        visualModel: 'balance-scale',
        alternateVisuals: ['balance-scale', 'base-10'],
        visualData: { comparisonItems: { leftLabel: String(a), leftVal: a, rightLabel: String(b), rightVal: b } },
        nextStepPrompt: `Compare ${t1} tens vs ${t2} tens.`,
        hint: `${a} ${sym} ${b}.`,
        strategies: {
          SPLIT: { label: 'Tens First', explanation: `${t1 * 10} vs ${t2 * 10}.`, transformedExpression: `${a} ${sym} ${b}` },
          MAKE_10: { label: 'Compare Ones', explanation: t1 === t2 ? `Tens match, compare ${o1} vs ${o2}.` : `Tens decide it!`, transformedExpression: `${a} ${sym} ${b}` },
          FRIENDLY_CHUNKS: { label: 'Scale Check', explanation: 'Heavier side tips down.', transformedExpression: `${a} ${sym} ${b}` },
        },
        diagnoseMisconception: () => 'digit-reversal',
      };
    },
    detours: [placeValueTensDetour],
  },
  {
    id: 'g1-nbt-4',
    title: 'Add 2-Digit + 1-Digit (No Compose)',
    shortLabel: '2D + 1D Easy',
    standardCode: '1.NBT.4',
    description: 'Add a 2-digit number and a 1-digit number by combining ones.',
    tutorTip: 'Keep the tens whole and add the ones!',
    generateProblem: () => {
      const tens = randInt(2, 7);
      const o1 = randInt(1, 5);
      const o2 = randInt(1, 9 - o1);
      const a = tens * 10 + o1;
      const ans = a + o2;
      return {
        id: uid('prob'),
        standardCode: '1.NBT.4',
        prompt: `Keep the tens (${tens * 10}) and add the ones (${o1} + ${o2})!`,
        expression: `${a} + ${o2} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [ans + 10, ans - 1, ans + 1], 10),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: { tens, ones: o1, secondNumber: { tens: 0, ones: o2 } },
        nextStepPrompt: `Add ones: ${o1} + ${o2}, then attach ${tens * 10}.`,
        hint: `${tens * 10} + (${o1} + ${o2}) = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Tens + Ones', explanation: `${tens * 10} + ${o1} + ${o2}.`, transformedExpression: `${tens * 10} + (${o1} + ${o2})` },
          MAKE_10: { label: 'Check < 10 Ones', explanation: `${o1} + ${o2} < 10, no new ten!`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Count On', explanation: `Start at ${a}, +${o2}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'digit-reversal',
      };
    },
    detours: [placeValueTensDetour],
  },
  {
    id: 'g1-nbt-5',
    title: 'Add 2-Digit + 1-Digit (Compose Ten)',
    shortLabel: '2D + 1D → 10',
    standardCode: '1.NBT.4',
    description: 'Compose a new ten when adding a 2-digit number and a 1-digit number.',
    tutorTip: 'Greg Tang method: Make the next decade first! e.g. 28 + 5 → 28 + 2 + 3 = 30 + 3.',
    generateProblem: () => {
      const tens = randInt(2, 6);
      const o1 = pickRandom([7, 8, 9]);
      const need = 10 - o1;
      const leftover = randInt(2, 5);
      const add = need + leftover;
      const a = tens * 10 + o1;
      const nextDecade = (tens + 1) * 10;
      const ans = nextDecade + leftover;
      return {
        id: uid('prob'),
        standardCode: '1.NBT.4',
        prompt: `Compose a new ten! Jump from ${a} to ${nextDecade} first.`,
        expression: `${a} + ${add} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [tens * 10 + leftover, ans + 10, ans - 1], 20),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: a - 2, max: ans + 3, start: a, jumps: [need, leftover] },
        nextStepPrompt: `Split ${add} into ${need} (to hit ${nextDecade}) + ${leftover}.`,
        hint: `${a} + ${need} = ${nextDecade}, then ${nextDecade} + ${leftover} = ${ans}.`,
        strategies: {
          SPLIT: { label: `Split ${add}`, explanation: `${add} = ${need} + ${leftover}.`, transformedExpression: `${a} + ${need} + ${leftover}` },
          MAKE_10: { label: `Hit ${nextDecade}`, explanation: `${a} + ${need} = ${nextDecade}.`, transformedExpression: `${nextDecade} + ${leftover} = ${ans}` },
          FRIENDLY_CHUNKS: { label: 'Compose Ten', explanation: `${o1} + ${add} makes 1 ten + ${leftover} ones.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-nbt-6',
    title: 'Add & Subtract Multiples of 10',
    shortLabel: '± Multiples 10',
    standardCode: '1.NBT.4 / 1.NBT.6',
    description: 'Add a 2-digit number + multiple of 10, and subtract multiples of 10 (10–90).',
    tutorTip: 'Notice the ones digit does NOT change when adding or subtracting multiples of 10!',
    generateProblem: () => {
      const isAdd = randInt(0, 1) === 1;
      if (isAdd) {
        const t1 = randInt(2, 5);
        const o1 = randInt(1, 9);
        const t2 = randInt(1, 4);
        const a = t1 * 10 + o1;
        const b = t2 * 10;
        const ans = a + b;
        return {
          id: uid('prob'),
          standardCode: '1.NBT.4',
          prompt: `Add ${b} (${t2} tens) to ${a}. The ones stay ${o1}!`,
          expression: `${a} + ${b} = ?`,
          answer: String(ans),
          choices: buildNumericChoices(ans, [ans - 10, ans + 10, a + t2], 20),
          inputMode: 'number',
          visualModel: 'base-10',
          alternateVisuals: ['base-10', 'number-line'],
          visualData: { tens: t1, ones: o1, secondNumber: { tens: t2, ones: 0 } },
          nextStepPrompt: `Add tens: ${t1 * 10} + ${b}, then keep +${o1}.`,
          hint: `${t1} tens + ${t2} tens = ${t1 + t2} tens, and ${o1} ones = ${ans}.`,
          strategies: {
            SPLIT: { label: 'Tens + Tens', explanation: `(${t1 * 10} + ${b}) + ${o1}.`, transformedExpression: `${(t1 + t2) * 10} + ${o1}` },
            MAKE_10: { label: 'Ones Unchanged', explanation: `${o1} + 0 = ${o1}.`, transformedExpression: `${ans}` },
            FRIENDLY_CHUNKS: { label: 'Jump by 10s', explanation: `Hop +10 ${t2} times.`, transformedExpression: `${ans}` },
          },
          diagnoseMisconception: () => 'digit-reversal',
        };
      }
      const t1 = randInt(5, 9);
      const t2 = randInt(2, t1 - 1);
      const a = t1 * 10;
      const b = t2 * 10;
      const ans = a - b;
      return {
        id: uid('prob'),
        standardCode: '1.NBT.6',
        prompt: `Subtract ${t2} tens (${b}) from ${t1} tens (${a}):`,
        expression: `${a} - ${b} = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [t1 - t2, ans + 10, a + b], 10),
        inputMode: 'number',
        visualModel: 'number-line',
        alternateVisuals: ['number-line', 'base-10'],
        visualData: { min: 0, max: a + 10, start: a, jumps: Array(t2).fill(-10) },
        nextStepPrompt: `${t1} tens - ${t2} tens = ? tens.`,
        hint: `${t1} - ${t2} = ${t1 - t2} tens = ${ans}.`,
        strategies: {
          SPLIT: { label: 'Subtract Tens', explanation: `${t1} tens - ${t2} tens.`, transformedExpression: `${t1 - t2} tens` },
          MAKE_10: { label: 'Keep Zero', explanation: 'Ones digit stays 0.', transformedExpression: String(ans) },
          FRIENDLY_CHUNKS: { label: 'Hop Back 10s', explanation: String(ans), transformedExpression: String(ans) },
        },
        diagnoseMisconception: () => 'digit-reversal',
      };
    },
    detours: [placeValueTensDetour],
  },
  {
    id: 'g1-nbt-7',
    title: 'Mentally 10 More / 10 Less',
    shortLabel: '10 More/Less',
    standardCode: '1.NBT.5',
    description: 'Mentally find 10 more or 10 less than a two-digit number without counting.',
    tutorTip: 'Only the tens digit changes by ±1; the ones digit stays identical.',
    generateProblem: () => {
      const tens = randInt(2, 8);
      const ones = randInt(1, 9);
      const n = tens * 10 + ones;
      const isMore = randInt(0, 1) === 1;
      const ans = isMore ? n + 10 : n - 10;
      return {
        id: uid('prob'),
        standardCode: '1.NBT.5',
        prompt: `Without counting by ones: what is 10 ${isMore ? 'MORE' : 'LESS'} than ${n}?`,
        expression: `${n} ${isMore ? '+' : '-'} 10 = ?`,
        answer: String(ans),
        choices: buildNumericChoices(ans, [isMore ? n + 1 : n - 1, isMore ? n - 10 : n + 10, ans + 1], 10),
        inputMode: 'number',
        visualModel: 'base-10',
        alternateVisuals: ['base-10', 'number-line'],
        visualData: { tens, ones, secondNumber: isMore ? { tens: 1, ones: 0 } : undefined },
        nextStepPrompt: `Change the tens digit (${tens}) by ${isMore ? '+1' : '-1'}. Keep ${ones}!`,
        hint: `${tens} tens ${isMore ? '+ 1 ten' : '- 1 ten'} = ${isMore ? tens + 1 : tens - 1} tens → ${ans}.`,
        strategies: {
          SPLIT: { label: 'Tens Digit Only', explanation: `${tens} → ${isMore ? tens + 1 : tens - 1}, ones stay ${ones}.`, transformedExpression: `${ans}` },
          MAKE_10: { label: '10-Rod Shift', explanation: `${isMore ? 'Add' : 'Remove'} 1 ten-rod.`, transformedExpression: `${ans}` },
          FRIENDLY_CHUNKS: { label: 'Mental Jump', explanation: `${n} ${isMore ? '+ 10' : '- 10'} = ${ans}.`, transformedExpression: `${ans}` },
        },
        diagnoseMisconception: () => 'digit-reversal',
      };
    },
    detours: [placeValueTensDetour],
  },
];

const g1MdNodes: CurriculumNode[] = [
  {
    id: 'g1-md-1',
    title: 'Indirect Length & Transitivity',
    shortLabel: 'Order Lengths',
    standardCode: '1.MD.1',
    description: 'Order three objects by length and compare two indirectly using a third object.',
    tutorTip: 'If A > B and B > C, then A > C without even putting A next to C!',
    generateProblem: () => {
      const a = randInt(7, 10);
      const b = randInt(4, 6);
      const c = randInt(1, 3);
      return {
        id: uid('prob'),
        standardCode: '1.MD.1',
        prompt: `Rod A (${a} units) is longer than Rod B (${b}). Rod B is longer than Rod C (${c}). Which is LONGEST?`,
        expression: `A > B > C → Longest?`,
        answer: 'Rod A',
        choices: ['Rod A', 'Rod B', 'Rod C'],
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'ruler', lengthValue: a, secondLengthValue: b, unit: 'cubes' },
        nextStepPrompt: 'Compare A, B, and C using the middle rod B.',
        hint: 'Since A > B and B > C, Rod A is the longest.',
        strategies: {
          SPLIT: { label: 'Chain Order', explanation: 'A > B and B > C.', transformedExpression: 'A > B > C' },
          MAKE_10: { label: 'Benchmark B', explanation: 'Use B as the middle benchmark.', transformedExpression: 'Rod A' },
          FRIENDLY_CHUNKS: { label: 'Transitivity', explanation: 'Longest is Rod A.', transformedExpression: 'Rod A' },
        },
        diagnoseMisconception: () => 'swapped-hour-minute-hands',
      };
    },
    detours: [clockHandsDetour],
  },
  {
    id: 'g1-md-2',
    title: 'Iterate Length Units (No Gaps)',
    shortLabel: 'Unit Iteration',
    standardCode: '1.MD.2',
    description: 'Measure length as a whole number of equal-size length units laid end-to-end with no gaps or overlaps.',
    tutorTip: 'Emphasize: NO gaps and NO overlaps!',
    generateProblem: () => {
      const len = randInt(4, 10);
      return {
        id: uid('prob'),
        standardCode: '1.MD.2',
        prompt: `How many unit cubes long is the cyan bar? (No gaps, no overlaps!)`,
        expression: `Length = ? cubes`,
        answer: String(len),
        choices: buildNumericChoices(len, [len - 1, len + 1, len + 2], 1),
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'ruler', lengthValue: len, unit: 'cubes' },
        nextStepPrompt: 'Count the equal unit cubes from 0 to the end of the bar.',
        hint: `The bar spans ${len} equal cubes.`,
        strategies: {
          SPLIT: { label: 'Count End-to-End', explanation: 'Each cube = 1 unit.', transformedExpression: `${len} cubes` },
          MAKE_10: { label: '5-Mark', explanation: len >= 5 ? `5 + ${len - 5}` : `${len}`, transformedExpression: `${len}` },
          FRIENDLY_CHUNKS: { label: 'Group by 2s', explanation: 'Count cubes in pairs.', transformedExpression: `${len}` },
        },
        diagnoseMisconception: () => 'swapped-hour-minute-hands',
      };
    },
    detours: [clockHandsDetour],
  },
  {
    id: 'g1-md-3a',
    title: 'Tell Time to the Hour (:00)',
    shortLabel: 'Time (:00)',
    standardCode: '1.MD.3',
    description: 'Tell and write time in hours using analog and digital clocks.',
    tutorTip: 'Short hand points at the hour; long hand points straight up at 12 (:00)!',
    generateProblem: () => {
      const hour = randInt(1, 12);
      const timeStr = `${hour}:00`;
      const wrong1 = `${hour}:30`;
      const wrong2 = `12:${hour < 10 ? '0' + hour : hour}`;
      const wrong3 = `${hour === 12 ? 1 : hour + 1}:00`;
      return {
        id: uid('prob'),
        standardCode: '1.MD.3',
        prompt: 'The long minute hand is straight up at 12. What o’clock time does the clock show?',
        expression: 'Clock Time = ?',
        answer: timeStr,
        choices: [timeStr, wrong1, wrong2, wrong3].sort(),
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'clock', hour, minute: 0 },
        nextStepPrompt: 'Read the short amber hour hand.',
        hint: `Short hand at ${hour}, long hand at 12 = ${timeStr}.`,
        strategies: {
          SPLIT: { label: 'Hour + :00', explanation: `Hour = ${hour}, Minute = 00.`, transformedExpression: timeStr },
          MAKE_10: { label: 'Top = 00', explanation: '12 at top means 00 minutes.', transformedExpression: timeStr },
          FRIENDLY_CHUNKS: { label: 'O’Clock', explanation: timeStr, transformedExpression: timeStr },
        },
        diagnoseMisconception: () => 'swapped-hour-minute-hands',
      };
    },
    detours: [clockHandsDetour],
  },
  {
    id: 'g1-md-3',
    title: 'Tell Time to the Half-Hour (:30)',
    shortLabel: 'Time (:30)',
    standardCode: '1.MD.3',
    description: 'Tell and write time in half-hours using analog and digital clocks.',
    tutorTip: 'At :30, the short hour hand is HALFWAY past the hour, and the long hand points to 6!',
    generateProblem: () => {
      const hour = randInt(1, 11);
      const timeStr = `${hour}:30`;
      const wrong1 = `${hour}:00`;
      const wrong2 = `${hour + 1}:30`;
      const wrong3 = `6:${hour < 10 ? '0' + hour : hour}`;
      return {
        id: uid('prob'),
        standardCode: '1.MD.3',
        prompt: 'The long cyan minute hand points down at 6 (halfway = :30). What time is it?',
        expression: `Clock Time = ?`,
        answer: timeStr,
        choices: [timeStr, wrong1, wrong2, wrong3].sort(),
        inputMode: 'choice',
        visualModel: 'measurement-ruler',
        alternateVisuals: ['measurement-ruler'],
        visualData: { subtype: 'clock', hour, minute: 30 },
        nextStepPrompt: `The short amber hand just passed ${hour} (not yet at ${hour + 1}).`,
        hint: `Half past ${hour} = ${timeStr}.`,
        strategies: {
          SPLIT: { label: 'Hour + :30', explanation: `Past ${hour}, at 6 (:30).`, transformedExpression: timeStr },
          MAKE_10: { label: 'Half Circle', explanation: 'Halfway around = 30 min.', transformedExpression: timeStr },
          FRIENDLY_CHUNKS: { label: 'Half Past', explanation: timeStr, transformedExpression: timeStr },
        },
        diagnoseMisconception: () => 'swapped-hour-minute-hands',
      };
    },
    detours: [clockHandsDetour],
  },
  {
    id: 'g1-md-4a',
    title: 'Organize & Total 3-Category Data',
    shortLabel: 'Total Data',
    standardCode: '1.MD.4',
    description: 'Organize data with up to three categories and find the total number of data points.',
    tutorTip: 'Look for a Make-10 pair among the 3 category counts first!',
    generateProblem: () => {
      const a = randInt(2, 7);
      const b = 10 - a;
      const c = randInt(2, 6);
      const total = 10 + c;
      return {
        id: uid('prob'),
        standardCode: '1.MD.4',
        prompt: `Class vote: ${a} picked Dogs, ${b} picked Cats, and ${c} picked Birds. How many total votes?`,
        expression: `${a} + ${b} + ${c} = ?`,
        answer: String(total),
        choices: buildNumericChoices(total, [a + b, total - 1, total + 2], 4),
        inputMode: 'number',
        visualModel: 'ten-frame',
        alternateVisuals: ['ten-frame', 'number-bond'],
        visualData: { a: 10, b: c, target: 20 },
        nextStepPrompt: `Pair ${a} + ${b} = 10, then add ${c}!`,
        hint: `${a} + ${b} = 10, plus ${c} = ${total} total votes.`,
        strategies: {
          SPLIT: { label: 'Make 10 First', explanation: `(${a} + ${b}) + ${c}.`, transformedExpression: `10 + ${c}` },
          MAKE_10: { label: '10-Buddies', explanation: `${a} + ${b} = 10.`, transformedExpression: String(total) },
          FRIENDLY_CHUNKS: { label: 'Total Votes', explanation: String(total), transformedExpression: String(total) },
        },
        diagnoseMisconception: () => 'make-ten-split-error',
      };
    },
    detours: [makeTenDetour],
  },
  {
    id: 'g1-md-4',
    title: 'Compare Data Categories',
    shortLabel: 'More / Less Data',
    standardCode: '1.MD.4',
    description: 'Ask and answer how many more or less are in one category than another.',
    tutorTip: 'Subtract to find "how many more" between two categories.',
    generateProblem: () => {
      const a = randInt(6, 10);
      const b = randInt(2, 4);
      const diff = a - b;
      return {
        id: uid('prob'),
        standardCode: '1.MD.4',
        prompt: `Survey: ${a} kids picked Pizza, ${b} kids picked Tacos. How many MORE kids picked Pizza?`,
        expression: `${a} - ${b} = ?`,
        answer: String(diff),
        choices: buildNumericChoices(diff, [a + b, a, b], 1),
        inputMode: 'number',
        visualModel: 'number-bond',
        alternateVisuals: ['number-bond', 'number-line'],
        visualData: { whole: a, partA: b, partB: diff },
        nextStepPrompt: `Find the difference between ${a} and ${b}.`,
        hint: `${b} + ${diff} = ${a}, so ${diff} more kids picked Pizza.`,
        strategies: {
          SPLIT: { label: 'Compare Bars', explanation: `Difference between ${a} and ${b}.`, transformedExpression: `${a} - ${b}` },
          MAKE_10: { label: 'Think Addition', explanation: `${b} + ? = ${a}.`, transformedExpression: `${diff}` },
          FRIENDLY_CHUNKS: { label: 'Count Up', explanation: `From ${b} to ${a}.`, transformedExpression: `${diff}` },
        },
        diagnoseMisconception: () => 'equal-means-do-something',
      };
    },
    detours: [equalSignDetour],
  },
];

const g1GNodes: CurriculumNode[] = [
  {
    id: 'g1-g-1',
    title: 'Defining vs. Non-Defining Attributes',
    shortLabel: 'Defining Rules',
    standardCode: '1.G.1',
    description: 'Distinguish defining attributes (closed, 3 sides) from non-defining attributes (color, size, rotation).',
    tutorTip: 'Rotating or coloring a triangle does NOT change that it is a triangle!',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '1.G.1',
      prompt: 'Which attribute ALWAYS defines a Triangle (even if it is tiny, giant, or upside-down)?',
      expression: 'Defining Attribute?',
      answer: '3 closed straight sides',
      choices: ['3 closed straight sides', 'Must be neon cyan', 'Must point straight up', 'Must be large'],
      inputMode: 'choice',
      visualModel: 'shape-composer',
      alternateVisuals: ['shape-composer'],
      visualData: { subtype: 'shapes', shapeNames: ['Triangle'] },
      nextStepPrompt: 'Pick the rule that is true for EVERY triangle.',
      hint: 'Color, size, and rotation are non-defining. Sides and closed shape are defining!',
      strategies: {
        SPLIT: { label: 'Defining vs Not', explanation: 'Sides/angles define; color/size do not.', transformedExpression: '3 closed straight sides' },
        MAKE_10: { label: 'Rotate Test', explanation: 'Spinning keeps 3 sides.', transformedExpression: '3 closed straight sides' },
        FRIENDLY_CHUNKS: { label: 'Rule Check', explanation: 'Closed + 3 sides.', transformedExpression: '3 closed straight sides' },
      },
      diagnoseMisconception: () => 'fraction-share-name-error',
    }),
    detours: [fractionSharesDetour],
  },
  {
    id: 'g1-g-1b',
    title: 'Build Shapes by Attributes',
    shortLabel: 'Build 2D',
    standardCode: '1.G.1',
    description: 'Identify and build shapes that possess specified defining attributes (sides and square corners).',
    tutorTip: 'A Square is a special Rectangle with 4 EQUAL sides and 4 square corners!',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '1.G.1',
      prompt: 'Which shape has 4 EQUAL straight sides and 4 square corners?',
      expression: '4 equal sides + 4 square corners = ?',
      answer: 'Square',
      choices: ['Square', 'Triangle', 'Circle', 'Hexagon'],
      inputMode: 'choice',
      visualModel: 'shape-composer',
      alternateVisuals: ['shape-composer'],
      visualData: { subtype: 'shapes', shapeNames: ['Square'] },
      nextStepPrompt: 'Count the 4 equal sides.',
      hint: 'A Square has 4 equal sides and 4 square corners.',
      strategies: {
        SPLIT: { label: 'Check Sides', explanation: '4 equal straight sides.', transformedExpression: 'Square' },
        MAKE_10: { label: 'Check Corners', explanation: '4 right/square corners.', transformedExpression: 'Square' },
        FRIENDLY_CHUNKS: { label: 'Shape Match', explanation: 'Square', transformedExpression: 'Square' },
      },
      diagnoseMisconception: () => 'fraction-share-name-error',
    }),
    detours: [fractionSharesDetour],
  },
  {
    id: 'g1-g-2a',
    title: 'Compose 2D Composite Shapes',
    shortLabel: 'Compose 2D',
    standardCode: '1.G.2',
    description: 'Compose 2D shapes (rectangles, squares, trapezoids, triangles, half-circles) to create a composite shape.',
    tutorTip: 'Two half-circles snap together to make 1 full circle; two squares make a rectangle!',
    generateProblem: () => {
      const pairs = [
        { p: '2 half-circles', ans: 'Circle', shape: 'Circle' },
        { p: '2 equal squares', ans: 'Rectangle', shape: 'Rectangle' },
        { p: '2 right triangles', ans: 'Rectangle', shape: 'Rectangle' },
      ];
      const item = pickRandom(pairs);
      return {
        id: uid('prob'),
        standardCode: '1.G.2',
        prompt: `Snap together ${item.p} with full edges touching. What composite shape do they make?`,
        expression: `${item.p} → ?`,
        answer: item.ans,
        choices: ['Circle', 'Rectangle', 'Triangle', 'Hexagon'],
        inputMode: 'choice',
        visualModel: 'shape-composer',
        alternateVisuals: ['shape-composer'],
        visualData: { subtype: 'shapes', shapeNames: [item.shape] },
        nextStepPrompt: `Imagine joining ${item.p}.`,
        hint: `${item.p} combine to form a ${item.ans}!`,
        strategies: {
          SPLIT: { label: 'Compose', explanation: `Join ${item.p}.`, transformedExpression: item.ans },
          MAKE_10: { label: 'Whole Shape', explanation: `Forms a ${item.ans}.`, transformedExpression: item.ans },
          FRIENDLY_CHUNKS: { label: '2D Builder', explanation: item.ans, transformedExpression: item.ans },
        },
        diagnoseMisconception: () => 'fraction-share-name-error',
      };
    },
    detours: [fractionSharesDetour],
  },
  {
    id: 'g1-g-2b',
    title: 'Compose 3D Composite Shapes',
    shortLabel: 'Compose 3D',
    standardCode: '1.G.2',
    description: 'Compose 3D shapes (cubes, rectangular prisms, cones, cylinders) to build larger 3D structures.',
    tutorTip: 'Stacking two identical cubes creates a rectangular prism!',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '1.G.2',
      prompt: 'If you stack 2 identical 3D CUBES flat on top of each other, what 3D shape do you build?',
      expression: 'Cube + Cube → ?',
      answer: 'Taller Box (Rectangular Prism)',
      choices: ['Taller Box (Rectangular Prism)', 'Sphere', 'Cone', 'Flat Square'],
      inputMode: 'choice',
      visualModel: 'shape-composer',
      alternateVisuals: ['shape-composer'],
      visualData: { subtype: 'shapes', shapeNames: ['Cube'] },
      nextStepPrompt: 'All faces are still rectangles, and it is twice as tall!',
      hint: '2 stacked cubes form a taller rectangular prism (box).',
      strategies: {
        SPLIT: { label: '3D Stack', explanation: 'Height doubles, still 3D box.', transformedExpression: 'Rectangular Prism' },
        MAKE_10: { label: 'Flat Faces', explanation: '6 flat rectangular faces.', transformedExpression: 'Rectangular Prism' },
        FRIENDLY_CHUNKS: { label: '3D Builder', explanation: 'Taller Box', transformedExpression: 'Taller Box (Rectangular Prism)' },
      },
      diagnoseMisconception: () => 'fraction-share-name-error',
    }),
    detours: [fractionSharesDetour],
  },
  {
    id: 'g1-g-3',
    title: 'Partition into Halves & Fourths',
    shortLabel: 'Halves & Fourths',
    standardCode: '1.G.3',
    description: 'Partition circles and rectangles into 2 (halves) or 4 (fourths/quarters) equal shares.',
    tutorTip: 'Describe the whole as "two halves" or "four fourths"!',
    generateProblem: () => {
      const isFourth = randInt(0, 1) === 1;
      const denom = isFourth ? 4 : 2;
      const shape = pickRandom(['circle', 'rectangle'] as const);
      return {
        id: uid('prob'),
        standardCode: '1.G.3',
        prompt: `This ${shape} is split into ${denom} equal shares, with 1 share lit up. What do we call 1 share?`,
        expression: `1 of ${denom} equal shares`,
        answer: isFourth ? 'One fourth (quarter)' : 'One half',
        choices: ['One half', 'One fourth (quarter)', 'One third', 'Two wholes'],
        inputMode: 'choice',
        visualModel: 'fraction-bar',
        alternateVisuals: ['fraction-bar'],
        visualData: { numerator: 1, denominator: denom, shape },
        nextStepPrompt: `Count the total equal parts (${denom}).`,
        hint: `2 equal parts = halves; 4 equal parts = fourths (quarters).`,
        strategies: {
          SPLIT: { label: 'Equal Shares', explanation: `Whole split into ${denom} equal pieces.`, transformedExpression: `1/${denom}` },
          MAKE_10: { label: 'Whole = All Parts', explanation: `${denom}/${denom} = 1 whole.`, transformedExpression: isFourth ? 'One fourth (quarter)' : 'One half' },
          FRIENDLY_CHUNKS: { label: 'Share Size', explanation: '4 shares are smaller than 2 shares.', transformedExpression: `1/${denom}` },
        },
        diagnoseMisconception: () => 'fraction-share-name-error',
      };
    },
    detours: [fractionSharesDetour],
  },
  {
    id: 'g1-g-3b',
    title: 'More Shares = Smaller Shares',
    shortLabel: 'Compare Shares',
    standardCode: '1.G.3',
    description: 'Understand that decomposing the same whole into more equal shares creates smaller shares.',
    tutorTip: 'Ask: "Would you rather share 1 pizza equally with 2 people or 4 people to get a BIGGER slice?"',
    generateProblem: () => ({
      id: uid('prob'),
      standardCode: '1.G.3',
      prompt: 'Two identical pizzas: Pizza A is cut into HALVES (2 shares). Pizza B is cut into FOURTHS (4 shares). Which slice is BIGGER?',
      expression: '1/2 (Half) vs 1/4 (Quarter)',
      answer: 'One half (2 shares)',
      choices: ['One half (2 shares)', 'One fourth (4 shares)', 'Both slices are equal'],
      inputMode: 'choice',
      visualModel: 'fraction-bar',
      alternateVisuals: ['fraction-bar'],
      visualData: { numerator: 1, denominator: 2, shape: 'circle' },
      nextStepPrompt: 'Fewer equal shares means each share is larger!',
      hint: 'Sharing with 2 people gives bigger slices than sharing with 4 → One half!',
      strategies: {
        SPLIT: { label: 'Fewer Cuts', explanation: '2 shares > 4 shares in slice size.', transformedExpression: 'One half (2 shares)' },
        MAKE_10: { label: 'Same Whole', explanation: 'Both pizzas start the same size.', transformedExpression: 'One half (2 shares)' },
        FRIENDLY_CHUNKS: { label: '1/2 > 1/4', explanation: 'Half is bigger.', transformedExpression: 'One half (2 shares)' },
      },
      diagnoseMisconception: () => 'fraction-share-name-error',
    }),
    detours: [fractionSharesDetour],
  },
];

export const grade1Curriculum: GradeCurriculum = {
  grade: '1',
  label: 'Grade 1',
  shortLabel: 'G1',
  isActive: true,
  statusNote: 'Active — MDE 1.OA, 1.NBT, 1.MD, 1.G',
  domains: [
    {
      id: '1.OA',
      code: '1.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Counting on, near-doubles, Make-a-Ten (8+5), sub via 10, 3-addends, fact families, and equal-sign balance.',
      nodes: g1OaNodes,
    },
    {
      id: '1.NBT',
      code: '1.NBT',
      name: 'Number & Operations in Base Ten',
      description: 'Count to 120, tens/ones place value, comparing, 2D+1D (composing tens), ± multiples of 10, and mental ±10.',
      nodes: g1NbtNodes,
    },
    {
      id: '1.MD',
      code: '1.MD',
      name: 'Measurement, Time & Data',
      description: 'Indirect length ordering, unit iteration, telling time (:00 & :30), and 3-category data graphs.',
      nodes: g1MdNodes,
    },
    {
      id: '1.G',
      code: '1.G',
      name: 'Geometry & Equal Shares',
      description: 'Defining attributes, composing 2D/3D shapes, halves & fourths, and comparing share sizes.',
      nodes: g1GNodes,
    },
  ],
};
