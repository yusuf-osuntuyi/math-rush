import {
  GradeCurriculum,
  CurriculumNode,
  DetourNode,
  GeneratedProblem,
  VisualModelType,
  VisualPayload,
} from './types';
import { randInt, pickRandom, buildNumericChoices, uid } from './generators';

interface ProblemSpec {
  standardCode: string;
  prompt: string;
  expression: string;
  answer: number;
  distractors: number[];
  minChoice?: number;
  visualModel: VisualModelType;
  alternateVisuals?: VisualModelType[];
  visualData: VisualPayload;
  nextStepPrompt: string;
  hint: string;
  splitExpr?: string;
  splitExp?: string;
  make10Expr?: string;
  make10Exp?: string;
  chunksExpr?: string;
  chunksExp?: string;
  diagnoseMisconception?: (wrongAnswer: string) => string | null;
}

function makeProblem(spec: ProblemSpec): GeneratedProblem {
  return {
    id: uid('prob'),
    standardCode: spec.standardCode,
    prompt: spec.prompt,
    expression: spec.expression,
    answer: String(spec.answer),
    choices: buildNumericChoices(spec.answer, spec.distractors, spec.minChoice ?? 0),
    inputMode: 'choice',
    visualModel: spec.visualModel,
    alternateVisuals: spec.alternateVisuals ?? [spec.visualModel],
    visualData: spec.visualData,
    nextStepPrompt: spec.nextStepPrompt,
    hint: spec.hint,
    strategies: {
      SPLIT: {
        label: 'Split Parts',
        explanation: spec.splitExp ?? 'Break the problem into smaller, easier parts.',
        transformedExpression: spec.splitExpr ?? spec.expression,
      },
      MAKE_10: {
        label: 'Anchor to 10 / 100',
        explanation: spec.make10Exp ?? 'Use friendly tens or hundreds as landmarks.',
        transformedExpression: spec.make10Expr ?? spec.expression,
      },
      FRIENDLY_CHUNKS: {
        label: 'Friendly Chunks',
        explanation: spec.chunksExp ?? 'Step through using familiar facts.',
        transformedExpression: spec.chunksExpr ?? `${spec.answer}`,
      },
    },
    diagnoseMisconception: spec.diagnoseMisconception,
  };
}

function makeDetour(
  id: string,
  misconceptionId: string,
  title: string,
  misconceptionLabel: string,
  description: string,
  standardCode: string,
  fn: () => Omit<ProblemSpec, 'standardCode'>
): DetourNode {
  return {
    id,
    misconceptionId,
    title,
    misconceptionLabel,
    description,
    standardCode,
    generateProblem: () => makeProblem({ standardCode, ...fn() }),
  };
}

// =============================================================================
// 3.OA — Operations & Algebraic Thinking (6 nodes)
// =============================================================================
const oaNodes: CurriculumNode[] = [
  {
    id: '3.oa.1-equal-groups',
    title: 'Equal Groups & Multiplication',
    shortLabel: 'Equal Groups',
    standardCode: '3.OA.A.1',
    description: 'Interpret products of whole numbers as total objects in equal groups.',
    tutorTip: 'Multiplication means equal groups: rows × columns or groups × size.',
    detours: [
      makeDetour(
        '3.oa.1-detour-add',
        'added-instead-of-multiplied',
        'Detour: Equal Groups vs. Adding',
        'Added the two numbers instead of multiplying groups',
        'See why 3 groups of 4 is 4 + 4 + 4 = 12, not 3 + 4 = 7.',
        '3.OA.A.1',
        () => {
          const g = randInt(2, 5);
          const s = randInt(3, 6);
          const ans = g * s;
          return {
            prompt: `${g} bags each hold ${s} apples. How many apples in all?`,
            expression: `${g} × ${s} = ?`,
            answer: ans,
            distractors: [g + s, ans - s, ans + s],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: g, cols: s },
            nextStepPrompt: `Skip-count by ${s} a total of ${g} times.`,
            hint: `Add ${s} a total of ${g} times: ${Array(g).fill(s).join(' + ')}.`,
            chunksExpr: `${Array(g).fill(s).join(' + ')} = ${ans}`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const groups = randInt(3, 8);
      const size = randInt(3, 9);
      const ans = groups * size;
      const splitA = Math.floor(groups / 2);
      const splitB = groups - splitA;
      return makeProblem({
        standardCode: '3.OA.A.1',
        prompt: `${groups} equal groups of ${size} objects. How many in all?`,
        expression: `${groups} × ${size} = ?`,
        answer: ans,
        distractors: [groups + size, ans - size, ans + size],
        minChoice: 1,
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'tape-diagram'],
        visualData: { rows: groups, cols: size },
        nextStepPrompt: `Multiply ${groups} rows by ${size} in each row.`,
        hint: `Skip-count by ${size} exactly ${groups} times.`,
        splitExpr: `(${splitA} × ${size}) + (${splitB} × ${size})`,
        splitExp: `Split ${groups} groups into ${splitA} and ${splitB} groups.`,
        chunksExpr: `${splitA * size} + ${splitB * size} = ${ans}`,
        diagnoseMisconception: () => 'added-instead-of-multiplied',
      });
    },
  },
  {
    id: '3.oa.2-equal-sharing',
    title: 'Equal Sharing & Division',
    shortLabel: 'Equal Sharing',
    standardCode: '3.OA.A.2',
    description: 'Interpret whole-number quotients as equal shares or number of groups.',
    tutorTip: 'Flip division into multiplication: total ÷ groups means groups × ? = total.',
    detours: [
      makeDetour(
        '3.oa.2-detour-mult',
        'multiplied-instead-of-divided',
        'Detour: Share Fairly, Not Multiply',
        'Multiplied or subtracted instead of dividing equally',
        'Use a tape diagram to split the total into equal shares.',
        '3.OA.A.2',
        () => {
          const groups = randInt(3, 6);
          const each = randInt(2, 6);
          const total = groups * each;
          return {
            prompt: `Share ${total} stickers equally among ${groups} friends. How many does each get?`,
            expression: `${total} ÷ ${groups} = ?`,
            answer: each,
            distractors: [total - groups, each + 1, Math.max(1, each - 1)],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: groups, cols: each },
            nextStepPrompt: `Think: ${groups} × ? = ${total}.`,
            hint: `${groups} × ${each} = ${total}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const groups = randInt(3, 9);
      const each = randInt(3, 9);
      const total = groups * each;
      return makeProblem({
        standardCode: '3.OA.A.2',
        prompt: `${total} items shared into ${groups} equal groups. How many per group?`,
        expression: `${total} ÷ ${groups} = ?`,
        answer: each,
        distractors: [total - groups, each + 2, Math.max(1, each - 1)],
        minChoice: 1,
        visualModel: 'array-grid',
        alternateVisuals: ['array-grid', 'tape-diagram'],
        visualData: { rows: groups, cols: each },
        nextStepPrompt: `Ask: ${groups} times what number makes ${total}?`,
        hint: `Since ${groups} × ${each} = ${total}, ${total} ÷ ${groups} = ${each}.`,
        chunksExpr: `${groups} × ? = ${total}`,
        diagnoseMisconception: () => 'multiplied-instead-of-divided',
      });
    },
  },
  {
    id: '3.oa.3-word-problems',
    title: 'Multiplication & Division Stories',
    shortLabel: 'Story Problems',
    standardCode: '3.OA.A.3',
    description: 'Solve word problems within 100 using arrays and equal-group equations.',
    tutorTip: 'Check whether you are finding the total (×) or the size/number of groups (÷).',
    detours: [
      makeDetour(
        '3.oa.3-detour-tape',
        'wrong-operation-choice',
        'Detour: Total Known vs. Total Unknown',
        'Chose the wrong operation for the story structure',
        'Identify whether the whole tape is known (divide) or unknown (multiply).',
        '3.OA.A.3',
        () => {
          const rows = randInt(3, 6);
          const perRow = randInt(4, 8);
          const total = rows * perRow;
          return {
            prompt: `${total} chairs are arranged in ${rows} equal rows. How many chairs per row?`,
            expression: `${total} ÷ ${rows} = ?`,
            answer: perRow,
            distractors: [total - rows, perRow + 2, Math.max(1, perRow - 2)],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: `Total ${total}`, parts: rows, partValue: '?' } },
            nextStepPrompt: `Total ${total} is known, so divide by ${rows} rows.`,
            hint: `${total} ÷ ${rows} = ${perRow}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(4, 9);
      const b = randInt(4, 9);
      const total = a * b;
      const isMult = randInt(0, 1) === 0;
      if (isMult) {
        return makeProblem({
          standardCode: '3.OA.A.3',
          prompt: `A garden has ${a} rows with ${b} tomato plants in each row. How many plants in all?`,
          expression: `${a} × ${b} = ?`,
          answer: total,
          distractors: [a + b, total - b, total + a],
          minChoice: 1,
          visualModel: 'tape-diagram',
          visualData: { tapeA: { label: 'Plants', parts: a, partValue: String(b) } },
          nextStepPrompt: `Multiply ${a} rows × ${b} plants.`,
          hint: `${a} equal groups of ${b} is ${a} × ${b}.`,
          diagnoseMisconception: () => 'wrong-operation-choice',
        });
      }
      return makeProblem({
        standardCode: '3.OA.A.3',
        prompt: `${total} books are packed equally into ${a} boxes. How many books are in each box?`,
        expression: `${total} ÷ ${a} = ?`,
        answer: b,
        distractors: [total - a, b + 1, Math.max(1, b - 1)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${total} books`, parts: a, partValue: '?' } },
        nextStepPrompt: `Split ${total} into ${a} equal boxes.`,
        hint: `${total} ÷ ${a} = ${b}.`,
        diagnoseMisconception: () => 'wrong-operation-choice',
      });
    },
  },
  {
    id: '3.oa.4-unknown-factor',
    title: 'Unknown Number in Equations',
    shortLabel: 'Missing Factor',
    standardCode: '3.OA.A.4',
    description: 'Determine the unknown whole number in multiplication or division equations.',
    tutorTip: 'Use the inverse fact family to isolate the unknown.',
    detours: [
      makeDetour(
        '3.oa.4-detour-fact-family',
        'inverse-confusion',
        'Detour: Fact Family Balance',
        'Confused multiplication and division fact families',
        'Rewrite the unknown equation using its related multiplication fact.',
        '3.OA.A.4',
        () => {
          const f1 = randInt(3, 8);
          const f2 = randInt(3, 8);
          const prod = f1 * f2;
          return {
            prompt: `? × ${f2} = ${prod}. What is the missing factor?`,
            expression: `? × ${f2} = ${prod}`,
            answer: f1,
            distractors: [prod - f2, f1 + 1, Math.max(1, f1 - 1)],
            minChoice: 1,
            visualModel: 'balance-scale',
            visualData: { a: f2, target: prod },
            nextStepPrompt: `Divide ${prod} by ${f2}.`,
            hint: `${prod} ÷ ${f2} = ${f1}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(3, 9);
      const b = randInt(3, 9);
      const prod = a * b;
      const askDiv = randInt(0, 1) === 0;
      if (askDiv) {
        return makeProblem({
          standardCode: '3.OA.A.4',
          prompt: `Find the missing starting number: ? ÷ ${a} = ${b}`,
          expression: `? ÷ ${a} = ${b}`,
          answer: prod,
          distractors: [a + b, prod - a, prod + b],
          minChoice: 1,
          visualModel: 'balance-scale',
          visualData: { a, b, target: prod },
          nextStepPrompt: `Multiply ${a} × ${b} to undo dividing by ${a}.`,
          hint: `${a} × ${b} = ${prod}.`,
          diagnoseMisconception: () => 'inverse-confusion',
        });
      }
      return makeProblem({
        standardCode: '3.OA.A.4',
        prompt: `Find the missing factor: ${a} × ? = ${prod}`,
        expression: `${a} × ? = ${prod}`,
        answer: b,
        distractors: [prod - a, b + 2, Math.max(1, b - 1)],
        minChoice: 1,
        visualModel: 'balance-scale',
        visualData: { a, target: prod },
        nextStepPrompt: `Think: ${a} times what equals ${prod}?`,
        hint: `${prod} ÷ ${a} = ${b}.`,
        diagnoseMisconception: () => 'inverse-confusion',
      });
    },
  },
  {
    id: '3.oa.5-properties',
    title: 'Distributive & Commutative Properties',
    shortLabel: 'Properties',
    standardCode: '3.OA.B.5',
    description: 'Apply commutative, associative, and distributive properties to multiply.',
    tutorTip: 'Break a hard factor like 7 or 8 into 5 + 2 or 5 + 3, multiply both, and add!',
    detours: [
      makeDetour(
        '3.oa.5-detour-distrib',
        'forgot-second-partial-product',
        'Detour: Multiply Both Parts',
        'Forgot to multiply the second split part by the outer factor',
        'Ensure both parts of the split rectangle are multiplied.',
        '3.OA.B.5',
        () => {
          const a = randInt(4, 8);
          const b = 7;
          const ans = a * b;
          return {
            prompt: `Break 7 into 5 + 2 to find ${a} × 7 = (${a} × 5) + (${a} × 2).`,
            expression: `(${a} × 5) + (${a} × 2) = ?`,
            answer: ans,
            distractors: [a * 5 + 2, a * 5, ans + a],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: a, cols: b },
            nextStepPrompt: `Multiply ${a}×5 AND ${a}×2, then add.`,
            hint: `${a * 5} + ${a * 2} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(4, 9);
      const b = pickRandom([6, 7, 8, 9]);
      const p1 = 5;
      const p2 = b - 5;
      const ans = a * b;
      return makeProblem({
        standardCode: '3.OA.B.5',
        prompt: `Use the distributive property: ${a} × ${b} = (${a} × ${p1}) + (${a} × ${p2})`,
        expression: `(${a} × ${p1}) + (${a} × ${p2}) = ?`,
        answer: ans,
        distractors: [a * p1 + p2, ans - a, ans + p1],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: a, cols: b },
        nextStepPrompt: `Add (${a * p1}) + (${a * p2}).`,
        hint: `${a} × ${p1} = ${a * p1} and ${a} × ${p2} = ${a * p2}. Sum = ${ans}.`,
        splitExpr: `${a * p1} + ${a * p2}`,
        diagnoseMisconception: () => 'forgot-second-partial-product',
      });
    },
  },
  {
    id: '3.oa.8-two-step',
    title: 'Two-Step Word Problems & Patterns',
    shortLabel: 'Two-Step',
    standardCode: '3.OA.D.8',
    description: 'Solve two-step word problems using the four operations.',
    tutorTip: 'Find the intermediate total first, then do the second operation.',
    detours: [
      makeDetour(
        '3.oa.8-detour-one-step',
        'stopped-after-first-step',
        'Detour: Complete Both Steps',
        'Stopped after the first operation without finishing step 2',
        'Keep going after the first multiplication to finish the story.',
        '3.OA.D.8',
        () => {
          const packs = randInt(3, 5);
          const perPack = randInt(4, 6);
          const extra = randInt(3, 8);
          const ans = packs * perPack + extra;
          return {
            prompt: `Mia buys ${packs} packs of ${perPack} markers and gets ${extra} loose markers. Total markers?`,
            expression: `(${packs} × ${perPack}) + ${extra} = ?`,
            answer: ans,
            distractors: [packs * perPack, packs + perPack + extra, ans - 2],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Packs', parts: packs, partValue: String(perPack) }, tapeB: { label: 'Extra', parts: 1, partValue: String(extra) } },
            nextStepPrompt: `Multiply ${packs}×${perPack}, then add ${extra}.`,
            hint: `${packs * perPack} + ${extra} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const packs = randInt(3, 6);
      const perPack = randInt(4, 8);
      const gaveAway = randInt(3, 9);
      const totalStart = packs * perPack;
      const ans = totalStart - gaveAway;
      return makeProblem({
        standardCode: '3.OA.D.8',
        prompt: `Noah has ${packs} boxes of ${perPack} crayons. He gives ${gaveAway} crayons away. How many are left?`,
        expression: `(${packs} × ${perPack}) − ${gaveAway} = ?`,
        answer: ans,
        distractors: [totalStart, totalStart + gaveAway, ans - perPack],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Boxes', parts: packs, partValue: String(perPack) } },
        nextStepPrompt: `First find ${packs} × ${perPack} = ${totalStart}, then subtract ${gaveAway}.`,
        hint: `${totalStart} − ${gaveAway} = ${ans}.`,
        diagnoseMisconception: () => 'stopped-after-first-step',
      });
    },
  },
];

// =============================================================================
// 3.NBT — Number & Operations in Base Ten (6 nodes)
// =============================================================================
const nbtNodes: CurriculumNode[] = [
  {
    id: '3.nbt.1-round-10',
    title: 'Round to Nearest 10',
    shortLabel: 'Round to 10',
    standardCode: '3.NBT.A.1',
    description: 'Use place value understanding to round whole numbers to the nearest 10.',
    tutorTip: 'Check the ones digit: 5 or higher rounds up; 4 or lower rounds down.',
    detours: [
      makeDetour(
        '3.nbt.1-detour-10',
        'rounded-wrong-direction-10',
        'Detour: Midpoint 5 Rounds Up',
        'Rounded to the wrong ten',
        'Use the number line midpoint to decide which ten is closer.',
        '3.NBT.A.1',
        () => {
          const tens = randInt(2, 8) * 10;
          const ones = pickRandom([3, 5, 7]);
          const n = tens + ones;
          const ans = ones >= 5 ? tens + 10 : tens;
          const other = ones >= 5 ? tens : tens + 10;
          return {
            prompt: `Round ${n} to the nearest 10.`,
            expression: `round₁₀(${n}) = ?`,
            answer: ans,
            distractors: [other, tens - 10, tens + 20],
            visualModel: 'number-line',
            visualData: { min: tens, max: tens + 10, start: n, target: ans },
            nextStepPrompt: `Look at ones digit ${ones}.`,
            hint: `5 or more rounds up to ${tens + 10}; 4 or less rounds down to ${tens}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const base = randInt(12, 88) * 10;
      const ones = randInt(1, 9);
      const n = base + ones;
      const ans = ones >= 5 ? base + 10 : base;
      const wrong = ones >= 5 ? base : base + 10;
      return makeProblem({
        standardCode: '3.NBT.A.1',
        prompt: `Round ${n} to the nearest 10.`,
        expression: `round₁₀(${n}) = ?`,
        answer: ans,
        distractors: [wrong, ans + 10, Math.max(0, ans - 10)],
        visualModel: 'number-line',
        visualData: { min: base, max: base + 10, start: n, target: ans },
        nextStepPrompt: `Compare ${n} to the midpoint ${base + 5}.`,
        hint: `Ones digit is ${ones}, so ${n} rounds to ${ans}.`,
        diagnoseMisconception: () => 'rounded-wrong-direction-10',
      });
    },
  },
  {
    id: '3.nbt.1-round-100',
    title: 'Round to Nearest 100',
    shortLabel: 'Round to 100',
    standardCode: '3.NBT.A.1',
    description: 'Use place value understanding to round whole numbers to the nearest 100.',
    tutorTip: 'Look at the tens digit (or compare to the X50 midpoint).',
    detours: [
      makeDetour(
        '3.nbt.1-detour-100',
        'rounded-to-ten-instead',
        'Detour: Look at the Tens Place',
        'Rounded to the nearest 10 instead of 100',
        'Compare the number to the X50 midpoint between two hundreds.',
        '3.NBT.A.1',
        () => {
          const h = randInt(2, 7) * 100;
          const rem = pickRandom([24, 50, 78]);
          const n = h + rem;
          const ans = rem >= 50 ? h + 100 : h;
          return {
            prompt: `Round ${n} to the nearest 100.`,
            expression: `round₁₀₀(${n}) = ?`,
            answer: ans,
            distractors: [rem >= 50 ? h : h + 100, Math.round(n / 10) * 10, ans + 100],
            visualModel: 'number-line',
            visualData: { min: h, max: h + 100, start: n, target: ans },
            nextStepPrompt: `Compare ${n} to ${h + 50}.`,
            hint: `50 or more rounds up to ${h + 100}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const h = randInt(1, 8) * 100;
      const rem = randInt(11, 89);
      const n = h + rem;
      const ans = rem >= 50 ? h + 100 : h;
      const wrong = rem >= 50 ? h : h + 100;
      return makeProblem({
        standardCode: '3.NBT.A.1',
        prompt: `Round ${n} to the nearest 100.`,
        expression: `round₁₀₀(${n}) = ?`,
        answer: ans,
        distractors: [wrong, Math.round(n / 10) * 10, ans + 100],
        visualModel: 'number-line',
        visualData: { min: h, max: h + 100, start: n, target: ans },
        nextStepPrompt: `Check whether ${n} is before or at/past ${h + 50}.`,
        hint: `${n} rounds to ${ans}.`,
        diagnoseMisconception: () => 'rounded-to-ten-instead',
      });
    },
  },
  {
    id: '3.nbt.2-add-1000',
    title: 'Fluently Add Within 1,000',
    shortLabel: 'Add to 1,000',
    standardCode: '3.NBT.A.2',
    description: 'Add multi-digit numbers within 1,000 using place value strategies.',
    tutorTip: 'Add hundreds, tens, and ones separately, or make a friendly hundred!',
    detours: [
      makeDetour(
        '3.nbt.2-detour-add',
        'forgot-regroup-hundred',
        'Detour: Regroup 10 Tens into 1 Hundred',
        'Forgot to carry when tens or ones exceeded 9',
        'Watch how 10 ones = 1 ten and 10 tens = 1 hundred.',
        '3.NBT.A.2',
        () => {
          const a = randInt(16, 48) * 10 + randInt(5, 9);
          const b = randInt(15, 38) * 10 + randInt(5, 9);
          const ans = a + b;
          return {
            prompt: `${a} + ${b} = ?`,
            expression: `${a} + ${b} = ?`,
            answer: ans,
            distractors: [ans - 10, ans - 100, ans + 10],
            minChoice: 1,
            visualModel: 'base-10',
            visualData: {
              hundreds: Math.floor(ans / 100),
              tens: Math.floor((ans % 100) / 10),
              ones: ans % 10,
            },
            nextStepPrompt: `Regroup whenever ones or tens reach 10+.`,
            hint: `${a} + ${b} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const a = randInt(145, 589);
      const b = randInt(126, 389);
      const ans = a + b;
      const hSum = Math.floor(a / 100) * 100 + Math.floor(b / 100) * 100;
      const tSum = Math.floor((a % 100) / 10) * 10 + Math.floor((b % 100) / 10) * 10;
      const oSum = (a % 10) + (b % 10);
      return makeProblem({
        standardCode: '3.NBT.A.2',
        prompt: `Add ${a} + ${b}.`,
        expression: `${a} + ${b} = ?`,
        answer: ans,
        distractors: [ans - 10, ans - 100, ans + 10],
        minChoice: 1,
        visualModel: 'base-10',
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
        nextStepPrompt: `Add hundreds, tens, and ones, regrouping when needed.`,
        hint: `Hundreds: ${hSum}, Tens: ${tSum}, Ones: ${oSum}. Total = ${ans}.`,
        splitExpr: `${hSum} + ${tSum} + ${oSum}`,
        diagnoseMisconception: () => 'forgot-regroup-hundred',
      });
    },
  },
  {
    id: '3.nbt.2-sub-1000',
    title: 'Fluently Subtract Within 1,000',
    shortLabel: 'Sub to 1,000',
    standardCode: '3.NBT.A.2',
    description: 'Subtract multi-digit numbers within 1,000 using place value and counting up.',
    tutorTip: 'Count up from the smaller number to the larger number on a number line!',
    detours: [
      makeDetour(
        '3.nbt.2-detour-sub',
        'subtracted-smaller-from-larger',
        'Detour: Do Not Flip Digits',
        'Subtracted top from bottom in a column instead of regrouping',
        'Use friendly jumps on a number line from the smaller number to the larger.',
        '3.NBT.A.2',
        () => {
          const b = randInt(125, 245);
          const diff = randInt(115, 320);
          const a = b + diff;
          return {
            prompt: `${a} − ${b} = ?`,
            expression: `${a} − ${b} = ?`,
            answer: diff,
            distractors: [diff + 20, Math.max(1, diff - 10), diff + 100],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: b, max: a, start: b, target: a },
            nextStepPrompt: `Jump up from ${b} to ${a}.`,
            hint: `${b} + ${diff} = ${a}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const b = randInt(135, 395);
      const diff = randInt(118, 465);
      const a = b + diff;
      return makeProblem({
        standardCode: '3.NBT.A.2',
        prompt: `Subtract ${a} − ${b}.`,
        expression: `${a} − ${b} = ?`,
        answer: diff,
        distractors: [diff + 10, Math.max(1, diff - 10), diff + 100],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: b, max: a, start: b, target: a },
        nextStepPrompt: `Count up from ${b} to ${a} in friendly chunks.`,
        hint: `Difference is ${diff}.`,
        diagnoseMisconception: () => 'subtracted-smaller-from-larger',
      });
    },
  },
  {
    id: '3.nbt.3-mult-tens',
    title: 'Multiply by Multiples of 10',
    shortLabel: '× Multiples of 10',
    standardCode: '3.NBT.A.3',
    description: 'Multiply one-digit whole numbers by multiples of 10 in the range 10–90.',
    tutorTip: 'Multiply the basic fact, then remember the answer is in TENS (add the zero)!',
    detours: [
      makeDetour(
        '3.nbt.3-detour-zero',
        'dropped-zero-place',
        'Detour: Keep the Tens Place',
        'Forgot to multiply by 10 after computing the basic fact',
        'See how 4 × 3 tens = 12 tens = 120.',
        '3.NBT.A.3',
        () => {
          const d = randInt(3, 8);
          const t = randInt(2, 6) * 10;
          const ans = d * t;
          return {
            prompt: `${d} × ${t} = ?`,
            expression: `${d} × ${t} = ?`,
            answer: ans,
            distractors: [ans / 10, ans * 10, d + t],
            minChoice: 10,
            visualModel: 'base-10',
            visualData: { hundreds: Math.floor(ans / 100), tens: Math.floor((ans % 100) / 10), ones: 0 },
            nextStepPrompt: `${d} × ${t / 10} tens = ?`,
            hint: `${d} × ${t / 10} = ${ans / 10} tens = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const d = randInt(3, 9);
      const tensCount = randInt(2, 9);
      const multTen = tensCount * 10;
      const ans = d * multTen;
      return makeProblem({
        standardCode: '3.NBT.A.3',
        prompt: `Multiply ${d} × ${multTen}.`,
        expression: `${d} × ${multTen} = ?`,
        answer: ans,
        distractors: [d * tensCount, ans * 10, ans - 10],
        minChoice: 10,
        visualModel: 'base-10',
        visualData: { hundreds: Math.floor(ans / 100), tens: Math.floor((ans % 100) / 10), ones: 0 },
        nextStepPrompt: `Compute ${d} × ${tensCount} tens.`,
        hint: `${d} × ${tensCount} = ${d * tensCount} tens = ${ans}.`,
        diagnoseMisconception: () => 'dropped-zero-place',
      });
    },
  },
  {
    id: '3.nbt.3-multiples-word',
    title: 'Multiples of 10 in Context',
    shortLabel: 'Tens Stories',
    standardCode: '3.NBT.A.3',
    description: 'Apply multiplying by multiples of 10 to solve measurement and money word problems.',
    tutorTip: 'Use a tape diagram showing equal groups of tens.',
    detours: [
      makeDetour(
        '3.nbt.3-detour-word',
        'added-instead-of-multiplied-tens',
        'Detour: Groups of Tens',
        'Added the number of boxes and items per box instead of multiplying',
        'Represent equal boxes on a tape diagram.',
        '3.NBT.A.3',
        () => {
          const packs = randInt(4, 7);
          const perPack = pickRandom([20, 30, 40, 50]);
          const ans = packs * perPack;
          return {
            prompt: `${packs} crates each hold ${perPack} oranges. How many oranges in total?`,
            expression: `${packs} × ${perPack} = ?`,
            answer: ans,
            distractors: [packs + perPack, ans / 10, ans - perPack],
            minChoice: 10,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Oranges', parts: packs, partValue: String(perPack) } },
            nextStepPrompt: `Multiply ${packs} × ${perPack / 10} tens.`,
            hint: `${packs} × ${perPack} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const boxes = randInt(4, 9);
      const perBox = randInt(2, 8) * 10;
      const ans = boxes * perBox;
      return makeProblem({
        standardCode: '3.NBT.A.3',
        prompt: `A school buys ${boxes} boxes of ${perBox} pencils. How many pencils is that?`,
        expression: `${boxes} × ${perBox} = ?`,
        answer: ans,
        distractors: [boxes + perBox, ans / 10, ans + perBox],
        minChoice: 10,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: 'Pencils', parts: boxes, partValue: String(perBox) } },
        nextStepPrompt: `Multiply ${boxes} × ${perBox / 10} tens.`,
        hint: `${boxes} × ${perBox / 10} = ${ans / 10} tens = ${ans}.`,
        diagnoseMisconception: () => 'added-instead-of-multiplied-tens',
      });
    },
  },
];

// =============================================================================
// 3.NF — Fractions (6 nodes)
// =============================================================================
const nfNodes: CurriculumNode[] = [
  {
    id: '3.nf.1-unit-fractions',
    title: 'Unit Fractions 1/b',
    shortLabel: 'Unit Fractions',
    standardCode: '3.NF.A.1',
    description: 'Understand a fraction 1/b as one part of a whole partitioned into b equal parts.',
    tutorTip: 'The denominator counts ALL equal parts in 1 whole.',
    detours: [
      makeDetour(
        '3.nf.1-detour-unit',
        'counted-unshaded-as-denom',
        'Detour: Denominator = Total Equal Parts',
        'Counted only unshaded parts instead of total equal parts',
        'Count every equal section in the fraction bar.',
        '3.NF.A.1',
        () => {
          const den = pickRandom([3, 4, 6, 8]);
          return {
            prompt: `A bar is cut into ${den} equal pieces and 1 piece is shaded. What is the denominator?`,
            expression: `1 / ?`,
            answer: den,
            distractors: [den - 1, 1, den + 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: 1, denominator: den, shape: 'rectangle' },
            nextStepPrompt: `Count ALL equal parts in 1 whole.`,
            hint: `There are ${den} equal parts in total.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const den = pickRandom([2, 3, 4, 6, 8]);
      return makeProblem({
        standardCode: '3.NF.A.1',
        prompt: `A whole fraction bar has ${den} equal parts with 1 part shaded (1/${den}). How many equal parts make 1 whole?`,
        expression: `1/${den} → ? parts`,
        answer: den,
        distractors: [1, den - 1, den + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: 1, denominator: den, shape: 'rectangle' },
        nextStepPrompt: `Count every equal section in the bar.`,
        hint: `The denominator ${den} tells how many equal parts make 1 whole.`,
        diagnoseMisconception: () => 'counted-unshaded-as-denom',
      });
    },
  },
  {
    id: '3.nf.1-non-unit-fractions',
    title: 'Build Fractions a/b',
    shortLabel: 'Build a/b',
    standardCode: '3.NF.A.1',
    description: 'Understand a/b as the quantity formed by a parts of size 1/b.',
    tutorTip: 'The top number (numerator) counts how many unit pieces are shaded.',
    detours: [
      makeDetour(
        '3.nf.1-detour-num',
        'swapped-num-denom',
        'Detour: Numerator Counts Shaded Parts',
        'Swapped numerator and denominator',
        'Identify the shaded count (top) vs. total equal parts (bottom).',
        '3.NF.A.1',
        () => {
          const den = pickRandom([4, 6, 8]);
          const num = randInt(2, den - 1);
          return {
            prompt: `${num} out of ${den} equal parts are shaded. What is the numerator?`,
            expression: `? / ${den}`,
            answer: num,
            distractors: [den, den - num, num + 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: num, denominator: den, shape: 'rectangle' },
            nextStepPrompt: `Count the shaded pieces.`,
            hint: `The numerator is ${num}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const den = pickRandom([4, 6, 8]);
      const num = randInt(2, den - 1);
      return makeProblem({
        standardCode: '3.NF.A.1',
        prompt: `How many unit fractions of size 1/${den} are needed to build ${num}/${den}?`,
        expression: `? × (1/${den}) = ${num}/${den}`,
        answer: num,
        distractors: [den, den - num, num + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: num, denominator: den, shape: 'rectangle' },
        nextStepPrompt: `Count the shaded 1/${den} pieces.`,
        hint: `${num}/${den} is made of ${num} copies of 1/${den}.`,
        diagnoseMisconception: () => 'swapped-num-denom',
      });
    },
  },
  {
    id: '3.nf.2-number-line',
    title: 'Fractions on a Number Line',
    shortLabel: 'Fraction Line',
    standardCode: '3.NF.A.2',
    description: 'Represent fractions on a number line from 0 to 1 partitioned into equal intervals.',
    tutorTip: 'Count equal spaces (hops) from 0, not tick marks!',
    detours: [
      makeDetour(
        '3.nf.2-detour-ticks',
        'counted-tick-marks-not-spaces',
        'Detour: Count Spaces, Not Tick Marks',
        'Counted 0 as the first hop instead of counting spaces',
        'Count jumps starting from 0.',
        '3.NF.A.2',
        () => {
          const den = pickRandom([3, 4, 6]);
          const num = randInt(1, den - 1);
          return {
            prompt: `A number line from 0 to 1 is split into ${den} equal spaces. How many hops from 0 is ${num}/${den}?`,
            expression: `0 → ${num}/${den}`,
            answer: num,
            distractors: [num + 1, den, Math.max(1, num - 1)],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: 0, max: den, start: 0, target: num },
            nextStepPrompt: `Count hops starting at 0.`,
            hint: `Each hop is 1/${den}, so ${num} hops reach ${num}/${den}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const den = pickRandom([4, 6, 8]);
      const num = randInt(2, den - 1);
      return makeProblem({
        standardCode: '3.NF.A.2',
        prompt: `From 0 to 1, the line is divided into ${den} equal hops. How many hops from 0 is ${num}/${den}?`,
        expression: `${num}/${den} = ? hops`,
        answer: num,
        distractors: [den, num + 1, Math.max(1, num - 1)],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: 0, max: den, start: 0, target: num },
        nextStepPrompt: `Count equal spaces from 0.`,
        hint: `Each hop is 1/${den}, so ${num} hops = ${num}/${den}.`,
        diagnoseMisconception: () => 'counted-tick-marks-not-spaces',
      });
    },
  },
  {
    id: '3.nf.3-equivalent',
    title: 'Equivalent Fractions',
    shortLabel: 'Equivalent',
    standardCode: '3.NF.A.3',
    description: 'Recognize and generate simple equivalent fractions using visual models.',
    tutorTip: 'Same shaded length means equivalent fractions!',
    detours: [
      makeDetour(
        '3.nf.3-detour-equiv',
        'added-same-to-num-and-denom',
        'Detour: Multiply Both by the Same Factor',
        'Added the same number to numerator and denominator instead of multiplying',
        'Multiply numerator and denominator by the same whole number.',
        '3.NF.A.3',
        () => {
          const mult = pickRandom([2, 3, 4]);
          const newDen = 2 * mult;
          return {
            prompt: `1/2 = ?/${newDen}. What numerator makes the fraction equivalent to 1/2?`,
            expression: `1/2 = ?/${newDen}`,
            answer: mult,
            distractors: [mult + 1, 1, newDen - 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: mult, denominator: newDen, shape: 'rectangle' },
            nextStepPrompt: `Multiply 1 and 2 both by ${mult}.`,
            hint: `1 × ${mult} = ${mult}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const pairs = [
        { n1: 1, d1: 2, n2: 2, d2: 4 },
        { n1: 1, d1: 2, n2: 3, d2: 6 },
        { n1: 1, d1: 2, n2: 4, d2: 8 },
        { n1: 1, d1: 3, n2: 2, d2: 6 },
        { n1: 2, d1: 3, n2: 4, d2: 6 },
        { n1: 3, d1: 4, n2: 6, d2: 8 },
      ];
      const p = pickRandom(pairs);
      return makeProblem({
        standardCode: '3.NF.A.3',
        prompt: `Find the missing numerator: ${p.n1}/${p.d1} = ?/${p.d2}`,
        expression: `${p.n1}/${p.d1} = ?/${p.d2}`,
        answer: p.n2,
        distractors: [p.n1, p.n2 + 1, Math.max(1, p.n2 - 1)],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: p.n2, denominator: p.d2, shape: 'rectangle' },
        nextStepPrompt: `${p.d2} is ${p.d2 / p.d1} times ${p.d1}. Multiply ${p.n1} by ${p.d2 / p.d1}.`,
        hint: `${p.n1} × ${p.d2 / p.d1} = ${p.n2}.`,
        diagnoseMisconception: () => 'added-same-to-num-and-denom',
      });
    },
  },
  {
    id: '3.nf.3-whole-numbers',
    title: 'Whole Numbers as Fractions',
    shortLabel: 'Whole as Fraction',
    standardCode: '3.NF.A.3c',
    description: 'Express whole numbers as fractions and recognize fractions equivalent to whole numbers.',
    tutorTip: '1 whole = d/d, so W wholes = (W × d)/d.',
    detours: [
      makeDetour(
        '3.nf.3-detour-whole',
        'confused-whole-with-unit',
        'Detour: All Parts Shaded = 1 Whole',
        'Confused 1/d with d/d',
        'See that d parts of size 1/d make 1 whole.',
        '3.NF.A.3c',
        () => {
          const den = pickRandom([3, 4, 6, 8]);
          return {
            prompt: `How many 1/${den} pieces make 1 whole (${den}/${den})?`,
            expression: `?/${den} = 1`,
            answer: den,
            distractors: [1, den - 1, den * 2],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: den, denominator: den, shape: 'rectangle' },
            nextStepPrompt: `Shade all ${den} parts to make 1 whole.`,
            hint: `${den}/${den} = 1.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const den = pickRandom([2, 3, 4, 6]);
      const wholes = randInt(2, 4);
      const ans = wholes * den;
      return makeProblem({
        standardCode: '3.NF.A.3c',
        prompt: `Write the whole number ${wholes} as a fraction with denominator ${den}: ${wholes} = ?/${den}`,
        expression: `${wholes} = ?/${den}`,
        answer: ans,
        distractors: [wholes, den, ans - den],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: den, denominator: den, shape: 'rectangle' },
        nextStepPrompt: `Multiply ${wholes} wholes × ${den} parts per whole.`,
        hint: `${wholes} × ${den} = ${ans}, so ${wholes} = ${ans}/${den}.`,
        diagnoseMisconception: () => 'confused-whole-with-unit',
      });
    },
  },
  {
    id: '3.nf.3-compare',
    title: 'Compare Fractions (Same Num or Denom)',
    shortLabel: 'Compare Fractions',
    standardCode: '3.NF.A.3d',
    description: 'Compare two fractions with the same numerator or same denominator.',
    tutorTip: 'When numerators are equal, a SMALLER denominator means BIGGER pieces!',
    detours: [
      makeDetour(
        '3.nf.3-detour-cmp',
        'larger-denom-means-larger',
        'Detour: Smaller Denominator = Bigger Pieces',
        'Thought a larger denominator makes a larger fraction',
        'Compare cutting a bar into 3 pieces vs. 6 pieces.',
        '3.NF.A.3d',
        () => ({
          prompt: `Which fraction has LARGER pieces: 1/3 or 1/6? Enter the denominator of the LARGER fraction.`,
          expression: `1/3 vs 1/6`,
          answer: 3,
          distractors: [6, 9, 1],
          minChoice: 1,
          visualModel: 'fraction-bar',
          visualData: { numerator: 1, denominator: 3, shape: 'rectangle' },
          nextStepPrompt: `Fewer cuts = larger pieces.`,
          hint: `1/3 is bigger than 1/6, so denominator 3 gives the larger fraction.`,
        })
      ),
    ],
    generateProblem: () => {
      const dSmall = pickRandom([2, 3, 4]);
      const dLarge = pickRandom([6, 8]);
      return makeProblem({
        standardCode: '3.NF.A.3d',
        prompt: `Compare 1/${dSmall} and 1/${dLarge}. Which denominator gives the GREATER fraction?`,
        expression: `1/${dSmall} > 1/${dLarge}`,
        answer: dSmall,
        distractors: [dLarge, 1, dSmall + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: 1, denominator: dSmall, shape: 'rectangle' },
        nextStepPrompt: `Fewer equal cuts means each piece is bigger.`,
        hint: `1/${dSmall} > 1/${dLarge}, so ${dSmall} is the denominator of the greater fraction.`,
        diagnoseMisconception: () => 'larger-denom-means-larger',
      });
    },
  },
];

// =============================================================================
// 3.MD — Measurement & Data (7 nodes)
// =============================================================================
const mdNodes: CurriculumNode[] = [
  {
    id: '3.md.1-elapsed-time',
    title: 'Elapsed Time on a Number Line',
    shortLabel: 'Elapsed Time',
    standardCode: '3.MD.A.1',
    description: 'Tell and write time to the nearest minute and solve elapsed time intervals in minutes.',
    tutorTip: 'Count minutes along a 60-minute number line!',
    detours: [
      makeDetour(
        '3.md.1-detour-time',
        'used-base-100-for-minutes',
        'Detour: Hours Have 60 Minutes',
        'Added or subtracted time using 100 instead of 60',
        'Track minutes on a 0–60 minute number line.',
        '3.MD.A.1',
        () => {
          const startMin = randInt(10, 25);
          const addMin = randInt(15, 25);
          const ans = startMin + addMin;
          return {
            prompt: `Practice starts at 3:${startMin} and lasts ${addMin} minutes. At how many minutes past 3:00 does it end?`,
            expression: `${startMin} + ${addMin} = ?`,
            answer: ans,
            distractors: [ans + 10, ans - 10, addMin],
            minChoice: 1,
            visualModel: 'number-line',
            visualData: { min: 0, max: 60, start: startMin, target: ans },
            nextStepPrompt: `Add ${addMin} minutes to ${startMin}.`,
            hint: `${startMin} + ${addMin} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const start = randInt(12, 35);
      const end = start + randInt(14, 24);
      const elapsed = end - start;
      return makeProblem({
        standardCode: '3.MD.A.1',
        prompt: `A movie starts at 4:${start} and ends at 4:${end}. How many minutes long is it?`,
        expression: `4:${end} − 4:${start} = ? min`,
        answer: elapsed,
        distractors: [elapsed + 5, Math.max(1, elapsed - 5), end],
        minChoice: 1,
        visualModel: 'number-line',
        visualData: { min: 0, max: 60, start, target: end },
        nextStepPrompt: `Count minutes from ${start} to ${end}.`,
        hint: `${end} − ${start} = ${elapsed} minutes.`,
        diagnoseMisconception: () => 'used-base-100-for-minutes',
      });
    },
  },
  {
    id: '3.md.2-volume-mass',
    title: 'Liquid Volume & Mass Problems',
    shortLabel: 'Volume & Mass',
    standardCode: '3.MD.A.2',
    description: 'Measure and estimate liquid volumes and masses using grams, kilograms, and liters.',
    tutorTip: 'Use equal-group tape diagrams for grams, kilograms, and liters.',
    detours: [
      makeDetour(
        '3.md.2-detour-mass',
        'wrong-mass-operation',
        'Detour: Equal Containers',
        'Added instead of multiplying or dividing equal containers',
        'Match containers to equal parts in a tape diagram.',
        '3.MD.A.2',
        () => {
          const jugs = randInt(3, 6);
          const liters = randInt(2, 5);
          const ans = jugs * liters;
          return {
            prompt: `${jugs} water jugs each hold ${liters} liters. Total liters?`,
            expression: `${jugs} × ${liters} L = ?`,
            answer: ans,
            distractors: [jugs + liters, ans - liters, ans + liters],
            minChoice: 1,
            visualModel: 'tape-diagram',
            visualData: { tapeA: { label: 'Liters', parts: jugs, partValue: String(liters) } },
            nextStepPrompt: `Multiply ${jugs} × ${liters}.`,
            hint: `${jugs} × ${liters} = ${ans} L.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const bags = randInt(4, 8);
      const gramsPerBag = randInt(3, 9) * 10;
      const total = bags * gramsPerBag;
      return makeProblem({
        standardCode: '3.MD.A.2',
        prompt: `${total} grams of flour are divided equally into ${bags} bags. How many grams per bag?`,
        expression: `${total} g ÷ ${bags} = ?`,
        answer: gramsPerBag,
        distractors: [total - bags, gramsPerBag + 10, Math.max(10, gramsPerBag - 10)],
        minChoice: 1,
        visualModel: 'tape-diagram',
        visualData: { tapeA: { label: `${total} g`, parts: bags, partValue: '?' } },
        nextStepPrompt: `Divide ${total} by ${bags}.`,
        hint: `${total} ÷ ${bags} = ${gramsPerBag} g.`,
        diagnoseMisconception: () => 'wrong-mass-operation',
      });
    },
  },
  {
    id: '3.md.3-scaled-graphs',
    title: 'Scaled Picture & Bar Graphs',
    shortLabel: 'Scaled Graphs',
    standardCode: '3.MD.B.3',
    description: 'Draw and solve problems using scaled picture graphs and scaled bar graphs.',
    tutorTip: 'Always multiply the number of symbols by the graph key scale!',
    detours: [
      makeDetour(
        '3.md.3-detour-scale',
        'ignored-graph-scale',
        'Detour: Multiply by the Key Scale',
        'Counted symbols as 1 each instead of using the scale',
        'Each symbol equals multiple items — multiply by the scale.',
        '3.MD.B.3',
        () => {
          const icons = randInt(3, 6);
          const scale = pickRandom([2, 5, 10]);
          const ans = icons * scale;
          return {
            prompt: `In a picture graph, each star = ${scale} books. A row has ${icons} stars. How many books?`,
            expression: `${icons} × ${scale} = ?`,
            answer: ans,
            distractors: [icons, icons + scale, ans + scale],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: icons, cols: scale },
            nextStepPrompt: `Multiply ${icons} stars × ${scale}.`,
            hint: `${icons} × ${scale} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const scale = pickRandom([2, 5, 10]);
      const aIcons = randInt(4, 7);
      const bIcons = randInt(1, aIcons - 1);
      const diff = (aIcons - bIcons) * scale;
      return makeProblem({
        standardCode: '3.MD.B.3',
        prompt: `Each symbol on a graph = ${scale} votes. Soccer has ${aIcons} symbols and Tennis has ${bIcons}. How many MORE votes does Soccer have?`,
        expression: `(${aIcons} − ${bIcons}) × ${scale} = ?`,
        answer: diff,
        distractors: [aIcons - bIcons, diff + scale, aIcons * scale],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: aIcons - bIcons, cols: scale },
        nextStepPrompt: `Subtract symbols (${aIcons} − ${bIcons}) then multiply by ${scale}.`,
        hint: `${aIcons - bIcons} × ${scale} = ${diff}.`,
        diagnoseMisconception: () => 'ignored-graph-scale',
      });
    },
  },
  {
    id: '3.md.7-area-tiling',
    title: 'Area by Tiling & L × W',
    shortLabel: 'Area L × W',
    standardCode: '3.MD.C.7a',
    description: 'Relate area to multiplication and addition by tiling rectangles with unit squares.',
    tutorTip: 'Area counts the squares INSIDE (rows × columns), not around the outside!',
    detours: [
      makeDetour(
        '3.md.7-detour-perim',
        'computed-perimeter-instead-of-area',
        'Detour: Area Counts Inside Squares',
        'Computed perimeter instead of area',
        'Multiply rows × columns to count all unit squares inside.',
        '3.MD.C.7a',
        () => {
          const r = randInt(3, 6);
          const c = randInt(4, 7);
          const ans = r * c;
          return {
            prompt: `A rectangle is ${r} units tall and ${c} units wide. What is its AREA in square units?`,
            expression: `${r} × ${c} = ?`,
            answer: ans,
            distractors: [2 * (r + c), r + c, ans - c],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: r, cols: c },
            nextStepPrompt: `Multiply ${r} × ${c}.`,
            hint: `Area = ${r} × ${c} = ${ans} sq units.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const r = randInt(3, 8);
      const c = randInt(4, 9);
      const ans = r * c;
      return makeProblem({
        standardCode: '3.MD.C.7a',
        prompt: `Find the area of a ${r} × ${c} tiled rectangle.`,
        expression: `${r} × ${c} = ? sq units`,
        answer: ans,
        distractors: [2 * (r + c), r + c, ans + r],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: r, cols: c },
        nextStepPrompt: `Multiply rows × columns.`,
        hint: `${r} × ${c} = ${ans}.`,
        diagnoseMisconception: () => 'computed-perimeter-instead-of-area',
      });
    },
  },
  {
    id: '3.md.7-distributive-area',
    title: 'Rectilinear & Distributive Area',
    shortLabel: 'Split Area',
    standardCode: '3.MD.C.7d',
    description: 'Find areas of rectilinear figures by decomposing them into non-overlapping rectangles.',
    tutorTip: 'Split L-shapes into two rectangles, find each area, and add!',
    detours: [
      makeDetour(
        '3.md.7-detour-rectilinear',
        'forgot-second-rectangle',
        'Detour: Add Both Rectangle Areas',
        'Only found the area of one rectangle in the composite shape',
        'Compute both non-overlapping rectangle areas and add them.',
        '3.MD.C.7d',
        () => {
          const r = randInt(3, 5);
          const c1 = randInt(3, 5);
          const c2 = randInt(2, 4);
          const ans = r * c1 + r * c2;
          return {
            prompt: `A rectangle is split into a ${r}×${c1} part and a ${r}×${c2} part. Total area?`,
            expression: `(${r}×${c1}) + (${r}×${c2}) = ?`,
            answer: ans,
            distractors: [r * c1, r * c2, r + c1 + c2],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: r, cols: c1 + c2 },
            nextStepPrompt: `Add ${r * c1} + ${r * c2}.`,
            hint: `${r * c1} + ${r * c2} = ${ans}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const r = randInt(3, 6);
      const c1 = randInt(3, 6);
      const c2 = randInt(2, 5);
      const a1 = r * c1;
      const a2 = r * c2;
      const total = a1 + a2;
      return makeProblem({
        standardCode: '3.MD.C.7d',
        prompt: `An L-shaped patio splits into two rectangles: ${r}×${c1} and ${r}×${c2}. Total area?`,
        expression: `(${r}×${c1}) + (${r}×${c2}) = ?`,
        answer: total,
        distractors: [a1, a2, total + r],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: r, cols: c1 + c2 },
        nextStepPrompt: `Find ${a1} + ${a2}.`,
        hint: `${a1} + ${a2} = ${total}.`,
        diagnoseMisconception: () => 'forgot-second-rectangle',
      });
    },
  },
  {
    id: '3.md.8-perimeter-vs-area',
    title: 'Perimeter vs. Area',
    shortLabel: 'Perimeter',
    standardCode: '3.MD.D.8',
    description: 'Solve real-world problems involving perimeters of polygons, including finding an unknown side.',
    tutorTip: 'Perimeter adds ALL 4 sides: P = L + W + L + W.',
    detours: [
      makeDetour(
        '3.md.8-detour-sides',
        'only-added-two-sides',
        'Detour: Add All 4 Sides for Perimeter',
        'Only added length + width once instead of all 4 sides',
        'Include both pairs of opposite sides in the perimeter.',
        '3.MD.D.8',
        () => {
          const l = randInt(5, 9);
          const w = randInt(2, 5);
          const perim = 2 * (l + w);
          return {
            prompt: `A rectangle is ${l} cm long and ${w} cm wide. What is its PERIMETER?`,
            expression: `${l} + ${w} + ${l} + ${w} = ?`,
            answer: perim,
            distractors: [l + w, l * w, perim - w],
            minChoice: 1,
            visualModel: 'array-grid',
            visualData: { rows: w, cols: l },
            nextStepPrompt: `Add all 4 sides around the outside.`,
            hint: `2 × (${l} + ${w}) = ${perim}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const l = randInt(6, 11);
      const w = randInt(3, 7);
      const perim = 2 * (l + w);
      return makeProblem({
        standardCode: '3.MD.D.8',
        prompt: `A rectangular fence has perimeter ${perim} m and width ${w} m. What is its length?`,
        expression: `2(L + ${w}) = ${perim}`,
        answer: l,
        distractors: [perim - w, l + w, Math.max(1, l - 2)],
        minChoice: 1,
        visualModel: 'array-grid',
        visualData: { rows: w, cols: l },
        nextStepPrompt: `Half the perimeter is ${l + w} m. Subtract ${w} m.`,
        hint: `${perim} ÷ 2 = ${l + w}, and ${l + w} − ${w} = ${l} m.`,
        diagnoseMisconception: () => 'only-added-two-sides',
      });
    },
  },
  {
    id: '3.md.4-line-plots',
    title: 'Measure & Plot Halves and Quarters',
    shortLabel: 'Quarter Inches',
    standardCode: '3.MD.B.4',
    description: 'Generate measurement data by measuring lengths to halves and fourths of an inch.',
    tutorTip: 'Each whole inch has 4 quarter-inches (4/4).',
    detours: [
      makeDetour(
        '3.md.4-detour-ruler',
        'misread-quarter-inch',
        'Detour: Count Quarter-Inch Marks',
        'Confused whole inches with quarter-inch segments',
        'Convert each whole inch into 4 fourths.',
        '3.MD.B.4',
        () => {
          const whole = randInt(2, 4);
          return {
            prompt: `A pencil measures ${whole} inches plus 2 quarter-inches. Total quarter-inches?`,
            expression: `(${whole} × 4) + 2 = ?`,
            answer: whole * 4 + 2,
            distractors: [whole + 2, whole * 2 + 2, whole * 4],
            minChoice: 1,
            visualModel: 'measurement-ruler',
            visualData: { subtype: 'ruler', unit: 'in', lengthValue: whole + 0.5 },
            nextStepPrompt: `Each inch has 4 quarters.`,
            hint: `${whole} × 4 + 2 = ${whole * 4 + 2}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const whole = randInt(2, 5);
      const quarters = pickRandom([1, 2, 3]);
      const totalQ = whole * 4 + quarters;
      return makeProblem({
        standardCode: '3.MD.B.4',
        prompt: `A ribbon is ${whole} and ${quarters}/4 inches long. How many 1/4-inch segments long is it?`,
        expression: `${whole} ${quarters}/4 = ?/4`,
        answer: totalQ,
        distractors: [whole + quarters, whole * 4, totalQ + 2],
        minChoice: 1,
        visualModel: 'measurement-ruler',
        visualData: { subtype: 'ruler', unit: 'in', lengthValue: whole + quarters / 4 },
        nextStepPrompt: `Multiply ${whole} × 4 and add ${quarters}.`,
        hint: `${whole} × 4 + ${quarters} = ${totalQ}.`,
        diagnoseMisconception: () => 'misread-quarter-inch',
      });
    },
  },
];

// =============================================================================
// 3.G — Geometry (6 nodes)
// =============================================================================
const gNodes: CurriculumNode[] = [
  {
    id: '3.g.1-shared-attributes',
    title: 'Shared Polygon Attributes',
    shortLabel: 'Polygon Sides',
    standardCode: '3.G.A.1',
    description: 'Understand that shapes in different categories may share attributes like 4 sides.',
    tutorTip: 'Prefixes tell side counts: quad = 4, penta = 5, hexa = 6.',
    detours: [
      makeDetour(
        '3.g.1-detour-sides',
        'miscounted-polygon-sides',
        'Detour: Count Sides Carefully',
        'Misidentified polygon side count',
        'Match polygon prefixes to their number of straight sides.',
        '3.G.A.1',
        () => ({
          prompt: `Rectangles, squares, and rhombuses all share how many sides?`,
          expression: `quadrilateral sides = ?`,
          answer: 4,
          distractors: [3, 5, 6],
          minChoice: 3,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['rectangle', 'square', 'rhombus'] },
          nextStepPrompt: `"Quad" means 4.`,
          hint: `All quadrilaterals have 4 sides.`,
        })
      ),
    ],
    generateProblem: () => {
      const shapes = [
        { name: 'quadrilateral', sides: 4 },
        { name: 'pentagon', sides: 5 },
        { name: 'hexagon', sides: 6 },
      ];
      const s = pickRandom(shapes);
      return makeProblem({
        standardCode: '3.G.A.1',
        prompt: `Any ${s.name} always has how many straight sides?`,
        expression: `${s.name} → ? sides`,
        answer: s.sides,
        distractors: [3, s.sides + 1, s.sides - 1],
        minChoice: 3,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: [s.name] },
        nextStepPrompt: `Recall the prefix of ${s.name}.`,
        hint: `A ${s.name} has ${s.sides} sides.`,
        diagnoseMisconception: () => 'miscounted-polygon-sides',
      });
    },
  },
  {
    id: '3.g.1-quadrilaterals',
    title: 'Quadrilaterals & Right Angles',
    shortLabel: 'Quadrilaterals',
    standardCode: '3.G.A.1',
    description: 'Identify quadrilaterals and count sides and right angles.',
    tutorTip: 'Every quadrilateral has 4 sides and 4 vertices.',
    detours: [
      makeDetour(
        '3.g.1-detour-angles',
        'missed-right-angle-count',
        'Detour: Square Corners = Right Angles',
        'Miscounted right angles in a rectangle',
        'Count all 4 square corners of a rectangle.',
        '3.G.A.1',
        () => ({
          prompt: `How many right (square) corners does a rectangle have?`,
          expression: `rectangle corners = ?`,
          answer: 4,
          distractors: [2, 3, 0],
          minChoice: 0,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['rectangle'] },
          nextStepPrompt: `Every corner of a rectangle is 90°.`,
          hint: `A rectangle has 4 right angles.`,
        })
      ),
    ],
    generateProblem: () => {
      const count = randInt(2, 5);
      const ans = count * 4;
      return makeProblem({
        standardCode: '3.G.A.1',
        prompt: `How many total sides do ${count} quadrilaterals have?`,
        expression: `${count} × 4 = ?`,
        answer: ans,
        distractors: [count * 3, count + 4, ans + 4],
        minChoice: 3,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['quadrilateral'] },
        nextStepPrompt: `Multiply ${count} × 4 sides each.`,
        hint: `${count} × 4 = ${ans} sides.`,
        diagnoseMisconception: () => 'missed-right-angle-count',
      });
    },
  },
  {
    id: '3.g.1-rhombus-rect-square',
    title: 'Rhombuses, Rectangles & Squares',
    shortLabel: 'Rhombus & Square',
    standardCode: '3.G.A.1',
    description: 'Compare subcategories of quadrilaterals by equal sides and right angles.',
    tutorTip: 'A rhombus has 4 equal sides; a square is both a rhombus AND a rectangle!',
    detours: [
      makeDetour(
        '3.g.1-detour-square',
        'square-not-rectangle-myth',
        'Detour: A Square IS a Rectangle & Rhombus',
        'Thought a square cannot also be a rhombus or rectangle',
        'Check the defining property of a rhombus: 4 equal sides.',
        '3.G.A.1',
        () => ({
          prompt: `How many equal-length sides does every rhombus (including a square) have?`,
          expression: `equal sides = ?`,
          answer: 4,
          distractors: [2, 3, 6],
          minChoice: 1,
          visualModel: 'shape-composer',
          visualData: { subtype: 'shapes', shapeNames: ['rhombus', 'square'] },
          nextStepPrompt: `All sides of a rhombus are equal.`,
          hint: `4 equal sides.`,
        })
      ),
    ],
    generateProblem: () => {
      const side = randInt(4, 9);
      const perim = side * 4;
      return makeProblem({
        standardCode: '3.G.A.1',
        prompt: `A rhombus has 4 equal sides. If one side is ${side} cm, what is its perimeter?`,
        expression: `4 × ${side} cm = ?`,
        answer: perim,
        distractors: [side * 2, side + 4, perim + side],
        minChoice: 4,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['rhombus'] },
        nextStepPrompt: `Multiply 4 × ${side}.`,
        hint: `4 × ${side} = ${perim} cm.`,
        diagnoseMisconception: () => 'square-not-rectangle-myth',
      });
    },
  },
  {
    id: '3.g.2-partition-equal-areas',
    title: 'Partition Shapes into Equal Areas',
    shortLabel: 'Equal Areas',
    standardCode: '3.G.A.2',
    description: 'Partition shapes into parts with equal areas.',
    tutorTip: 'Equal-area partitioning means total area ÷ number of equal pieces.',
    detours: [
      makeDetour(
        '3.g.2-detour-equal',
        'unequal-parts-error',
        'Detour: Every Part Must Have Equal Area',
        'Did not divide total area equally among parts',
        'Divide total area by the number of equal parts.',
        '3.G.A.2',
        () => {
          const parts = pickRandom([4, 6, 8]);
          const areaEach = randInt(2, 4);
          return {
            prompt: `A ${parts * areaEach} sq-unit rectangle is cut into ${parts} equal-area pieces. Area of 1 piece?`,
            expression: `${parts * areaEach} ÷ ${parts} = ?`,
            answer: areaEach,
            distractors: [parts, parts * areaEach, areaEach + 1],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: 1, denominator: parts, shape: 'rectangle' },
            nextStepPrompt: `Divide ${parts * areaEach} by ${parts}.`,
            hint: `Each piece has area ${areaEach} sq units.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const parts = pickRandom([3, 4, 6, 8]);
      const partArea = randInt(2, 5);
      const totalArea = parts * partArea;
      return makeProblem({
        standardCode: '3.G.A.2',
        prompt: `A shape with area ${totalArea} sq units is partitioned into ${parts} equal-area regions. Area of each region?`,
        expression: `${totalArea} ÷ ${parts} = ?`,
        answer: partArea,
        distractors: [parts, totalArea - parts, partArea + 2],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: 1, denominator: parts, shape: 'rectangle' },
        nextStepPrompt: `Divide ${totalArea} by ${parts}.`,
        hint: `${totalArea} ÷ ${parts} = ${partArea} sq units.`,
        diagnoseMisconception: () => 'unequal-parts-error',
      });
    },
  },
  {
    id: '3.g.2-unit-fraction-area',
    title: 'Area Parts as Unit Fractions',
    shortLabel: 'Area Fractions',
    standardCode: '3.G.A.2',
    description: 'Express the area of each equal part as a unit fraction 1/b of the whole.',
    tutorTip: 'Subtract painted parts from total equal parts to find unpainted parts.',
    detours: [
      makeDetour(
        '3.g.2-detour-unit-area',
        'wrong-unit-fraction-denom',
        'Detour: Denominator = Number of Equal Pieces',
        'Used wrong denominator for unit fraction of a shape',
        'Count total equal pieces in the whole shape.',
        '3.G.A.2',
        () => {
          const parts = pickRandom([4, 6, 8]);
          return {
            prompt: `A square is partitioned into ${parts} equal triangles. Each triangle is 1/? of the whole square.`,
            expression: `1 / ?`,
            answer: parts,
            distractors: [1, parts - 1, parts * 2],
            minChoice: 1,
            visualModel: 'fraction-bar',
            visualData: { numerator: 1, denominator: parts, shape: 'rectangle' },
            nextStepPrompt: `Count all ${parts} equal parts.`,
            hint: `Each piece is 1/${parts}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const parts = pickRandom([3, 4, 6, 8]);
      const shaded = randInt(2, parts - 1);
      const left = parts - shaded;
      return makeProblem({
        standardCode: '3.G.A.2',
        prompt: `A rectangle is cut into ${parts} equal parts and ${shaded} parts are painted. How many 1/${parts} parts are unpainted?`,
        expression: `${parts} − ${shaded} = ?`,
        answer: left,
        distractors: [shaded, parts, left + 1],
        minChoice: 1,
        visualModel: 'fraction-bar',
        visualData: { numerator: shaded, denominator: parts, shape: 'rectangle' },
        nextStepPrompt: `Subtract ${shaded} from ${parts}.`,
        hint: `${parts} − ${shaded} = ${left} parts.`,
        diagnoseMisconception: () => 'wrong-unit-fraction-denom',
      });
    },
  },
  {
    id: '3.g.2-compose-decompose',
    title: 'Compose Shapes from Equal Parts',
    shortLabel: 'Compose Wholes',
    standardCode: '3.G.A.2',
    description: 'Combine equal fractional shapes to reconstruct 1 or more whole polygons.',
    tutorTip: 'Group pieces into sets that make 1 whole.',
    detours: [
      makeDetour(
        '3.g.2-detour-compose',
        'miscounted-pieces-for-wholes',
        'Detour: Count Parts Per Whole',
        'Added instead of multiplying or dividing by parts per whole',
        'Count how many equal pieces build 1 whole shape.',
        '3.G.A.2',
        () => {
          const perWhole = pickRandom([3, 4, 6]);
          const wholes = randInt(2, 3);
          return {
            prompt: `It takes ${perWhole} equal triangles to make 1 hexagon. How many triangles make ${wholes} hexagons?`,
            expression: `${wholes} × ${perWhole} = ?`,
            answer: perWhole * wholes,
            distractors: [perWhole + wholes, perWhole, perWhole * wholes + 1],
            minChoice: 1,
            visualModel: 'shape-composer',
            visualData: { subtype: 'shapes', shapeNames: ['hexagon', 'triangle'] },
            nextStepPrompt: `Multiply ${wholes} × ${perWhole}.`,
            hint: `${wholes} × ${perWhole} = ${perWhole * wholes}.`,
          };
        }
      ),
    ],
    generateProblem: () => {
      const perWhole = pickRandom([2, 3, 4, 6]);
      const wholes = randInt(2, 5);
      const totalPieces = perWhole * wholes;
      return makeProblem({
        standardCode: '3.G.A.2',
        prompt: `If 1 whole square is made of ${perWhole} equal strips, how many whole squares can you build from ${totalPieces} strips?`,
        expression: `${totalPieces} ÷ ${perWhole} = ?`,
        answer: wholes,
        distractors: [totalPieces, perWhole, wholes + 1],
        minChoice: 1,
        visualModel: 'shape-composer',
        visualData: { subtype: 'shapes', shapeNames: ['square'] },
        nextStepPrompt: `Divide ${totalPieces} by ${perWhole}.`,
        hint: `${totalPieces} ÷ ${perWhole} = ${wholes} wholes.`,
        diagnoseMisconception: () => 'miscounted-pieces-for-wholes',
      });
    },
  },
];

export const grade3Curriculum: GradeCurriculum = {
  grade: '3',
  label: 'Grade 3',
  shortLabel: 'G3',
  isActive: true,
  statusNote: 'Full MDE Grade 3 curriculum: 5 domains, 31 progressive lessons with detours.',
  domains: [
    {
      id: '3.OA',
      code: '3.OA',
      name: 'Operations & Algebraic Thinking',
      description: 'Equal groups, division, properties of multiplication, and two-step word problems.',
      nodes: oaNodes,
    },
    {
      id: '3.NBT',
      code: '3.NBT',
      name: 'Number & Operations in Base Ten',
      description: 'Rounding to 10/100, addition and subtraction within 1,000, and multiples of 10.',
      nodes: nbtNodes,
    },
    {
      id: '3.NF',
      code: '3.NF',
      name: 'Fractions',
      description: 'Unit fractions, number lines, equivalent fractions, and comparing fractions.',
      nodes: nfNodes,
    },
    {
      id: '3.MD',
      code: '3.MD',
      name: 'Measurement & Data',
      description: 'Elapsed time, liquid volume & mass, scaled graphs, area, perimeter, and line plots.',
      nodes: mdNodes,
    },
    {
      id: '3.G',
      code: '3.G',
      name: 'Geometry',
      description: 'Polygon attributes, quadrilaterals, and partitioning shapes into equal unit-fraction areas.',
      nodes: gNodes,
    },
  ],
};
